import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../config/env.js';
import { apiFetch, clearSession, getToken } from './api-client.js';

export function saveSession(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function isCreator(user = getStoredUser()) {
  return user?.role === 'creator';
}

export async function registerUser(payload) {
  const res = await apiFetch('/auth/register', {
    method: 'POST',
    body: payload,
    skipAuthRedirect: true,
  });
  saveSession(res.access_token, res.user);
  return res;
}

export async function loginUser(credentials) {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: credentials,
    skipAuthRedirect: true,
  });
  saveSession(res.access_token, res.user);
  return res;
}

export async function fetchMe() {
  const res = await apiFetch('/auth/me');
  if (res?.data) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data));
    return res.data;
  }
  return null;
}

/**
 * Calls POST /api/auth/logout to invalidate the JWT on the server,
 * then clears localStorage and redirects to login.html.
 */
export async function logoutUser() {
  try {
    if (getToken()) {
      await apiFetch('/auth/logout', {
        method: 'POST',
        skipAuthRedirect: true,
      });
    }
  } catch {
    // Even if token was already expired on server, ensure local session is cleared.
  } finally {
    clearSession();
    window.location.href = './login.html';
  }
}
