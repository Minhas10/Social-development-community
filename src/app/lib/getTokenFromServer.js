import { cookies } from "next/headers";

/**
 * Reads the auth session token from server-side cookies.
 * Adjust the cookie name when BetterAuth is configured.
 */
export async function getTokenFromServer() {
  const cookieStore = await cookies();
  return (
    cookieStore.get("better-auth.session_token")?.value ??
    cookieStore.get("__Secure-better-auth.session_token")?.value ??
    null
  );
}
