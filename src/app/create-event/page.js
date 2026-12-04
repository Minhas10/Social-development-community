"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { createEvent } from "@/app/lib/events";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";
import ProtectedRoute from "@/app/protected/ProtectedRoute";
import EventForm from "@/app/components/EventForm";

function CreateEventContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [publishedEvent, setPublishedEvent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!publishedEvent) return;
    const timer = setTimeout(() => {
      router.push("/manage-events");
      router.refresh();
    }, 1200);
    return () => clearTimeout(timer);
  }, [publishedEvent, router]);

  async function handleCreate(data) {
    if (!user || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const created = await createEvent(data);
      setPublishedEvent(created);
    } catch (err) {
      setError(err?.message ?? "Failed to publish event.");
      setSubmitting(false);
    }
  }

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

      <div className="relative z-10 mx-auto max-w-2xl space-y-6">
        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
            Create an Event
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] sm:text-base">
            Every community movement starts with one organizer. Share your
            initiative and rally helping hands near you.
          </p>
        </div>

        <div className="stitched-divider" />

        {error ? (
          <p className="text-sm font-medium text-[var(--color-primary)]">
            {error}
          </p>
        ) : null}

        {publishedEvent ? (
          <div className="flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center shadow-[0_12px_32px_-16px_rgba(43,35,32,0.18)]">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-secondary)]/12 text-[var(--color-secondary)]">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <h2 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              Event Published!
            </h2>
            <p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
              &ldquo;{publishedEvent.title}&rdquo; is now live. Redirecting you
              to Manage Your Events...
            </p>
            <div className="mt-6">
              <Button href="/manage-events" variant="primary">
                Go to Manage Events
              </Button>
            </div>
          </div>
        ) : (
          <EventForm
            onSubmit={handleCreate}
            submitLabel="Publish Event"
            submitting={submitting}
            validateFutureDate
          />
        )}
      </div>
    </Section>
  );
}

export default function CreateEventPage() {
  return (
    <ProtectedRoute>
      <CreateEventContent />
    </ProtectedRoute>
  );
}
