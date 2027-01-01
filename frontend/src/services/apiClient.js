const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'veloop_access_token';
const REFRESH_STORAGE_KEY = 'veloop_refresh_token';

const FRIENDLY_ERROR_MAP = Object.freeze({
  ALREADY_PARTICIPATING:
    "You're already participating. You can participate again when a new giveaway event begins.",
  GIVEAWAY_ENDED:
    'This giveaway has ended. Check out the winners and get ready for the next giveaway.',
  GIVEAWAY_NOT_ACTIVE: 'This giveaway is not active right now.',
  SUSPICIOUS_ACTIVITY:
    "We couldn't verify this participation request. Please try again later or contact support if you believe this is an error.",
  RATE_LIMITED: 'Too many requests right now. Please wait a moment and try again.',
  LOGIN_REQUIRED: 'Please sign in to your VELOOP Rewards account to continue.',
  CLAIM_NOT_ALLOWED: 'You are not eligible to submit a claim for this prize.',
});

export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_STORAGE_KEY) || '';
}

export function setAuthTokens({ accessToken, refreshToken }) {
  if (accessToken) sessionStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  if (refreshToken) sessionStorage.setItem(REFRESH_STORAGE_KEY, refreshToken);
}

export function clearAuthTokens() {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(REFRESH_STORAGE_KEY);
}

async function tryRefreshTokens() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearAuthTokens();
      return false;
    }
    const data = await res.json();
    setAuthTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return true;
  } catch {
    return false;
  }
}

export async function apiRequest(path, options = {}, retryOnAuth = true) {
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

  if (response.status === 401 && retryOnAuth && !path.startsWith('/auth/')) {
    const refreshed = await tryRefreshTokens();
    if (refreshed) {
      return apiRequest(path, options, false);
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const friendly =
      FRIENDLY_ERROR_MAP[data.code] ||
      data.message ||
      'Unable to complete the request. Please try again.';
    const err = new Error(friendly);
    err.code = data.code || 'API_ERROR';
    err.status = response.status;
    throw err;
  }

  return data;
}
