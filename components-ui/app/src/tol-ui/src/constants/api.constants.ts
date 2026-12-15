/*
SPDX-FileCopyrightText: 2025 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { env } from "../variables";

export const API_METHODS: Record<string, string> = {
  GET: "GET",
  POST: "POST",
  DELETE: "DELETE",
  PATCH: "PATCH",
  PUT: "PUT",
} as const;

export const API_OPERATIONS: Record<string, string> = {
  UPSERT: ":upsert",
  CURSOR: ":cursor",
  COUNT: ":count",
  ACTION: ":action",
  AGGREGATIONS: ":aggregations",
  AGGREGATIONS_LEGACY: ":aggregations_legacy",
  GROUP_STATS: ":group-stats",
  STATS: ":stats",
  TO_ONE: ":to-one",
  TO_MANY: ":to-many",
} as const;

export const HTTP_STATUS_CODES: Record<string, number> = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const API_PATHS: Record<string, string> = {
  API_DATA_PATH: env.API_DATA_PATH,
  API_PATH: env.API_PATH,
  DATASPACE: env.DATASPACE,
  AUTH: env.AUTH_API_DATA_PATH,
  PREFECT: env.PREFECT_API_PATH,
  PIPELINE: env.PIPELINE_API_PATH,
} as const;

export const WEB_APP = "web_app";
export const DATA_SOURCE_INSTANCE = "data_source_instance";
export const WEB_APP_DATA_SOURCE_INSTANCE = `${WEB_APP}_${DATA_SOURCE_INSTANCE}`;

/** Known web app IDs. */
export const WEB_APPS = {
  QUASAR: "quasar",
} as const;

export const ACTIONS = {
  ACTION: "action",
  RUN_ACTION: "run-action",
  ROLE_ACTION: "role_action",
} as const;

export const VALIDATIONS = {
  UPLOAD: "upload",
} as const;

export const VALIDATION_ENDPOINTS = {
  UPLOAD: "local/upload",
  RUN_PIPELINE: "run-pipeline",
  REVALIDATE: "run-pipeline/revalidate",
  SYNC_STATUS: "run-pipeline/sync-status",
  PIPELINE_STEPS: "local/pipeline_steps",
} as const;

export const S3_ENDPOINTS = {
  UPLOAD: "data-upload/upload",
  DOWNLOAD: "data-upload/download",
} as const;

export const USER = {
  ROLE: "role",
  USER: "user",
} as const;
