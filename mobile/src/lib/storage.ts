/**
 * Lower-level storage primitives for the app.
 *
 * The web build uses IndexedDB + localStorage; on Android we use AsyncStorage for both.
 * Everything is bundled locally (offline-first), so there is no network access required
 * for reading questions, studying, or keeping progress.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'

const PREFIX = 'iface:'

/** Keys used by the app. Keep them grouped so backups/migrations have one place to look. */
export const KEYS = {
  theme: `${PREFIX}theme`,
  dailyGoal: `${PREFIX}daily_goal`,
  streak: `${PREFIX}streak`,
  seeded: `${PREFIX}seeded_builtin_version`,
} as const

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key)
    if (raw == null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export async function writeJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`[storage] failed to write ${key}`, error)
  }
}

export async function readString(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key)
  } catch {
    return null
  }
}

export async function writeString(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value)
  } catch (error) {
    console.warn(`[storage] failed to write ${key}`, error)
  }
}

export async function remove(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key)
  } catch {}
}

/**
 * Bump this when the bundled question JSON changes so the app re-seeds local copies.
 * It mirrors `BUILTIN_QUESTIONS_VERSION` in the web app.
 */
export const BUILTIN_QUESTIONS_VERSION = '1'
