import { getTokenFromClient } from "./getTokenFromClient";
import {
  getAllEventsFromServer,
  getEventByIdFromServer,
  getPastEventsFromServer,
  getRecentEventsFromServer,
  getUpcomingEventsFromServer,
  requestServerJson,
} from "./events-api";

async function getAuthHeaders() {
  const token = await getTokenFromClient();
  if (!token) {
    throw new Error("Please log in to continue.");
  }
  return { Authorization: `Bearer ${token}` };
}

export const getRecentEvents = getRecentEventsFromServer;
export const getAllEvents = getAllEventsFromServer;
export const getUpcomingEvents = getUpcomingEventsFromServer;
export const getPastEvents = getPastEventsFromServer;
export const getEventById = getEventByIdFromServer;

export async function getEventsByOrganizer() {
  const headers = await getAuthHeaders();
  const { events } = await requestServerJson("/events/mine", { headers });
  return events ?? [];
}

export async function isEventJoined(eventId) {
  if (!eventId) return false;
  const headers = await getAuthHeaders();
  const { joined } = await requestServerJson(
    `/events/${encodeURIComponent(eventId)}/join`,
    { headers }
  );
  return Boolean(joined);
}

export async function getJoinedEvents() {
  const headers = await getAuthHeaders();
  const { events } = await requestServerJson("/events/joined", { headers });
  return events ?? [];
}

export async function joinEvent(eventId) {
  if (!eventId) {
    throw new Error("Event ID is required to join an event.");
  }
  const headers = await getAuthHeaders();
  return requestServerJson(`/events/${encodeURIComponent(eventId)}/join`, {
    method: "POST",
    headers,
  });
}

export async function createEvent(data) {
  const headers = await getAuthHeaders();
  const { event } = await requestServerJson("/events", {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return event;
}

export async function updateEvent(eventId, updates) {
  const headers = await getAuthHeaders();
  const { event } = await requestServerJson(
    `/events/${encodeURIComponent(eventId)}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify(updates),
    }
  );
  return event;
}

export async function deleteEvent(eventId) {
  const headers = await getAuthHeaders();
  return requestServerJson(`/events/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
    headers,
  });
}
