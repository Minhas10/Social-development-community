import { Suspense } from "react";
import Section from "@/app/components/ui/section";
import EditEventClient from "@/app/components/EditEventClient";

async function EditEventResolver({ params }) {
  const { id } = await params;
  return <EditEventClient eventId={id} />;
}

export default function EditEventPage({ params }) {
  return (
    <Suspense
      fallback={
        <Section>
          <p className="text-sm text-[var(--color-text-muted)]">
            Loading event editor...
          </p>
        </Section>
      }
    >
      <EditEventResolver params={params} />
    </Suspense>
  );
}
