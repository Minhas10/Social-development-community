import { Suspense } from "react";
import { connection } from "next/server";
import Section from "@/app/components/ui/section";
import EventsExplorer from "@/app/components/EventsExplorer";
import { getUpcomingEvents } from "@/app/lib/events";

async function UpcomingEventsContent() {
  await connection();
  const events = await getUpcomingEvents();

  return <EventsExplorer events={events} />;
}

export default function UpcomingEventsPage() {
  return (
    <Section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-[var(--color-primary)]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-24 h-64 w-64 rounded-full bg-[var(--color-accent)]/15 blur-3xl"
      />

      <div className="relative z-10 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
            Upcoming Events
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] sm:text-base">
            Discover upcoming community-service drives near you and join with
            one click.
          </p>
        </div>

        <div className="stitched-divider" />

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ))}
            </div>
          }
        >
          <UpcomingEventsContent />
        </Suspense>
      </div>
    </Section>
  );
}
