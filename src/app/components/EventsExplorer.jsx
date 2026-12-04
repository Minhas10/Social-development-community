"use client";

import { useState } from "react";
import { CalendarX2 } from "lucide-react";
import EventCard from "./EventCard";
import Button from "./ui/button";

export default function EventsExplorer({ events = [] }) {
  const [selectedType, setSelectedType] = useState("All");

  const eventTypes = [
    "All",
    ...Array.from(
      new Set(events.map((event) => event.eventType).filter(Boolean))
    ),
  ];

  const filteredEvents =
    selectedType === "All"
      ? events
      : events.filter((event) => event.eventType === selectedType);

  return (
    <div className="space-y-8">
      {/* Filter Pills */}
      {events.length > 0 ? (
        <div
          role="tablist"
          aria-label="Filter events by type"
          className="flex flex-wrap items-center gap-2.5"
        >
          {eventTypes.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedType(type)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "bg-[var(--color-primary)] text-[var(--color-cream)] shadow-sm"
                    : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Grid or Friendly Empty State */}
      {filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center shadow-xs">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent)]/20 text-[var(--color-primary)]">
            <CalendarX2 className="h-7 w-7" />
          </span>
          <h2 className="font-heading text-2xl font-bold text-[var(--color-text)]">
            No upcoming events right now
          </h2>
          <p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
            {selectedType !== "All"
              ? `There are currently no upcoming "${selectedType}" events. Try viewing all categories or organize one yourself.`
              : "Check back soon for new community drives, or take the lead and host one in your neighborhood."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {selectedType !== "All" ? (
              <Button
                variant="secondary"
                onClick={() => setSelectedType("All")}
              >
                Show All Events
              </Button>
            ) : null}
            <Button href="/create-event" variant="primary">
              Create an Event
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
