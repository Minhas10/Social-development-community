import { NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";
import {
  createEventInDb,
  getAllEventsFromDb,
  getEventsByOrganizerFromDb,
  getJoinedEventsFromDb,
  getPastEventsFromDb,
  getRecentEventsFromDb,
  getUpcomingEventsFromDb,
} from "@/app/lib/events-server";

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") || "upcoming";

    if (scope === "mine" || scope === "joined") {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: "Please log in to continue." },
          { status: 401 }
        );
      }

      const events =
        scope === "mine"
          ? await getEventsByOrganizerFromDb(session.user.id)
          : await getJoinedEventsFromDb(session.user.id);
      return NextResponse.json({ events });
    }

    if (scope === "recent") {
      const events = await getRecentEventsFromDb(6);
      return NextResponse.json({ events });
    }

    if (scope === "past") {
      const events = await getPastEventsFromDb();
      return NextResponse.json({ events });
    }

    if (scope === "all") {
      const events = await getAllEventsFromDb();
      return NextResponse.json({ events });
    }

    const events = await getUpcomingEventsFromDb();
    return NextResponse.json({ events });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to load events." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to create an event." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const title = String(body?.title ?? "").trim();
    const thumbnail = String(body?.thumbnail ?? "").trim();
    const description = String(body?.description ?? "").trim();
    const location = String(body?.location ?? "").trim();
    const eventType = String(body?.eventType ?? "").trim();
    const date = String(body?.date ?? "").trim();

    if (!title || !thumbnail || !description || !location || !eventType || !date) {
      return NextResponse.json(
        { error: "All event fields are required." },
        { status: 400 }
      );
    }

    if (!isValidHttpUrl(thumbnail)) {
      return NextResponse.json(
        { error: "Please provide a valid http:// or https:// thumbnail URL." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid event date." },
        { status: 400 }
      );
    }

    const event = await createEventInDb(
      { title, thumbnail, description, location, eventType, date },
      session.user
    );

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message ?? "Failed to create event." },
      { status: 500 }
    );
  }
}
