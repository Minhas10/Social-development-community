"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import ThemeToggle from "./ThemeToggle";

const DROPDOWN_ITEMS = [
  { label: "Create Event", href: "/create-event" },
  { label: "Manage Events", href: "/manage-events" },
  { label: "Joined Events", href: "/joined-events" },
];

function getInitials(name, email) {
  const source = (name || email || "K").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const displayName = user?.displayName || user?.email || "Member";
  const initials = getInitials(user?.displayName, user?.email);

  function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
  }

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-secondary)] text-[var(--color-cream)] shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Left: Monogram + Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--color-cream)] transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-cream)]/30 bg-[var(--color-primary)] font-heading text-lg font-bold text-[var(--color-cream)]">
            K
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            Kallyan
          </span>
        </Link>

        {/* Desktop Nav + Auth */}
        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/events"
            className="text-sm font-medium text-[var(--color-cream)]/90 transition-colors hover:text-[var(--color-cream)] hover:underline hover:underline-offset-4"
          >
            Upcoming Events
          </Link>

          <ThemeToggle />

          {!user ? (
            <Link
              href="/login"
              className="rounded-full bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-cream)] shadow-sm transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Login
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              {/* Avatar + CSS-only hover tooltip + dropdown */}
              <div className="relative" ref={dropdownRef}>
                <div className="group relative flex items-center">
                  {/* CSS-only tooltip above avatar */}
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-0.5 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 text-[11px] leading-tight font-medium text-[var(--color-text)] opacity-0 shadow-md transition-all duration-150 group-hover:opacity-100">
                    {displayName}
                  </span>

                  <button
                    type="button"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    aria-label="Open account menu"
                    className="flex cursor-pointer items-center gap-1 rounded-full p-0.5 transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-cream)]"
                  >
                    {user.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.photoURL}
                        alt={displayName}
                        className="h-9 w-9 rounded-full border-2 border-[var(--color-cream)]/70 object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--color-cream)]/70 bg-[var(--color-primary)] text-xs font-bold text-[var(--color-cream)]">
                        {initials}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-4 w-4 text-[var(--color-cream)]/80 transition-transform duration-150 ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Floating rounded-2xl dropdown */}
                {dropdownOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2.5 w-52 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 text-[var(--color-text)] shadow-xl"
                  >
                    {DROPDOWN_ITEMS.map((item, idx) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--color-cream-soft)] ${
                          idx < DROPDOWN_ITEMS.length - 1
                            ? "border-b border-dashed border-[var(--color-border)]"
                            : ""
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-full border border-[var(--color-cream)]/45 px-4 py-1.5 text-sm font-medium text-[var(--color-cream)] transition-colors hover:border-[var(--color-cream)] hover:bg-[var(--color-cream)]/10"
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[var(--color-cream)]/30 p-2 text-[var(--color-cream)]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Backdrop */}
      {mobileOpen ? (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] md:hidden"
          aria-hidden="true"
        />
      ) : null}

      {/* Mobile Slide-in Panel from Right */}
      <aside
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col justify-between bg-[var(--color-secondary)] p-6 text-[var(--color-cream)] shadow-2xl transition-transform duration-300 md:hidden ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-dashed border-[var(--color-cream)]/25 pb-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] font-heading text-base font-bold text-[var(--color-cream)]">
                K
              </span>
              <span className="font-heading text-lg font-bold">Kallyan</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="cursor-pointer rounded-full border border-[var(--color-cream)]/30 p-1.5 text-[var(--color-cream)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {user ? (
            <div className="flex items-center gap-3 rounded-2xl bg-[var(--color-secondary-dark)]/70 p-3">
              {user.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.photoURL}
                  alt={displayName}
                  className="h-10 w-10 rounded-full border border-[var(--color-cream)]/60 object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-[var(--color-cream)]">
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                {user.email ? (
                  <p className="truncate text-xs text-[var(--color-cream)]/70">
                    {user.email}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col space-y-1">
            <Link
              href="/events"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--color-cream)]/10"
            >
              Upcoming Events
            </Link>
            {user
              ? DROPDOWN_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--color-cream)]/10"
                  >
                    {item.label}
                  </Link>
                ))
              : null}
          </div>
        </div>

        <div className="space-y-3 border-t border-dashed border-[var(--color-cream)]/25 pt-4">
          <ThemeToggle showLabel className="w-full py-2" />
          {!user ? (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-center text-sm font-semibold text-[var(--color-cream)] transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Login
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full cursor-pointer rounded-full border border-[var(--color-cream)]/45 px-5 py-2.5 text-sm font-medium text-[var(--color-cream)] transition-colors hover:bg-[var(--color-cream)]/10"
            >
              Logout
            </button>
          )}
        </div>
      </aside>
    </header>
  );
}
