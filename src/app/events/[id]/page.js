import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Tag } from "lucide-react";
import Section from "@/app/components/ui/section";
import JoinButton from "@/app/components/JoinButton";
import { getEventByIdFromServer } from "@/app/lib/events-api";

function formatEventDate(isoDate) {
  if (!isoDate) return "TBD";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function getOrganizerInitials(name) {
  const parts = (name || "K").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (name || "K").slice(0, 2).toUpperCase();
}

async function EventDetails({ params }) {
  await connection();
  const { id } = await params;
  const event = await getEventByIdFromServer(id);

  if (!event) {
    notFound();
  }

  const formattedDate = formatEventDate(event.date);
  const organizerInitials = getOrganizerInitials(event.organizerName);
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const isPast = Boolean(
    event.date && new Date(event.date).getTime() < todayStart.getTime()
  );

  return (
    <div className="space-y-8">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-dark)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Upcoming Events
      </Link>

      {/* Large Banner Image */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-secondary)]/10 shadow-[0_14px_34px_-16px_rgba(43,35,32,0.22)]">
        <Image
          src={event.thumbnail}
          alt={event.title}
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1200px"
          className="object-cover"
        />
      </div>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-8 lg:col-span-8">
          <div className="space-y-5">
            <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[var(--color-text)] sm:text-4xl">
              {event.title}
            </h1>

            {/* Icon Row: Location, Date, Event Type Badge */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-muted)]">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="font-medium text-[var(--color-text)]">
                  {event.location}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                  <Calendar className="h-4 w-4" />
                </span>
                <span className="font-medium text-[var(--color-text)]">
                  {formattedDate}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent)]/20 px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary-dark)] dark:text-[var(--color-accent)]">
                <Tag className="h-3.5 w-3.5" />
                {event.eventType}
              </span>
            </div>
          </div>

          <div className="stitched-divider" />

          {/* Description / About */}
          <div className="space-y-3">
            <h2 className="font-heading text-2xl font-bold text-[var(--color-text)]">
              About This Event
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-text-muted)]">
              {event.description}
            </p>
          </div>

          <div className="stitched-divider" />

          {/* Organizer Mini-Card */}
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-secondary)] font-heading text-base font-bold text-[var(--color-cream)]">
              {organizerInitials}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Organized by
              </p>
              <p className="font-heading text-lg font-bold text-[var(--color-text)]">
                {event.organizerName}
              </p>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Attendee Count & Join Button */}
        <div className="lg:col-span-4">
          <JoinButton
            eventId={event.id}
            initialAttendeesCount={event.attendeesCount}
            dateLabel={formattedDate}
            location={event.location}
            isPast={isPast}
          />
        </div>
      </div>
    </div>
  );
}

export default function EventDetailsPage({ params }) {
  return (
    <Section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[var(--color-accent)]/15 blur-3xl"
      />
      <Suspense
        fallback={
          <p className="text-sm text-[var(--color-text-muted)]">
            Loading event details...
          </p>
        }
      >
        <EventDetails params={params} />
      </Suspense>
    </Section>
  );
}
