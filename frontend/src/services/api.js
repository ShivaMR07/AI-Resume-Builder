export const API_BASE = import.meta.env.VITE_API_BASE_URL
  || (window.location.hostname === 'localhost' && window.location.port === '5173'
    ? 'http://localhost:5000/api/v1'
    : '/api/v1');

export async function apiRequest(path, options = {}, token = '') {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let data = {};
  try {
    data = await response.json();
  } catch {
    if (response.ok) throw new Error('The server returned an invalid response.');
  }

  if (!response.ok) {
    const error = new Error(data?.error?.message || `Request failed (${response.status}).`);
    error.status = response.status;
    error.code = data?.error?.code;
    throw error;
  }

  return data;
}
