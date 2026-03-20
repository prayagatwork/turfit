import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const sports = [
  { slug: "football", name: "Football", teamSizeDefault: 14 },
  { slug: "cricket", name: "Cricket", teamSizeDefault: 22 },
  { slug: "badminton", name: "Badminton", teamSizeDefault: 4 },
  { slug: "pickleball", name: "Pickleball", teamSizeDefault: 4 },
  { slug: "basketball", name: "Basketball", teamSizeDefault: 10 }
];

async function main() {
  for (const sport of sports) {
    await prisma.sport.upsert({
      where: {
        slug: sport.slug
      },
      update: {
        name: sport.name,
        teamSizeDefault: sport.teamSizeDefault
      },
      create: sport
    });
  }

  console.log(`Seeded ${sports.length} sports`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

