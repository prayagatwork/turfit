import { Badge } from "../../../../components/badge";
import { CreateEventForm } from "../../../../components/create-event-form";
import { requireSession } from "../../../../lib/auth";

export default async function NewEventPage() {
  const sessionUser = await requireSession("/host/events/new");

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <section>
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sea">
              Host event
            </p>
            <h1 className="mt-3 font-[var(--font-heading)] text-4xl font-bold text-ink">
              Launch a game page that people actually want to join
            </h1>
          </div>
          <Badge tone="success">Real event creation flow</Badge>
        </div>
        <CreateEventForm
          hostIdentity={{
            fullName: sessionUser.fullName,
            email: sessionUser.email
          }}
        />
      </section>
    </main>
  );
}
