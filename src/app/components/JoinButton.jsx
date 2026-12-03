"use client";

import { useState } from "react";
import { Check, CheckCircle2, Users } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { isEventJoined, joinEvent } from "@/app/lib/events";
import Button from "./ui/button";

export default function JoinButton({
  eventId,
  initialAttendeesCount = 0,
  dateLabel,
  location,
}) {
  const { user, login } = useAuth();
  const [joining, setJoining] = useState(false);
  const [joinedLocal, setJoinedLocal] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  const userId = user?.uid;
  const alreadyJoined = Boolean(
    userId && (joinedLocal || isEventJoined(eventId, userId))
  );
  const displayedAttendees =
    initialAttendeesCount + (alreadyJoined ? 1 : 0);

  async function handleJoin() {
    if (!user) {
      await login();
      return;
    }
    if (alreadyJoined || joining) return;

    setError("");
    setJoining(true);
    try {
      await joinEvent(eventId, user.uid);
      setJoinedLocal(true);
      setConfirmed(true);
    } catch (err) {
      setError(err?.message ?? "Could not join event.");
    } finally {
      setJoining(false);
    }
  }

  return (
    <aside className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_12px_32px_-16px_rgba(43,35,32,0.2)] lg:sticky lg:top-24">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-[var(--color-primary-dark)]">
          <Users className="h-6 w-6" />
        </span>
        <div>
          <p className="font-heading text-2xl font-bold text-[var(--color-text)]">
            {displayedAttendees}
          </p>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
            Volunteers Joined
          </p>
        </div>
      </div>

      {(dateLabel || location) ? (
        <>
          <div className="stitched-divider my-5" />
          <dl className="space-y-2.5 text-sm">
            {dateLabel ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--color-text-muted)]">Date</dt>
                <dd className="font-medium text-[var(--color-text)]">
                  {dateLabel}
                </dd>
              </div>
            ) : null}
            {location ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--color-text-muted)]">Location</dt>
                <dd className="truncate font-medium text-[var(--color-text)]">
                  {location}
                </dd>
              </div>
            ) : null}
          </dl>
        </>
      ) : null}

      <div className="stitched-divider my-5" />

      {!user ? (
        <div className="space-y-3">
          <Button
            onClick={handleJoin}
            variant="primary"
            size="lg"
            className="w-full"
          >
            Login to Join
          </Button>
          <p className="text-center text-xs text-[var(--color-text-muted)]">
            Sign in with your Kallyan account to reserve your spot.
          </p>
        </div>
      ) : alreadyJoined ? (
        <div className="space-y-3">
          <button
            type="button"
            disabled
            className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[var(--color-secondary)]/30 bg-[var(--color-secondary)]/10 px-7 py-3 text-base font-semibold text-[var(--color-secondary)] opacity-90"
          >
            <Check className="h-4 w-4" />
            Joined ✓
          </button>
          {confirmed ? (
            <p className="flex items-center justify-center gap-1.5 rounded-xl bg-[var(--color-secondary)]/10 px-3 py-2 text-xs font-medium text-[var(--color-secondary)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              You&apos;ve joined this event! See you there.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <Button
            onClick={handleJoin}
            disabled={joining}
            variant="primary"
            size="lg"
            className="w-full"
          >
            {joining ? "Joining..." : "Join Event"}
          </Button>
          {error ? (
            <p className="text-center text-xs text-red-600">{error}</p>
          ) : null}
        </div>
      )}
    </aside>
  );
}
