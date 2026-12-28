import { API_BASE_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../config/env.js';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

/**
 * Centralized fetch wrapper for FlipPlay API.
 * - Attaches Authorization: Bearer <token> when available
 * - Preserves FormData boundary by omitting Content-Type for FormData bodies
 * - Clears session and redirects to login.html on 401 responses
 */
export async function apiFetch(endpoint, options = {}) {
  const {
    method = 'GET',
    body = null,
    headers = {},
    skipAuthRedirect = false,
  } = options;

  const isFormData = body instanceof FormData;
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (!isFormData && body !== null && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const token = getToken();
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: isFormData ? body : body !== null ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server FlipPlay API. Pastikan backend Laravel sedang berjalan.',
      0
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (response.status === 401 && !skipAuthRedirect) {
    clearSession();
    if (!window.location.pathname.endsWith('/login.html')) {
      window.location.href = './login.html?expired=1';
    }
    throw new ApiError(payload?.message || 'Sesi berakhir. Silakan login kembali.', 401);
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Permintaan gagal (status ${response.status}).`,
      response.status,
      payload?.errors || {}
    );
  }

  return payload;
}
