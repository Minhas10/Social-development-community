"use client";

import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import Button from "./ui/button";

const DEFAULT_EVENT_TYPES = [
  "Relief Distribution",
  "Blood Donation",
  "Cleanup Drive",
  "Fundraiser",
  "Awareness Campaign",
  "Other",
];

function toDateInputValue(rawDate) {
  if (!rawDate) return "";
  return rawDate.includes("T") ? rawDate.split("T")[0] : rawDate;
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function EventForm({
  initialData = {},
  onSubmit,
  submitLabel = "Publish Event",
  submitting = false,
  validateFutureDate = true,
}) {
  const [title, setTitle] = useState(initialData.title ?? "");
  const [thumbnail, setThumbnail] = useState(initialData.thumbnail ?? "");
  const [description, setDescription] = useState(initialData.description ?? "");
  const [location, setLocation] = useState(initialData.location ?? "");
  const [eventType, setEventType] = useState(
    initialData.eventType ?? DEFAULT_EVENT_TYPES[0]
  );
  const [date, setDate] = useState(toDateInputValue(initialData.date));
  const [errors, setErrors] = useState({});
  const [failedPreviewUrl, setFailedPreviewUrl] = useState("");

  const eventTypeOptions =
    initialData.eventType &&
    !DEFAULT_EVENT_TYPES.includes(initialData.eventType)
      ? [initialData.eventType, ...DEFAULT_EVENT_TYPES]
      : DEFAULT_EVENT_TYPES;

  const todayString = getTodayDateString();
  const trimmedThumb = thumbnail.trim();
  const showPreview =
    isValidHttpUrl(trimmedThumb) && failedPreviewUrl !== trimmedThumb;

  function clearFieldError(field) {
    if (!errors[field]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate() {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = "Please enter an event title.";
    }
    if (!trimmedThumb) {
      nextErrors.thumbnail = "Please provide a thumbnail image URL.";
    } else if (!isValidHttpUrl(trimmedThumb)) {
      nextErrors.thumbnail =
        "Please enter a valid URL starting with http:// or https://.";
    }
    if (!eventType) {
      nextErrors.eventType = "Please select an event type.";
    }
    if (!date) {
      nextErrors.date = "Please choose an event date.";
    } else if (validateFutureDate && date < todayString) {
      nextErrors.date = "Event date must be today or later.";
    }
    if (!location.trim()) {
      nextErrors.location = "Please specify the event location.";
    }
    if (!description.trim()) {
      nextErrors.description = "Please add a description for volunteers.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    onSubmit?.({
      title: title.trim(),
      thumbnail: trimmedThumb,
      description: description.trim(),
      location: location.trim(),
      eventType,
      date,
    });
  }

  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/60 px-4 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_12px_32px_-16px_rgba(43,35,32,0.18)] sm:p-8"
    >
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]"
          htmlFor="event-title"
        >
          Title
        </label>
        <input
          id="event-title"
          type="text"
          placeholder="e.g. Dhanmondi Lake Cleanup Drive"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearFieldError("title");
          }}
          className={inputClass}
        />
        {errors.title ? (
          <p className="mt-1.5 text-xs font-medium text-[var(--color-primary)]">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        <div>
          <label
            className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]"
            htmlFor="event-thumbnail"
          >
            Thumbnail Image URL
          </label>
          <input
            id="event-thumbnail"
            type="url"
            placeholder="https://picsum.photos/seed/kallyan/800/500"
            value={thumbnail}
            onChange={(e) => {
              setThumbnail(e.target.value);
              clearFieldError("thumbnail");
            }}
            className={inputClass}
          />
          {errors.thumbnail ? (
            <p className="mt-1.5 text-xs font-medium text-[var(--color-primary)]">
              {errors.thumbnail}
            </p>
          ) : null}
        </div>

        {/* Small Live Image Preview */}
        <div className="flex items-center gap-4 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/50 p-3">
          <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-secondary)]/10">
            {showPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={trimmedThumb}
                alt="Event thumbnail preview"
                onError={() => setFailedPreviewUrl(trimmedThumb)}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-5 w-5 text-[var(--color-text-muted)]" />
            )}
          </div>
          <div className="min-w-0 text-xs text-[var(--color-text-muted)]">
            <p className="font-semibold text-[var(--color-text)]">
              Live Thumbnail Preview
            </p>
            <p className="truncate">
              {showPreview
                ? "Image loaded and ready to publish."
                : "Paste a valid http(s) image URL to preview."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]"
            htmlFor="event-type"
          >
            Event Type
          </label>
          <select
            id="event-type"
            value={eventType}
            onChange={(e) => {
              setEventType(e.target.value);
              clearFieldError("eventType");
            }}
            className={inputClass}
          >
            {eventTypeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.eventType ? (
            <p className="mt-1.5 text-xs font-medium text-[var(--color-primary)]">
              {errors.eventType}
            </p>
          ) : null}
        </div>

        <div>
          <label
            className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]"
            htmlFor="event-date"
          >
            Event Date
          </label>
          <input
            id="event-date"
            type="date"
            min={validateFutureDate ? todayString : undefined}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clearFieldError("date");
            }}
            className={inputClass}
          />
          {errors.date ? (
            <p className="mt-1.5 text-xs font-medium text-[var(--color-primary)]">
              {errors.date}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]"
          htmlFor="event-location"
        >
          Location
        </label>
        <input
          id="event-location"
          type="text"
          placeholder="e.g. Dhanmondi Lake, Dhaka"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            clearFieldError("location");
          }}
          className={inputClass}
        />
        {errors.location ? (
          <p className="mt-1.5 text-xs font-medium text-[var(--color-primary)]">
            {errors.location}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]"
          htmlFor="event-description"
        >
          Description
        </label>
        <textarea
          id="event-description"
          rows={5}
          placeholder="Describe what volunteers will do, what to bring, and meeting point details..."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            clearFieldError("description");
          }}
          className={inputClass}
        />
        {errors.description ? (
          <p className="mt-1.5 text-xs font-medium text-[var(--color-primary)]">
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full sm:w-auto"
        >
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
