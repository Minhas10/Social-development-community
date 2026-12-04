const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

export function getServerUrl() {
  return SERVER_URL.replace(/\/+$/, "");
}

export async function requestServerJson(path, options = {}) {
  const url = `${getServerUrl()}${path}`;
  let res;
  try {
    res = await fetch(url, {
      cache: "no-store",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      `Unable to reach the server at ${getServerUrl()}. Make sure the Express server is running.`
    );
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload?.error || payload?.message || `Request failed (${res.status}).`
    );
  }
  return payload;
}

export async function getRecentEventsFromServer(limit = 6) {
  const { events } = await requestServerJson(
    `/events?scope=recent&limit=${encodeURIComponent(limit)}`
  );
  return events ?? [];
}

export async function getUpcomingEventsFromServer() {
  const { events } = await requestServerJson("/events?scope=upcoming");
  return events ?? [];
}

export async function getPastEventsFromServer(limit = 0) {
  const query = limit > 0 ? `&limit=${encodeURIComponent(limit)}` : "";
  const { events } = await requestServerJson(`/events?scope=past${query}`);
  return events ?? [];
}

export async function getAllEventsFromServer() {
  const { events } = await requestServerJson("/events?scope=all");
  return events ?? [];
}

export async function getEventByIdFromServer(id) {
  if (!id) return null;
  const url = `${getServerUrl()}/events/${encodeURIComponent(id)}`;
  let res;
  try {
    res = await fetch(url, { cache: "no-store" });
  } catch {
    throw new Error(
      `Unable to reach the server at ${getServerUrl()}. Make sure the Express server is running.`
    );
  }
  if (res.status === 404) return null;
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload?.error || payload?.message || "Failed to load event."
    );
  }
  return payload?.event ?? null;
}
