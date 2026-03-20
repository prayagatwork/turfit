import { BrowseShell } from "../../components/browse-shell";
import { getEvents } from "../../lib/api";

export default async function BrowsePage() {
  const events = await getEvents();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <BrowseShell events={events} />
    </main>
  );
}
