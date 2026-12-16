/*
SPDX-FileCopyrightText: 2025 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

/** Error message shown when required fields are missing. */
export const MISSING_DATA_ERROR =
  "Please complete all required fields before submitting.";

/** Error message shown when an unsupported field type is encountered. */
export const UNSUPPORTED_FIELD_TYPE = "Unsupported field type:";

/** Help text shown for automatically generated fields. */
export const AUTOMATIC_FIELD_HELP_TEXT =
  "Generated automatically. Nothing to fill in.";

/** Placeholder text for read-only fields. */
export const READ_ONLY_FIELD_PLACEHOLDER = "";

/** Pre-defined form types. */
export const PRE_DEFINED_FORM_TYPES = {
  USER_PROFILE: "userProfile",
} as const;

/** Generic error to show if a user cannot remove an item. */
export const UNABLE_TO_CHECK =
  "Unable to check references. Removal is blocked.";

/** Label shown for a form option whose label fields are all empty. */
export const FORM_OPTION_EMPTY_LABEL = "Untitled";

/** The default number of subform fields at which the drawer presentation is used. */
export const DEFAULT_DRAWER_THRESHOLD_LIMIT = 5;

export const RECORD_IDENTITY_ERRORS = {
  INVALID_CONFIGURATION: "Record identity requires distinct, non-empty fields.",
  INVALID_KEY: "A form record key must be a non-empty string.",
  INVALID_ID: "A record ID must be a non-empty string or finite number.",
  INVALID_SUBFORM_DATA: "Expected normalised subform data.",
  INVALID_FORM_OPTIONS_TYPE: "Form options source must be an array.",
  INVALID_FORM_OPTIONS_ORIGIN: "Form options must come from records.",
  FORM_OPTION_EMPTY_STRING: "Form option values must be non-empty strings",
  DUPLICATE_FORM_OPTIONS_VALUE: (value: string) =>
    `Duplicate form option value: ${value}`,
  INVALID_LABEL_TYPE: "Form option labels must be text or numbers.",
};
