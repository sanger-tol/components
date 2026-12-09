// SPDX-FileCopyrightText: 2026 Genome Research Ltd.
//
// SPDX-License-Identifier: MIT

import { request } from '@playwright/test';
import { getKeycloakToken } from './tests/helpers/token';

/**
 * Fails the whole run immediately, with a clear message, if the Keycloak
 * test account is misconfigured (e.g. missing KEYCLOAK_* environment
 * variables or pending required actions on the account), instead of
 * failing every test in its beforeEach hook.
 */
export default async function globalSetup() {
  const context = await request.newContext();
  try {
    await getKeycloakToken(context);
  } finally {
    await context.dispose();
  }
}
