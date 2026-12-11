import { getLanguage } from "./language.js";

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
const AUTH_STORAGE_KEY = "armtravel-auth";

export async function apiRequest(path, { body, headers = {}, ...options } = {}) {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  requestHeaders.set("Accept-Language", getLanguage());

  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const auth = getAuthSession();
  if (auth?.token) {
    requestHeaders.set("Authorization", `Bearer ${auth.token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const responseBody = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      responseBody?.message
      || responseBody?.error
      || `Backend request failed (${response.status})`
    );
  }

  return responseBody;
}

export function getAuthSession() {
  try {
    const stored = sessionStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(session) {
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("armtravel-auth-change"));
}

export function clearAuthSession() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new Event("armtravel-auth-change"));
}
