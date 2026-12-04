import { ObjectId } from "mongodb";
import { mockEvents } from "@/app/data/mockEvents";
import { getDb } from "./mongodb";

const EVENTS_COLLECTION = "events";
const PARTICIPANTS_COLLECTION = "participants";

const globalForSeed = globalThis;

function serializeEvent(doc) {
  if (!doc) return null;
  const id = doc.id || (doc._id ? doc._id.toString() : "");
  return {
    id,
    title: doc.title ?? "",
    thumbnail: doc.thumbnail ?? "",
    description: doc.description ?? "",
    location: doc.location ?? "",
    eventType: doc.eventType ?? "Other",
    date:
      doc.date instanceof Date
        ? doc.date.toISOString()
        : String(doc.date ?? ""),
    organizerId: doc.organizerId ?? "",
    organizerName: doc.organizerName ?? "Community Organizer",
    attendeesCount: Number(doc.attendeesCount ?? 0),
  };
}

function buildEventFilter(rawId) {
  if (!rawId) return null;
  let id = String(rawId).trim();
  try {
    id = decodeURIComponent(id);
  } catch {
    // Keep raw id if it is not valid URI encoding
  }
  if (!id) return null;
  if (ObjectId.isValid(id)) {
    return { $or: [{ id }, { _id: new ObjectId(id) }] };
  }
  return { id };
}

async function getEventsCollection() {
  const db = await getDb();
  const collection = db.collection(EVENTS_COLLECTION);

  const seedKey = mockEvents.map((evt) => evt.id).join(",");
  if (
    !globalForSeed._eventsSeededPromise ||
    globalForSeed._eventsSeededKey !== seedKey
  ) {
    globalForSeed._eventsSeededKey = seedKey;
    globalForSeed._eventsSeededPromise = (async () => {
      if (mockEvents.length === 0) return;
      const mockIds = mockEvents.map((evt) => evt.id);
      const existing = await collection
        .find({ id: { $in: mockIds } }, { projection: { id: 1 } })
        .toArray();
      const existingIds = new Set(existing.map((doc) => doc.id));
      const missing = mockEvents.filter((evt) => !existingIds.has(evt.id));
      if (missing.length > 0) {
        const docs = missing.map((evt) => ({
          ...evt,
          createdAt: new Date(evt.date),
          updatedAt: new Date(),
        }));
        await collection.insertMany(docs);
      }
    })().catch((err) => {
      globalForSeed._eventsSeededPromise = null;
      globalForSeed._eventsSeededKey = null;
      throw err;
    });
  }

  await globalForSeed._eventsSeededPromise;
  return collection;
}

async function getParticipantsCollection() {
  const db = await getDb();
  return db.collection(PARTICIPANTS_COLLECTION);
}

export async function getRecentEventsFromDb(limit = 6) {
  const collection = await getEventsCollection();
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const docs = await collection
    .find({ date: { $gte: todayStart.toISOString() } })
    .sort({ date: 1 })
    .limit(limit)
    .toArray();
  return docs.map(serializeEvent);
}

export async function getUpcomingEventsFromDb() {
  const collection = await getEventsCollection();
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const docs = await collection
    .find({ date: { $gte: todayStart.toISOString() } })
    .sort({ date: 1 })
    .toArray();
  return docs.map(serializeEvent);
}

export async function getPastEventsFromDb(limit = 0) {
  const collection = await getEventsCollection();
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  let cursor = collection
    .find({ date: { $lt: todayStart.toISOString() } })
    .sort({ date: -1 });
  if (limit > 0) {
    cursor = cursor.limit(limit);
  }
  const docs = await cursor.toArray();
  return docs.map(serializeEvent);
}

export async function getAllEventsFromDb() {
  const collection = await getEventsCollection();
  const docs = await collection.find({}).sort({ date: 1 }).toArray();
  return docs.map(serializeEvent);
}

export async function getEventByIdFromDb(id) {
  const filter = buildEventFilter(id);
  if (!filter) return null;

  const collection = await getEventsCollection();
  const doc = await collection.findOne(filter);
  return serializeEvent(doc);
}

export async function getEventsByOrganizerFromDb(organizerId) {
  if (!organizerId) return [];
  const collection = await getEventsCollection();
  const docs = await collection
    .find({ organizerId })
    .sort({ date: 1 })
    .toArray();
  return docs.map(serializeEvent);
}

