/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

/**
 * Reads a value from the current browser tab's session storage.
 * @param key - Storage key to look up.
 * @returns The stored value, or `null` if absent or storage is unavailable.
 */
export function readSessionItem(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Stores a value for this tab, ignoring storage failures.
 * @param key - Storage key to update.
 * @param value - Serialized value to retain.
 */
export function writeSessionItem(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Callers remain usable in memory if browser storage is unavailable or full.
  }
}
