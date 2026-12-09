// SPDX-FileCopyrightText: 2026 Genome Research Ltd.
//
// SPDX-License-Identifier: MIT

import { APIRequestContext } from '@playwright/test';

export const getKeycloakToken = async (request: APIRequestContext) => {
  const response = await request.post('https://auth.tol.sanger.ac.uk/auth/realms/dev/protocol/openid-connect/token', {
    form: {
      grant_type: 'password',
      client_id: process.env.KEYCLOAK_CLIENT_ID || '',
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET || '',
      username: process.env.KEYCLOAK_USERNAME || '',
      password: process.env.KEYCLOAK_PASSWORD || ''
    },
  });

  if (!response.ok()) {
    throw new Error(
      `Keycloak token request failed (${response.status()}): ${await response.text()}. ` +
      'Check the KEYCLOAK_CLIENT_ID, KEYCLOAK_CLIENT_SECRET, KEYCLOAK_USERNAME and KEYCLOAK_PASSWORD environment variables.'
    );
  }

  const data = await response.json();
  if (!data.access_token) {
    throw new Error(`Keycloak response has no access_token: ${JSON.stringify(data)}`);
  }
  return data.access_token;
};