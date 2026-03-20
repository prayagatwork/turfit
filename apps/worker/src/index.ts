import { Queue, Worker } from "bullmq";

const redisUrl = new URL(process.env.REDIS_URL ?? "redis://localhost:6379");
const connection = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port || 6379)
};

export const reminderQueue = new Queue("reminders", { connection });
export const waitlistQueue = new Queue("waitlist-promotions", { connection });

const reminderWorker = new Worker(
  "reminders",
  async (job) => {
    switch (job.name) {
      case "send-payment-reminder":
        return {
          job: job.name,
          processedAt: new Date().toISOString()
        };
      case "send-unpaid-review":
        return {
          job: job.name,
          processedAt: new Date().toISOString()
        };
      default:
        return {
          skipped: true,
          job: job.name
        };
    }
  },
  { connection }
);

const waitlistWorker = new Worker(
  "waitlist-promotions",
  async (job) => ({
    promotionProcessed: true,
    registrationId: job.data.registrationId ?? null,
    processedAt: new Date().toISOString()
  }),
  { connection }
);

reminderWorker.on("ready", () => {
  console.log("Reminder worker ready");
});

waitlistWorker.on("ready", () => {
  console.log("Waitlist worker ready");
});
