"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Upcoming Events", href: "/events" },
  { label: "Create Event", href: "/create-event" },
];

const SOCIAL_LINKS = [
  { label: "X", href: "https://x.com", Icon: FaXTwitter },
  { label: "Facebook", href: "https://facebook.com", Icon: FaFacebookF },
  { label: "Instagram", href: "https://instagram.com", Icon: FaInstagram },
  { label: "YouTube", href: "https://youtube.com", Icon: FaYoutube },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="mt-auto bg-[var(--color-secondary-dark)] text-[var(--color-cream)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Top Band: Tagline + Volunteer CTA */}
        <div className="flex flex-col items-start justify-between gap-6 pb-8 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)]/65">
              Community in Action
            </p>
            <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
              Kallyan — Small Acts, Shared Good.
            </h2>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[var(--color-cream)] shadow-md transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            Join as a Volunteer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Hand-stitched dashed divider */}
        <div className="stitched-divider-light my-2" />

        {/* 4-column content */}
        <div className="grid grid-cols-1 gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Logo + short description */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] font-heading text-lg font-bold text-[var(--color-cream)]">
                K
              </span>
              <span className="font-heading text-xl font-bold">Kallyan</span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-cream)]/75">
              Connecting neighbors, organizers, and volunteers around meaningful
              local initiatives and community events.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4">
            <h3 className="font-heading text-base font-semibold text-[var(--color-cream)]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--color-cream)]/80">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-[var(--color-cream)] hover:underline hover:underline-offset-4"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div className="space-y-4">
            <h3 className="font-heading text-base font-semibold text-[var(--color-cream)]">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-[var(--color-cream)]/80">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>hello@kallyan.org</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                <span>Dhanmondi, Dhaka 1209</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Mini Newsletter + Socials */}
          <div className="space-y-4">
            <h3 className="font-heading text-base font-semibold text-[var(--color-cream)]">
              Stay Updated
            </h3>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Your email"
                aria-label="Email address for newsletter"
                className="w-full min-w-0 rounded-full border border-[var(--color-cream)]/25 bg-[var(--color-cream)]/10 px-3.5 py-2 text-xs text-[var(--color-cream)] placeholder:text-[var(--color-cream)]/55 focus:border-[var(--color-cream)]/60 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 cursor-pointer rounded-full bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-cream)] transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                Join
              </button>
            </form>
            {subscribed ? (
              <p className="text-xs text-[var(--color-cream)]/80">
                Thanks for subscribing!
              </p>
            ) : null}

            <div className="flex items-center gap-2.5 pt-1">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-cream)]/30 text-[var(--color-cream)]/85 transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-cream)]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--color-cream)]/15 pt-6 text-xs text-[var(--color-cream)]/65 sm:flex-row">
          <p>&copy; 2026 Kallyan. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/events" className="hover:text-[var(--color-cream)]">
              Privacy
            </Link>
            <Link href="/events" className="hover:text-[var(--color-cream)]">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
