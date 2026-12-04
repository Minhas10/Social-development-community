async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status}).`);
  }
  return payload;
}

export async function getRecentEvents() {
  const { events } = await requestJson("/api/events?scope=recent");
  return events ?? [];
}

export async function getAllEvents() {
  const { events } = await requestJson("/api/events?scope=all");
  return events ?? [];
}

export async function getUpcomingEvents() {
  const { events } = await requestJson("/api/events?scope=upcoming");
  return events ?? [];
}

export async function getPastEvents() {
  const { events } = await requestJson("/api/events?scope=past");
  return events ?? [];
}

export async function getEventById(id) {
  if (!id) return null;
  const res = await fetch(`/api/events/${encodeURIComponent(id)}`, {
    credentials: "include",
  });
  if (res.status === 404) return null;
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || "Failed to load event.");
  }
  return payload?.event ?? null;
}

export async function getEventsByOrganizer() {
  const { events } = await requestJson("/api/events?scope=mine");
  return events ?? [];
}

export async function isEventJoined(eventId) {
  if (!eventId) return false;
  const { joined } = await requestJson(
    `/api/events/${encodeURIComponent(eventId)}/join`
  );
  return Boolean(joined);
}

export async function getJoinedEvents() {
  const { events } = await requestJson("/api/events?scope=joined");
  return events ?? [];
}

export async function joinEvent(eventId) {
  if (!eventId) {
    throw new Error("Event ID is required to join an event.");
  }
  return requestJson(`/api/events/${encodeURIComponent(eventId)}/join`, {
    method: "POST",
  });
}

export async function createEvent(data) {
  const { event } = await requestJson("/api/events", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return event;
}

export async function updateEvent(eventId, updates) {
  const { event } = await requestJson(
    `/api/events/${encodeURIComponent(eventId)}`,
    {
      method: "PUT",
      body: JSON.stringify(updates),
    }
  );
  return event;
}

export async function deleteEvent(eventId) {
  return requestJson(`/api/events/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
  });
}
