const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'veloop_access_token';
const REFRESH_STORAGE_KEY = 'veloop_refresh_token';

export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setAuthTokens({ accessToken, refreshToken }) {
  if (accessToken) sessionStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  if (refreshToken) sessionStorage.setItem(REFRESH_STORAGE_KEY, refreshToken);
}

export function clearAuthTokens() {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(REFRESH_STORAGE_KEY);
}

export async function apiRequest(path, options = {}) {
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || 'Unable to load giveaway information.');
    err.code = data.code || 'API_ERROR';
    err.status = response.status;
    throw err;
  }

  return data;
}
