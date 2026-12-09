/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type { PFormNumberField } from "../..";

/**
 * Converts a stored or typed value into a form number.
 *
 * @param value - A number, a numeric string (e.g. a decimal column serialised as text), or anything else.
 * @returns The finite number, or `null` when the value is empty or not numeric.
 */
export function toFormNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Converts a stored form number value into a string suitable for display in an input field.
 *
 * @param value - The stored form number value.
 * @returns The string to display in the input field.
 */
export function toDraft(value: PFormNumberField["value"]): string {
  return toFormNumber(value) === null ? "" : String(value);
}
