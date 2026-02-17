import { API_BASE_URL } from '../constants/config';
import { saveToken, getToken, deleteToken, saveTokenExpiry, getTokenExpiry } from './storage';

// Read credentials from env — injected via babel-plugin or app.config
const API_KEY = process.env.EXPO_PUBLIC_API_KEY || '';
const PORTAL_ID = process.env.EXPO_PUBLIC_PORTAL_ID
  ? Number(process.env.EXPO_PUBLIC_PORTAL_ID)
  : 0;

/**
 * Authenticate with the Webdashboard API and store the token.
 */
export async function authenticate() {
  const response = await fetch(`${API_BASE_URL}/api/Authentication/Token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiKey: API_KEY,
      portalId: PORTAL_ID,
    }),
  });

  if (!response.ok) {
    throw new Error(`Authentication failed: ${response.status}`);
  }

  const data = await response.json();
  const token = data.token || data.Token || data;

  if (typeof token === 'string') {
    await saveToken(token);
    // Store expiry — assume 1 hour if not provided
    const expiresIn = data.expiresIn || data.ExpiresIn || 3600;
    const expiryTimestamp = Date.now() + expiresIn * 1000;
    await saveTokenExpiry(expiryTimestamp);
    return token;
  }

  throw new Error('Unexpected authentication response format');
}

/**
 * Check if current token is still valid (not expired).
 */
export async function isTokenValid() {
  const token = await getToken();
  if (!token) return false;

  const expiry = await getTokenExpiry();
  if (!expiry) return false;

  // Consider expired if less than 60 seconds remaining
  return Date.now() < expiry - 60000;
}

/**
 * Ensure we have a valid token, refreshing if needed.
 */
export async function ensureAuthenticated() {
  if (await isTokenValid()) {
    return getToken();
  }
  return authenticate();
}

/**
 * Logout — clear stored token.
 */
export async function logout() {
  await deleteToken();
}
