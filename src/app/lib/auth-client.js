"use client";

import { AuthProvider, useAuth } from "@/app/context/AuthContext";

/**
 * Re-exports AuthProvider and useAuth alongside BetterAuth-compatible
 * helpers so all client components share the same auth context.
 */
export { AuthProvider, useAuth };

export function useSession() {
  const { user, loading } = useAuth();
  return {
    data: user ? { user } : null,
    isPending: loading,
    error: null,
  };
}

export async function signIn() {
  throw new Error("Use useAuth().login() inside components.");
}

export async function signUp() {
  throw new Error("Use useAuth().signUp() inside components.");
}

export async function signOut() {
  throw new Error("Use useAuth().logout() inside components.");
}
