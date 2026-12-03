"use client";

import { createContext, useContext, useState } from "react";

/**
 * @typedef {import("@/app/types").User} User
 */

const AuthContext = createContext({
  user: null,
  loading: false,
  login: async () => {},
  logout: async () => {},
  signUp: async () => {},
});

/** @type {User} */
const MOCK_USER = {
  uid: "user-101",
  displayName: "Amina Rahman",
  email: "amina@kallyan.org",
  photoURL: "",
};

export function AuthProvider({ children }) {
  /** @type {[User | null, Function]} */
  const [user, setUser] = useState(null);
  const [loading] = useState(false);

  // TODO: replace mock login/logout with a real auth provider (e.g. Firebase Auth or NextAuth) in a later step.
  async function login(credentials) {
    if (credentials?.email) {
      const nameFromEmail =
        credentials.email.split("@")[0] || "Community Member";
      setUser({
        uid: `user-${Date.now()}`,
        displayName: credentials.name || nameFromEmail,
        email: credentials.email,
        photoURL: credentials.photoURL || "",
      });
      return;
    }
    setUser(MOCK_USER);
  }

  async function signUp({ name, email, password } = {}) {
    if (!email || !password) {
      throw new Error("Email and password are required.");
    }
    setUser({
      uid: `user-${Date.now()}`,
      displayName: name || email.split("@")[0],
      email,
      photoURL: "",
    });
  }

  async function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, signUp }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
