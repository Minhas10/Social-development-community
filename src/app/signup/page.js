"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Section from "@/app/components/Section";
import { useAuth } from "@/app/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await signUp({ name, email, password });
      router.push("/events");
    } catch (err) {
      setError(err?.message ?? "Unable to sign up.");
    }
  }

  return (
    <Section>
      <div className="mx-auto max-w-md space-y-6">
        <h1 className="font-heading text-2xl font-bold">Sign Up</h1>
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            />
          </div>
          <button
            type="submit"
            className="w-full cursor-pointer rounded-full bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-cream)] hover:bg-[var(--color-primary-hover)]"
          >
            Create Account
          </button>
        </form>
        <p className="text-sm text-zinc-500">
          Already have an account?{" "}
          <Link href="/login" className="underline">
            Login
          </Link>
        </p>
      </div>
    </Section>
  );
}
