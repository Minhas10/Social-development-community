import { NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";
import {
  deleteEventInDb,
  getEventByIdFromDb,
  updateEventInDb,
} from "@/app/lib/events-server";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const event = await getEventByIdFromDb(id);
    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    return NextResponse.json({ event });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to load event." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to edit an event." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const result = await updateEventInDb(id, body ?? {}, session.user.id);

    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ event: result.event });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to update event." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to delete an event." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const result = await deleteEventInDb(id, session.user.id);

    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ ok: true, id: result.id });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to delete event." },
      { status: 500 }
    );
  }
}
