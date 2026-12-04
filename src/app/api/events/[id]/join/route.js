import { NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";
import { isEventJoinedInDb, joinEventInDb } from "@/app/lib/events-server";

export async function GET(request, { params }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return NextResponse.json({ joined: false });
    }

    const { id } = await params;
    const joined = await isEventJoinedInDb(id, session.user.id);
    return NextResponse.json({ joined });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to check join status." },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to join an event." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const result = await joinEventInDb(id, session.user.id);
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to join event." },
      { status: 500 }
    );
  }
}
