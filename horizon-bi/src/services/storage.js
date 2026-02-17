import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, MAX_RECENT_REPORTS } from '../constants/config';

// --- Secure token storage ---

export async function saveToken(token) {
  await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token);
}

export async function getToken() {
  return SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN);
}

export async function deleteToken() {
  await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
}

export async function saveTokenExpiry(expiryTimestamp) {
  await SecureStore.setItemAsync(
    STORAGE_KEYS.TOKEN_EXPIRY,
    String(expiryTimestamp)
  );
}

export async function getTokenExpiry() {
  const val = await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN_EXPIRY);
  return val ? Number(val) : null;
}

// --- Favorites (AsyncStorage) ---

export async function getFavorites() {
  const json = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
  return json ? JSON.parse(json) : [];
}

export async function saveFavorites(favorites) {
  await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
}

export async function toggleFavorite(reportId) {
  const favorites = await getFavorites();
  const index = favorites.indexOf(reportId);
  if (index >= 0) {
    favorites.splice(index, 1);
  } else {
    favorites.push(reportId);
  }
  await saveFavorites(favorites);
  return favorites;
}

export async function isFavorite(reportId) {
  const favorites = await getFavorites();
  return favorites.includes(reportId);
}

// --- Recently used (AsyncStorage) ---

export async function getRecentReports() {
  const json = await AsyncStorage.getItem(STORAGE_KEYS.RECENT);
  return json ? JSON.parse(json) : [];
}

export async function addRecentReport(report) {
  let recent = await getRecentReports();
  // Remove if already present
  recent = recent.filter((r) => r.id !== report.id);
  // Add to front
  recent.unshift({
    id: report.id,
    name: report.name,
    workspaceName: report.workspaceName,
    openedAt: Date.now(),
  });
  // Keep only last N
  recent = recent.slice(0, MAX_RECENT_REPORTS);
  await AsyncStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recent));
  return recent;
}

export async function clearRecentReports() {
  await AsyncStorage.removeItem(STORAGE_KEYS.RECENT);
}
