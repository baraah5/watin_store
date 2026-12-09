import { API_URL } from './config';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const assetUrl = (u) => (!u ? null : /^https?:/i.test(u) ? u : `${API_URL}${u}`);
export const getApiUrl = (path) => `${API_URL}/api${path}`;

// دالة لجلب التوكن
const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// دالة لجلب الصور المحمية (زي الإيصالات)
export async function fetchProtectedImage(path) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  
  if (!res.ok) throw new Error('Failed to load image');
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function apiGet(path, params, { signal, retries = 2 } = {}) {
  const clean = Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== '');
  const qs = new URLSearchParams(clean).toString();
  const url = `${API_URL}/api${path}${qs ? `?${qs}` : ''}`;

  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { 
        signal,
        headers: { ...getAuthHeaders() } 
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new ApiError(data.message || 'Request failed', res.status);
      return data;
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      if (e instanceof ApiError) throw e;
      if (attempt >= retries) throw new ApiError('NETWORK', 0);
      await sleep(400 * 2 ** attempt);
    }
  }
}

export async function apiPost(path, body, { signal } = {}) {
  const url = `${API_URL}/api${path}`;
  const isFormData = body instanceof FormData;
  
  const headers = { ...getAuthHeaders() };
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

export async function apiPatch(path, body, { signal } = {}) {
  const url = `${API_URL}/api${path}`;
  const isFormData = body instanceof FormData;
  
  const headers = { ...getAuthHeaders() };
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

export async function apiDelete(path, { signal } = {}) {
  const url = `${API_URL}/api${path}`;
  const res = await fetch(url, { 
    method: 'DELETE', 
    signal,
    headers: { ...getAuthHeaders() }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || 'Request failed', res.status);
  return data;
}