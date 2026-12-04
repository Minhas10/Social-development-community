"use client";

import { useEffect, useState } from "react";
import { CalendarHeart } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { getJoinedEvents } from "@/app/lib/events";
import ProtectedRoute from "@/app/protected/ProtectedRoute";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";
import EventCard from "@/app/components/EventCard";

function JoinedEventsContent() {
  const { user } = useAuth();
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadError, setLoadError] = useState("");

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
        const events = await getJoinedEvents();
        if (active) setJoinedEvents(events);
      } catch (err) {
        if (active) {
          setLoadError(err?.message ?? "Failed to load joined events.");
        }
      } finally {
        if (active) setLoadingEvents(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.uid]);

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
            My Joined Events
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] sm:text-base">
            Community drives you have registered to volunteer for, sorted by
            upcoming date.
          </p>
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
        ) : joinedEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center shadow-xs">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-[var(--color-primary)]">
              <CalendarHeart className="h-7 w-7" />
            </span>
            <h2 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              You haven&apos;t joined any events yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
              Explore upcoming local initiatives and reserve your volunteer spot
              with one click.
            </p>
            <div className="mt-6">
              <Button href="/events" variant="primary">
                Browse Upcoming Events
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {joinedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

export default function JoinedEventsPage() {
  return (
    <ProtectedRoute>
      <JoinedEventsContent />
    </ProtectedRoute>
  );
}
