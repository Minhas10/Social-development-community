import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Section from "./components/ui/section";
import Button from "./components/ui/button";
import EventCard from "./components/EventCard";
import {
  getPastEventsFromServer,
  getRecentEventsFromServer,
} from "./lib/events-api";

const HERO_STATS = [
  { value: "120+", label: "Events Hosted" },
  { value: "5,000+", label: "Volunteers" },
  { value: "40+", label: "Districts Reached" },
];

const FEATURES = [
  {
    title: "Discover Verified Events",
    description:
      "Browse vetted neighborhood drives led by trusted local organizers.",
    Icon: ShieldCheck,
  },
  {
    title: "One-Click Join",
    description:
      "Reserve your volunteer spot in seconds without messy sign-up sheets.",
    Icon: MousePointerClick,
  },
  {
    title: "Track Your Impact",
    description:
      "Keep all your joined drives and upcoming commitments in one place.",
    Icon: Sparkles,
  },
  {
    title: "Organize Your Own Drive",
    description:
      "Publish a community initiative and rally helping hands near you.",
    Icon: CalendarPlus,
  },
];

const GALLERY_PHOTOS = [
  {
    src: "https://picsum.photos/seed/kallyan-gal-1/600/600",
    alt: "Volunteers planting trees in a community park",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-2/600/600",
    alt: "Neighborhood food packing drive",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-3/600/600",
    alt: "Students and mentors at a weekend literacy circle",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-4/600/600",
    alt: "Lakeside cleanup team sorting recyclables",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-5/600/600",
    alt: "Community health camp volunteer desk",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-6/600/600",
    alt: "Warm winter blankets prepared for distribution",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-7/600/600",
    alt: "Book fair corner set up for rural students",
  },
  {
    src: "https://picsum.photos/seed/kallyan-gal-8/600/600",
    alt: "Volunteers smiling after a coastal sapling drive",
  },
];

async function RecentEventsGrid() {
  await connection();
  const recentEvents = await getRecentEventsFromServer(6);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recentEvents.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

async function PastEventsGrid() {
  await connection();
  const pastEvents = await getPastEventsFromServer(4);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {pastEvents.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

export default function HomePage() {

  return (
    <div>
      {/* 1. Banner / Hero */}
      <Section className="relative overflow-hidden bg-[var(--color-secondary)] text-[var(--color-cream)]">
        {/* Blurred terracotta & gold blobs behind the copy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[var(--color-primary)]/40 blur-3xl sm:h-[26rem] sm:w-[26rem]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-[var(--color-accent)]/25 blur-3xl"
        />

        <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy & CTAs */}
          <div className="space-y-7 lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-[var(--color-cream)]/25 bg-[var(--color-cream)]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)]">
              Community Social Service Platform
            </span>

            <h1 className="font-heading text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              Every Small Act Builds a Kinder Community
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--color-cream)]/85 sm:text-lg">
              Join neighbors across Bangladesh for local cleanups, food drives,
              literacy circles, and relief efforts—or launch your own initiative
              in minutes.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Button href="/events" variant="primary" size="lg">
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link
                href="/create-event"
                className="inline-flex items-center rounded-full border-2 border-[var(--color-cream)]/45 px-7 py-3 text-base font-semibold text-[var(--color-cream)] transition-colors hover:border-[var(--color-cream)] hover:bg-[var(--color-cream)]/10"
              >
                Create an Event
              </Link>
            </div>

            {/* 3 Circular Badge Stats */}
            <div className="flex flex-wrap items-center gap-4 pt-2 sm:gap-6">
              {HERO_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[var(--color-cream)]/25 bg-[var(--color-secondary-dark)]/75 p-2 text-center shadow-sm sm:h-28 sm:w-28"
                >
                  <span className="font-heading text-lg font-bold text-[var(--color-accent)] sm:text-xl">
                    {stat.value}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-tight text-[var(--color-cream)]/85">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Framed Collage */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[var(--color-cream)]/20 bg-[var(--color-cream)]/10 p-3 backdrop-blur-xs">
              <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-2xl">
                <Image
                  src="https://picsum.photos/seed/kallyan-hero-main/900/600"
                  alt="Volunteers collaborating at a Kallyan community drive"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="https://picsum.photos/seed/kallyan-hero-sub1/500/400"
                  alt="Tree plantation volunteers"
                  fill
                  sizes="(max-width: 1024px) 50vw, 20vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="https://picsum.photos/seed/kallyan-hero-sub2/500/400"
                  alt="Community meal box preparation"
                  fill
                  sizes="(max-width: 1024px) 50vw, 20vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* 2. Feature Section */}
      <Section>
        <div className="mb-10 max-w-2xl space-y-2">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Why Kallyan
          </h2>
          <p className="text-sm text-[var(--color-muted)] sm:text-base">
            Thoughtfully built so showing up for your neighborhood feels simple
            and rewarding.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ title, description, Icon }) => (
            <div
              key={title}
              className="flex h-full flex-col rounded-2xl border border-[var(--color-ink)]/10 bg-[var(--color-cream-soft)] p-6 shadow-xs dark:border-[var(--color-cream)]/10"
            >
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="font-heading text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* 3. Recent Upcoming Events */}
      <Section className="bg-[var(--color-cream-soft)]/70">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Upcoming Near You
            </h2>
            <p className="text-sm text-[var(--color-muted)] sm:text-base">
              Six upcoming community drives ready for extra hands.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-secondary)]/30 px-5 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] dark:border-[var(--color-cream)]/30"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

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
          <RecentEventsGrid />
        </Suspense>
      </Section>

      {/* 4. Past Events */}
      <Section>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Past Events
            </h2>
            <p className="text-sm text-[var(--color-muted)] sm:text-base">
              Four recent community drives our volunteers have completed.
            </p>
          </div>
          <Link
            href="/events#past-events"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-secondary)]/30 px-5 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] dark:border-[var(--color-cream)]/30"
          >
            See All Past Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ))}
            </div>
          }
        >
          <PastEventsGrid />
        </Suspense>
      </Section>

      {/* 5. Gallery Section (Static) */}
      <Section className="bg-[var(--color-cream-soft)]/50">
        <div className="mb-10 max-w-2xl space-y-2">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Moments From the Ground
          </h2>
          <p className="text-sm text-[var(--color-muted)] sm:text-base">
            Snapshots of neighbors showing up together across recent drives.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {GALLERY_PHOTOS.map((photo) => (
            <div
              key={photo.src}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-[var(--color-secondary)]/10"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </Section>

      {/* 5. Newsletter Section (Design Only) */}
      <div className="stitched-divider" />
      <Section className="bg-[var(--color-primary)]/10">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <div className="space-y-2">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Get Weekly Local Drives in Your Inbox
            </h2>
            <p className="text-sm text-[var(--color-muted)] sm:text-base">
              One short digest every Friday with verified volunteer events near
              you.
            </p>
          </div>

          <form className="mx-auto flex max-w-lg flex-col gap-3 sm:flex-row">
            <input
              type="email"
              placeholder="Enter your email address"
              aria-label="Email address"
              className="w-full flex-1 rounded-full border border-[var(--color-ink)]/20 bg-[var(--background)] px-5 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none dark:border-[var(--color-cream)]/20"
            />
            <button
              type="button"
              className="cursor-pointer rounded-full bg-[var(--color-primary)] px-7 py-3 text-sm font-semibold text-[var(--color-cream)] shadow-sm transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </Section>
    </div>
  );
}
