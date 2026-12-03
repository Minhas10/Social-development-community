/**
 * BetterAuth catch-all route handler.
 * Once BetterAuth is configured in your auth instance, replace with:
 *   import { auth } from "@/app/lib/auth";
 *   import { toNextJsHandler } from "better-auth/next-js";
 *   export const { GET, POST } = toNextJsHandler(auth);
 */

export async function GET() {
  return Response.json(
    { message: "BetterAuth GET handler placeholder" },
    { status: 501 }
  );
}

export async function POST() {
  return Response.json(
    { message: "BetterAuth POST handler placeholder" },
    { status: 501 }
  );
}
