"use client";

import { Lock } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import Section from "@/app/components/ui/section";
import Button from "@/app/components/ui/button";

export default function ProtectedRoute({ children }) {
  const { user, loading, login } = useAuth();

  if (loading) {
    return (
      <Section>
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-[var(--color-text-muted)]">
            Checking session...
          </p>
        </div>
      </Section>
    );
  }

  if (!user) {
    return (
      <Section>
        <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center shadow-xs">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="font-heading text-2xl font-bold text-[var(--color-text)]">
            Please log in to continue
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            This page is only available for signed-in Kallyan members.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => login()} variant="primary">
              Login
            </Button>
            <Button href="/" variant="secondary">
              Back to Home
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  return children;
}
