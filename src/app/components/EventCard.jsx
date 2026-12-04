import Image from "next/image";
import { Calendar, MapPin } from "lucide-react";
import Button from "./ui/button";

export default function EventCard({ event }) {
  const id = event?.id ?? "sample";
  const title = event?.title ?? "Untitled Event";
  const type = event?.eventType ?? event?.type ?? "Community";
  const rawDate = event?.date ?? "TBD";
  const date = rawDate.includes("T") ? rawDate.split("T")[0] : rawDate;
  const location = event?.location ?? "Dhaka";
  const image =
    event?.thumbnail ??
    event?.image ??
    "https://picsum.photos/seed/kallyan-default/800/500";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_10px_28px_-14px_rgba(43,35,32,0.18)] transition-shadow hover:shadow-[0_16px_34px_-14px_rgba(43,35,32,0.24)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-secondary)]/10">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3">
          <span className="inline-block rounded-full bg-[var(--color-accent)]/20 px-3 py-1 text-xs font-semibold text-[var(--color-primary-dark)] dark:text-[var(--color-accent)]">
            {type}
          </span>
        </div>

        <h3
          title={title}
          className="truncate font-heading text-lg font-bold text-[var(--color-text)]"
        >
          {title}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-[var(--color-text-muted)]">
          <p className="flex items-center gap-2 truncate">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <span className="truncate">{location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <span>{date}</span>
          </p>
        </div>

        <div className="mt-auto pt-5">
          <Button href={`/events/${id}`} variant="primary" className="w-full">
            View Event
          </Button>
        </div>
      </div>
    </article>
  );
}
