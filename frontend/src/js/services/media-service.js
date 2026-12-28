import { apiFetch } from './api-client.js';

/**
 * Fetch public media catalog from GET /api/media.
 */
export async function getPublicMedia({ title = '', type = '' } = {}) {
  const params = new URLSearchParams();
  if (title.trim()) params.set('title', title.trim());
  if (type.trim()) params.set('type', type.trim());

  const query = params.toString();
  const res = await apiFetch(`/media${query ? `?${query}` : ''}`);
  return res?.data ?? [];
}

/**
 * Fetch media created by the authenticated creator (GET /api/creator-studio/media).
 */
export async function getCreatorMedia() {
  const res = await apiFetch('/creator-studio/media');
  return res?.data ?? [];
}

/**
 * Create a new media item via FormData (no manual Content-Type header).
 */
export async function createCreatorMedia(formData) {
  const res = await apiFetch('/creator-studio/media', {
    method: 'POST',
    body: formData,
  });
  return res?.data;
}

/**
 * Update a creator's media item via FormData using Laravel method spoofing (_method=PATCH).
 */
export async function updateCreatorMedia(id, formData) {
  formData.append('_method', 'PATCH');
  const res = await apiFetch(`/creator-studio/media/${id}`, {
    method: 'POST',
    body: formData,
  });
  return res?.data;
}

/**
 * Delete a creator's media item (DELETE /api/creator-studio/media/{id}).
 */
export async function deleteCreatorMedia(id) {
  return apiFetch(`/creator-studio/media/${id}`, {
    method: 'DELETE',
  });
}
