import { CalendarX2 } from "lucide-react";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";

export default function EventNotFound() {
  return (
    <Section>
      <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center shadow-xs">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-[var(--color-primary)]">
          <CalendarX2 className="h-7 w-7" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-[var(--color-text)]">
          Event not found
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          This community event may have been removed or the link may be
          incorrect.
        </p>
        <div className="mt-6">
          <Button href="/events" variant="primary">
            Browse Events
          </Button>
        </div>
      </div>
    </Section>
  );
}
