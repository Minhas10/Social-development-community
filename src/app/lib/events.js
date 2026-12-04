import { mockEvents } from "@/app/data/mockEvents";

// In-memory mock stores for events and joined participants
let eventsStore = [...mockEvents];
const mockJoinedByUser = new Map();

export async function getRecentEvents() {
  // TODO: replace with a MongoDB query using .find().sort({date:1}).limit(6) once the API route exists.
  return [...eventsStore]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 6);
}

export async function getAllEvents() {
  return [...eventsStore].sort((a, b) => new Date(a.date) - new Date(b.date));
}

export async function getUpcomingEvents() {
  // TODO: replace with a MongoDB query filtering date >= now.
  const now = new Date();
  return [...eventsStore]
    .filter((event) => new Date(event.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export async function getEventById(id) {
  return eventsStore.find((event) => event.id === id) ?? null;
}

export function getEventByIdSync(id) {
  return eventsStore.find((event) => event.id === id) ?? null;
}

export function getEventsByOrganizer(organizerId) {
  // TODO: replace with an API/MongoDB query filtering organizerId === user.uid.
  if (!organizerId) return [];
  return eventsStore
    .filter((event) => event.organizerId === organizerId)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function isEventJoined(eventId, userId) {
  if (!eventId || !userId) return false;
  return mockJoinedByUser.get(userId)?.has(eventId) ?? false;
}

export function getJoinedEvents(userId) {
  // TODO: replace with an API/MongoDB query joining "participants" and "events" for userId.
  if (!userId) return [];
  const joinedIds = mockJoinedByUser.get(userId);
  if (!joinedIds || joinedIds.size === 0) return [];
  return eventsStore
    .filter((event) => joinedIds.has(event.id))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export async function joinEvent(eventId, userId) {
  // TODO: replace with a real API route that writes { eventId, userId, joinedAt } to a MongoDB "participants" collection.
  if (!eventId || !userId) {
    throw new Error("Both eventId and userId are required to join an event.");
  }

  let joinedSet = mockJoinedByUser.get(userId);
  if (!joinedSet) {
    joinedSet = new Set();
    mockJoinedByUser.set(userId, joinedSet);
  }

  const alreadyJoined = joinedSet.has(eventId);
  joinedSet.add(eventId);

  return {
    ok: true,
    alreadyJoined,
    eventId,
    userId,
    joinedAt: new Date().toISOString(),
  };
}

export async function createEvent(data, user) {
  // TODO: replace with a POST to a MongoDB-backed API route, storing organizerId from the authenticated user.
  if (!user?.uid) {
    throw new Error("You must be logged in to create an event.");
  }

  const newEvent = {
    id: `evt-${Date.now()}`,
    title: data.title,
    thumbnail:
      data.thumbnail || "https://picsum.photos/seed/kallyan-new/800/500",
    description: data.description,
    location: data.location,
    eventType: data.eventType || "Community",
    date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
    organizerId: user.uid,
    organizerName: user.displayName || user.email || "Community Organizer",
    attendeesCount: 0,
  };

  eventsStore = [newEvent, ...eventsStore];
  return newEvent;
}

export async function updateEvent(eventId, updates, userId) {
  // TODO: wire to a real update API, enforcing creator-only edits server-side.
  const index = eventsStore.findIndex((event) => event.id === eventId);
  if (index === -1) {
    throw new Error("Event not found.");
  }
  if (eventsStore[index].organizerId !== userId) {
    throw new Error("Only the event creator can edit this event.");
  }

  const updated = {
    ...eventsStore[index],
    title: updates.title ?? eventsStore[index].title,
    thumbnail: updates.thumbnail ?? eventsStore[index].thumbnail,
    description: updates.description ?? eventsStore[index].description,
    location: updates.location ?? eventsStore[index].location,
    eventType: updates.eventType ?? eventsStore[index].eventType,
    date: updates.date
      ? new Date(updates.date).toISOString()
      : eventsStore[index].date,
  };

  eventsStore = eventsStore.map((item, idx) => (idx === index ? updated : item));
  return updated;
}

export async function deleteEvent(eventId, userId) {
  // TODO: replace with a DELETE API call, enforcing server-side that only the event's creator can delete it.
  const target = eventsStore.find((event) => event.id === eventId);
  if (!target) {
    throw new Error("Event not found.");
  }
  if (target.organizerId !== userId) {
    throw new Error("Only the event creator can delete this event.");
  }

  eventsStore = eventsStore.filter((event) => event.id !== eventId);
  return { ok: true, id: eventId };
}
