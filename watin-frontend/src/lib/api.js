import { API_URL } from './config';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Turn a stored relative path (/uploads/...) into a full URL
export const assetUrl = (u) => (!u ? null : /^https?:/i.test(u) ? u : `${API_URL}${u}`);

// GET with automatic retry + exponential backoff for network failures (NFR3.05)
export async function apiGet(path, params, { signal, retries = 2 } = {}) {
  const clean = Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== '');
  const qs = new URLSearchParams(clean).toString();
  const url = `${API_URL}/api${path}${qs ? `?${qs}` : ''}`;

  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new ApiError(data.message || 'Request failed', res.status);
      return data;
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      if (e instanceof ApiError) throw e; // server answered: don't retry
      if (attempt >= retries) throw new ApiError('NETWORK', 0);
      await sleep(400 * 2 ** attempt);
    }
  }
}

// POST request (supports FormData for file uploads)
export async function apiPost(path, body, { signal } = {}) {
  const url = `${API_URL}/api${path}`;
  const isFormData = body instanceof FormData;
  
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: isFormData ? body : JSON.stringify(body),
    signal,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || 'Request failed', res.status);
  return data;
}

// PATCH request (for updates)
export async function apiPatch(path, body, { signal } = {}) {
  const url = `${API_URL}/api${path}`;
  const isFormData = body instanceof FormData;
  
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(url, {
    method: 'PATCH',
    headers,
    body: isFormData ? body : JSON.stringify(body),
    signal,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || 'Request failed', res.status);
  return data;
}

// DELETE request
export async function apiDelete(path, { signal } = {}) {
  const url = `${API_URL}/api${path}`;
  const res = await fetch(url, { method: 'DELETE', signal });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || 'Request failed', res.status);
  return data;
}

// Built full URL for an API path (for images and files)
export const getApiUrl = (path) => `${API_URL}/api${path}`;