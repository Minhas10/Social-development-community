"use client";

import { createContext, useContext } from "react";
import { authClient } from "@/app/lib/auth-client";

/**
 * @typedef {import("@/app/types").User} User
 */

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  loginWithGoogle: async () => {},
  logout: async () => {},
  signUp: async () => {},
});

export function AuthProvider({ children }) {
  const { data: sessionData, isPending, refetch } = authClient.useSession();

  const rawUser = sessionData?.user ?? null;
  /** @type {User | null} */
  const user = rawUser
    ? {
        ...rawUser,
        uid: rawUser.id,
        displayName: rawUser.name || rawUser.email || "Community Member",
        photoURL: rawUser.image || "",
      }
    : null;

  async function login({ email, password } = {}) {
    if (!email || !password) {
      throw new Error("Email and password are required.");
    }
    const { data, error } = await authClient.signIn.email({
      email,
      password,
    });
    if (error) {
      throw new Error(error.message || "Unable to sign in.");
    }
    await refetch();
    return data;
  }

  async function loginWithGoogle(callbackURL = "/events") {
    const { data, error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
    if (error) {
      throw new Error(error.message || "Unable to sign in with Google.");
    }
    return data;
  }

  async function signUp({ name, email, password, image } = {}) {
    if (!email || !password) {
      throw new Error("Email and password are required.");
    }
    const cleanImage = typeof image === "string" ? image.trim() : "";
    const { data, error } = await authClient.signUp.email({
      name: name || email.split("@")[0],
      email,
      password,
      ...(cleanImage ? { image: cleanImage } : {}),
    });
    if (error) {
      throw new Error(error.message || "Unable to sign up.");
    }
    await refetch();
    return data;
  }

  async function logout() {
    const { error } = await authClient.signOut();
    if (error) {
      throw new Error(error.message || "Unable to sign out.");
    }
    await refetch();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: isPending,
        login,
        loginWithGoogle,
        logout,
        signUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
