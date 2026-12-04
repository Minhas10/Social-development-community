"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { getEventById, updateEvent } from "@/app/lib/events";
import ProtectedRoute from "@/app/protected/ProtectedRoute";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";
import EventForm from "./EventForm";

function EditEventContent({ eventId }) {
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingEvent(true);
      setError("");
      try {
        const fetched = await getEventById(eventId);
        if (active) setEvent(fetched);
      } catch (err) {
        if (active) setError(err?.message ?? "Failed to load event.");
      } finally {
        if (active) setLoadingEvent(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [eventId]);

  const isOwner = Boolean(event && user?.uid && event.organizerId === user.uid);

  async function handleSave(formData) {
    if (!event || !user?.uid || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await updateEvent(event.id, formData);
      router.push("/manage-events");
      router.refresh();
    } catch (err) {
      setError(err?.message ?? "Failed to update event.");
      setSubmitting(false);
    }
  }

  return (
    <Section>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/manage-events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Your Events
        </Link>

        {loadingEvent ? (
          <div className="h-80 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]" />
        ) : !event ? (
          <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
            <h1 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              Event not found
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              This event may have been removed.
            </p>
            <div className="mt-5">
              <Button href="/manage-events" variant="primary">
                Return to Manage Events
              </Button>
            </div>
          </div>
        ) : !isOwner ? (
          <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
            <h1 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              Permission denied
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Only the organizer who created this event can edit it.
            </p>
            <div className="mt-5">
              <Button href="/manage-events" variant="secondary">
                Return to Manage Events
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <h1 className="font-heading text-3xl font-bold text-[var(--color-text)]">
                Edit Event
              </h1>
              <p className="text-sm text-[var(--color-text-muted)]">
                Update the details for &ldquo;{event.title}&rdquo;.
              </p>
            </div>

            {error ? (
              <p className="text-sm font-medium text-red-600">{error}</p>
            ) : null}

            <EventForm
              initialData={event}
              onSubmit={handleSave}
              submitLabel="Save Changes"
              submitting={submitting}
            />
          </>
        )}
      </div>
    </Section>
  );
}

export default function EditEventClient({ eventId }) {
  return (
    <ProtectedRoute>
      <EditEventContent eventId={eventId} />
    </ProtectedRoute>
  );
}
