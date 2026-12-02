/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

/** Parameter metadata for a runtime custom-field function. */
export interface IRuntimeFieldFunctionParam {
  /** Python type used to choose the custom-field parameter control and validation. */
  pythonType: string;
  /** Value used to prefill the parameter when creating a custom field. */
  defaultValue?: any;
}

/** Runtime function definition available for building a user-defined custom field. */
export interface IRuntimeFieldFunction {
  /** Backend identifier for the runtime function. */
  id: number;
  /** Function name stored in the custom field's runtime definition. */
  name: string;
  /** Parameters used to generate and prefill the custom-field form. */
  params: Record<string, IRuntimeFieldFunctionParam>;
  /** Optional human-readable summary of the runtime function. */
  description?: string;
}
