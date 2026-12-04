"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { deleteEvent, getEventsByOrganizer } from "@/app/lib/events";
import ProtectedRoute from "@/app/protected/ProtectedRoute";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";

function formatShortDate(rawDate) {
  if (!rawDate) return "TBD";
  return rawDate.includes("T") ? rawDate.split("T")[0] : rawDate;
}

function ManageEventsContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user?.uid) {
        setLoadingEvents(false);
        return;
      }
      setLoadingEvents(true);
      setLoadError("");
      try {
        const events = await getEventsByOrganizer();
        if (active) setMyEvents(events);
      } catch (err) {
        if (active) setLoadError(err?.message ?? "Failed to load your events.");
      } finally {
        if (active) setLoadingEvents(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  async function handleConfirmDelete() {
    if (!confirmTarget || !user?.uid || deleting) return;
    setError("");
    setDeleting(true);
    try {
      await deleteEvent(confirmTarget.id);
      setMyEvents((prev) => prev.filter((item) => item.id !== confirmTarget.id));
      setConfirmTarget(null);
      router.refresh();
    } catch (err) {
      setError(err?.message ?? "Failed to delete event.");
    } finally {
      setDeleting(false);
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

      <div className="relative z-10 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
              Manage Your Events
            </h1>
            <p className="text-sm text-[var(--color-text-muted)] sm:text-base">
              Edit details or remove community drives you have organized.
            </p>
          </div>
          <Button href="/create-event" variant="primary">
            <CalendarPlus className="h-4 w-4" />
            Create Event
          </Button>
        </div>

        <div className="stitched-divider" />

        {loadError ? (
          <p className="text-sm font-medium text-red-600">{loadError}</p>
        ) : null}

        {loadingEvents ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
              />
            ))}
          </div>
        ) : myEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center shadow-xs">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-[var(--color-primary)]">
              <CalendarPlus className="h-7 w-7" />
            </span>
            <h2 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              You haven&apos;t created any events yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
              Start a cleanup, book drive, or neighborhood workshop and invite
              volunteers to join.
            </p>
            <div className="mt-6">
              <Button href="/create-event" variant="primary">
                Create Your First Event
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myEvents.map((event) => (
              <article
                key={event.id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_10px_28px_-14px_rgba(43,35,32,0.18)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-secondary)]/10">
                  <Image
                    src={event.thumbnail}
                    alt={event.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3">
                    <span className="inline-block rounded-full bg-[var(--color-accent)]/20 px-3 py-1 text-xs font-semibold text-[var(--color-primary-dark)] dark:text-[var(--color-accent)]">
                      {event.eventType}
                    </span>
                  </div>

                  <h2
                    title={event.title}
                    className="truncate font-heading text-lg font-bold text-[var(--color-text)]"
                  >
                    {event.title}
                  </h2>

                  <div className="mt-3 space-y-1.5 text-sm text-[var(--color-text-muted)]">
                    <p className="flex items-center gap-2 truncate">
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      <span className="truncate">{event.location}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      <span>{formatShortDate(event.date)}</span>
                    </p>
                  </div>

                  <div className="mt-auto flex items-center gap-3 pt-5">
                    <Button
                      href={`/manage-events/${event.id}/edit`}
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setError("");
                        setConfirmTarget(event);
                      }}
                      className="flex-1 border-red-300 text-red-700 hover:border-red-500 hover:bg-red-50 hover:text-red-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      {confirmTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div className="space-y-1.5">
                <h2
                  id="delete-modal-title"
                  className="font-heading text-xl font-bold text-[var(--color-text)]"
                >
                  Delete Event?
                </h2>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Are you sure you want to remove{" "}
                  <span className="font-semibold text-[var(--color-text)]">
                    {confirmTarget.title}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            {error ? (
              <p className="mt-4 text-xs font-medium text-red-600">{error}</p>
            ) : null}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Section>
  );
}

export default function ManageEventsPage() {
  return (
    <ProtectedRoute>
      <ManageEventsContent />
    </ProtectedRoute>
  );
}