export async function isEventJoinedInDb(eventId, userId) {
  if (!eventId || !userId) return false;
  const participants = await getParticipantsCollection();
  const existing = await participants.findOne({ eventId, userId });
  return Boolean(existing);
}

export async function getJoinedEventsFromDb(userId) {
  if (!userId) return [];
  const participants = await getParticipantsCollection();
  const rows = await participants.find({ userId }).toArray();
  if (rows.length === 0) return [];

  const eventIds = rows.map((row) => row.eventId).filter(Boolean);
  const objectIds = eventIds
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));

  const collection = await getEventsCollection();
  const docs = await collection
    .find({
      $or: [
        { id: { $in: eventIds } },
        ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
      ],
    })
    .sort({ date: 1 })
    .toArray();

  return docs.map(serializeEvent);
}

export async function createEventInDb(data, user) {
  if (!user?.id) {
    throw new Error("You must be logged in to create an event.");
  }

  const collection = await getEventsCollection();
  const now = new Date();
  const doc = {
    title: data.title,
    thumbnail:
      data.thumbnail || "https://picsum.photos/seed/kallyan-new/800/500",
    description: data.description,
    location: data.location,
    eventType: data.eventType || "Other",
    date: data.date ? new Date(data.date).toISOString() : now.toISOString(),
    organizerId: user.id,
    organizerName: user.name || user.email || "Community Organizer",
    attendeesCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(doc);
  return serializeEvent({ ...doc, _id: result.insertedId });
}

export async function updateEventInDb(eventId, updates, userId) {
  const filter = buildEventFilter(eventId);
  if (!filter) {
    return { status: 404, error: "Event not found." };
  }

  const collection = await getEventsCollection();
  const existing = await collection.findOne(filter);
  if (!existing) {
    return { status: 404, error: "Event not found." };
  }
  if (existing.organizerId !== userId) {
    return {
      status: 403,
      error: "Only the event creator can edit this event.",
    };
  }

  const nextFields = {
    title: updates.title ?? existing.title,
    thumbnail: updates.thumbnail ?? existing.thumbnail,
    description: updates.description ?? existing.description,
    location: updates.location ?? existing.location,
    eventType: updates.eventType ?? existing.eventType,
    date: updates.date ? new Date(updates.date).toISOString() : existing.date,
    updatedAt: new Date(),
  };

  await collection.updateOne({ _id: existing._id }, { $set: nextFields });
  return {
    status: 200,
    event: serializeEvent({ ...existing, ...nextFields }),
  };
}

export async function deleteEventInDb(eventId, userId) {
  const filter = buildEventFilter(eventId);
  if (!filter) {
    return { status: 404, error: "Event not found." };
  }

  const collection = await getEventsCollection();
  const existing = await collection.findOne(filter);
  if (!existing) {
    return { status: 404, error: "Event not found." };
  }
  if (existing.organizerId !== userId) {
    return {
      status: 403,
      error: "Only the event creator can delete this event.",
    };
  }

  await collection.deleteOne({ _id: existing._id });
  const participants = await getParticipantsCollection();
  const serializedId = existing.id || existing._id.toString();
  await participants.deleteMany({ eventId: serializedId });

  return { status: 200, ok: true, id: serializedId };
}

export async function joinEventInDb(eventId, userId) {
  const filter = buildEventFilter(eventId);
  if (!filter) {
    return { status: 404, error: "Event not found." };
  }

  const collection = await getEventsCollection();
  const existing = await collection.findOne(filter);
  if (!existing) {
    return { status: 404, error: "Event not found." };
  }

  const serializedId = existing.id || existing._id.toString();
  const participants = await getParticipantsCollection();
  const already = await participants.findOne({
    eventId: serializedId,
    userId,
  });

  if (already) {
    return {
      status: 200,
      ok: true,
      alreadyJoined: true,
      eventId: serializedId,
      userId,
      attendeesCount: Number(existing.attendeesCount ?? 0),
    };
  }

  const joinedAt = new Date();
  await participants.insertOne({
    eventId: serializedId,
    userId,
    joinedAt,
  });
  await collection.updateOne(
    { _id: existing._id },
    { $inc: { attendeesCount: 1 } }
  );

  return {
    status: 200,
    ok: true,
    alreadyJoined: false,
    eventId: serializedId,
    userId,
    joinedAt: joinedAt.toISOString(),
    attendeesCount: Number(existing.attendeesCount ?? 0) + 1,
  };
}
