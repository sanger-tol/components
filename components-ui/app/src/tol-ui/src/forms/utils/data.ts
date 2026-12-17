/*
SPDX-FileCopyrightText: 2025 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import type React from "react";
import {
  FORM_OPTION_EMPTY_LABEL,
  MESSAGE_TYPE,
  PopUpMessage,
  RECORD_IDENTITY_ERRORS,
  UNABLE_TO_CHECK,
} from "../..";
import { toFormNumber } from "./number";
import type {
  IFieldMapping,
  IFormConfig,
  IFormItemIdentity,
  ISubformField,
  TFormField,
  TFormFieldPath,
  TFormValuePath,
  IFormOptionsFrom,
  IMultiSelectData,
  IFormItemReference,
} from "../..";

/**
 * Checks whether a field value counts as empty. `null`, `undefined`, `""` and
 * empty arrays are empty, and plain objects are empty when all their values are.
 * `false` and `0` count as filled in.
 *
 * @param value - The field value to check.
 * @returns Whether the value is empty.
 */
export function isEmptyFieldValue(value: unknown): boolean {
  if (value === undefined || value === null || value === "") {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    return Object.values(value).every(isEmptyFieldValue);
  }
  return false;
}

/** 
 * Checks configured item fields without counting retained identity metadata.
 *
 * @param fields - The form fields to check.
 * @param item - The form item to check.
 * @returns `true` if all configured fields are empty.
 */
export function isEmptyFormItem(fields: TFormField[], item: unknown): boolean {
  if (!isRecord(item)) return isEmptyFieldValue(item);

  return fields.every((field) => {
    const value = item[field.name];

    if (field.type === "subform" && !field.multiple) {
      return isEmptyFormItem(field.fields, value);
    }

    return isEmptyFieldValue(value);
  });
}

/**
 * Checks whether a value is a non-array object.
 *
 * @param value - The value to check.
 * @returns `true` if the value is a non-null, non-array object.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Reads a value from nested form data.
 *
 * @param value - The form data, or part of it, to read from.
 * @param path - Object keys and array indexes leading to the value.
 * @returns The value at `path`, or `undefined` if the path does not exist.
 */
export function getValueAtPath(value: unknown, path: TFormValuePath): unknown {
  return path.reduce<unknown>((current, segment) => {
    if (Array.isArray(current)) {
      return typeof segment === "number" ? current[segment] : undefined;
    }

    return isRecord(current) ? current[String(segment)] : undefined;
  }, value);
}

/**
 * Recursively copies `current` along `path`, replacing the value at the end.
 * Missing objects are created along the way; array segments must be indexes.
 *
 * @param current - The value at the current depth of the path.
 * @param path - The remaining object keys and array indexes.
 * @param value - The value to set at the end of the path.
 * @returns A copy of `current` containing the updated value.
 */
function updateValueAtPath(
  current: unknown,
  path: TFormValuePath,
  value: unknown,
): unknown {
  if (path.length === 0) {
    return value;
  }

  const [segment, ...remainingPath] = path;

  if (Array.isArray(current)) {
    if (
      typeof segment !== "number" ||
      !Number.isInteger(segment) ||
      segment < 0
    ) {
      throw new TypeError("Array paths must use non-negative integer indexes.");
    }

    const updated = [...current];
    updated[segment] = updateValueAtPath(
      current[segment],
      remainingPath,
      value,
    );
    return updated;
  }

  const source = isRecord(current) ? current : {};
  const key = String(segment);

  return {
    ...source,
    [key]: updateValueAtPath(source[key], remainingPath, value),
  };
}

/**
 * Sets a value in nested form data without mutating the original.
 *
 * @param data - The top-level form data.
 * @param path - The field name, followed by any nested keys and array indexes.
 * @param value - The value to set.
 * @returns A copy of `data` containing the updated value.
 */
export function setValueAtPath(
  data: Record<string, unknown>,
  path: TFormFieldPath,
  value: unknown,
): Record<string, unknown> {
  const [fieldName, ...remainingPath] = path;
  const nextFieldValue = updateValueAtPath(
    data[fieldName],
    remainingPath,
    value,
  );

  return {
    ...data,
    [fieldName]: nextFieldValue,
  };
}

/**
 * Sets the initial data in a form to `data`
 *
 * @param formConfig - The form config object used to define the form
 * @param setFormData - The state setter for a form data state
 * @param data - The data to be set as the initial data
 */
export function setInitialData<T>(
  formConfig: IFormConfig,
  setFormData: React.Dispatch<React.SetStateAction<T>>,
  data?: T,
) {
  setFormData(createInitialDataSnapshot<T>(formConfig, data) as T);
}

/**
 * Builds the initial form state object from a form configuration and optional source data.
 * If source `data` contains a value for a field name, that value is used instead
 * of the fallback default. Subform fields are initialized recursively, keeping
 * multiple subforms as arrays of objects.
 *
 * @param formConfig - Form configuration containing the fields to initialize.
 * @param data - Optional source object used to pre-fill field values.
 * @returns A name-keyed object containing normalized initial field values.
 */
export function createInitialDataSnapshot<T>(
  formConfig: IFormConfig,
  data?: T,
): Record<string, any> {
  const initialData: Record<string, any> = isRecord(data) ? { ...data } : {};
  formConfig.fields.forEach((field: TFormField) => {
    const existing = data?.[field.name];

    if (field.type === "toggle") {
      initialData[field.name] =
        typeof existing === "boolean"
          ? existing
          : (field.defaultChecked ?? false);
    } else if (field.type === "checkbox") {
      // CheckboxGroup always requires an array value, so non-array DB values
      // (e.g. a boolean flag) must not be passed through as-is.
      initialData[field.name] = Array.isArray(existing)
        ? existing
        : existing === undefined && field.defaultChecked
          ? field.defaultChecked
          : [];
    } else if (
      (field.type === "number" || field.type === "integer") &&
      !field.multiple
    ) {
      initialData[field.name] = toFormNumber(existing);
    } else if (field.type === "multipleselect" || field.type === "tag") {
      initialData[field.name] = Array.isArray(existing) ? existing : [];
    } else if (field.type === "subform") {
      const createSubformData = (value: unknown) => {
        const sourceData = isRecord(value) ? value : undefined;

        return createInitialDataSnapshot({ fields: field.fields }, sourceData);
      };

      if (field.multiple) {
        initialData[field.name] = Array.isArray(existing)
          ? existing.map(createSubformData)
          : [];
      } else {
        initialData[field.name] = createSubformData(existing);
      }
    } else if (field.multiple) {
      initialData[field.name] = existing || {};
    } else {
      initialData[field.name] = existing || "";
    }
  });
  return initialData;
}

/**
 * Applies a list of field mappings to `data`, pre-filling target fields from a
 * source field when the optional condition passes and the target is currently empty.
 * Only populates a target field when it has no existing value, so returning users
 * with data already saved are never overwritten.
 *
 * @param data - The current form data object.
 * @param mappings - Array of `IFieldMapping` rules to apply.
 * @returns `mappedData` — a shallow copy of `data` with any matched targets filled in,
 *   and `readOnlyFields` — the names of fields that were populated by a mapping
 *   (and should therefore be locked read-only in the form config).
 */
export function applyFieldMappings<T extends Record<string, any>>(
  data: T,
  mappings: IFieldMapping[],
): { mappedData: T; readOnlyFields: string[] } {
  const mappedData = { ...data };
  const readOnlyFields: string[] = [];

  for (const {
    sourceField,
    targetField,
    condition,
    transform,
    readOnlyWhenMapped = true,
  } of mappings) {
    const sourceValue = data[sourceField];
    if (!sourceValue) continue;
    if (condition && !condition(sourceValue)) continue;
    if (data[targetField]) continue;

    mappedData[targetField as keyof T] = (
      transform ? transform(sourceValue) : sourceValue
    ) as T[keyof T];
    if (readOnlyWhenMapped) readOnlyFields.push(targetField);
  }

  return { mappedData, readOnlyFields };
}

/**
 * Returns a new form config with `readOnly: true` applied to any field whose
 * `name` appears in `fields`. Fields not in the list are left unchanged.
 *
 * @param config - The source `IFormConfig` to patch.
 * @param fields - Field names that should be marked read-only.
 */
export function applyReadOnlyFields(
  config: IFormConfig,
  fields: string[],
): IFormConfig {
  if (fields.length === 0) return config;
  return {
    ...config,
    fields: config.fields.map((field: any) =>
      fields.includes(field.name) ? { ...field, readOnly: true } : field,
    ),
  };
}

/**
 * Appends a new empty keyed input under a multi-input field and updates form state.
 *
 * When `setModifiedFields` is provided, the same nested field update is mirrored
 * into the modified-fields state.
 *
 * @param fieldName - Name of the top-level form field holding dynamic nested inputs.
 * @param formData - Current form data object.
 * @param setFormData - State setter for form data.
 * @param setModifiedFields - Optional state setter for tracking modified fields.
 */
export function createNewInput<T>(
  fieldName: string,
  formData: T,
  setFormData: React.Dispatch<React.SetStateAction<T>>,
  setModifiedFields?: React.Dispatch<React.SetStateAction<T>>,
) {
  const newInput = `${fieldName}${Math.floor(Math.random() * 900) + 100}`;
  const updatedFormData = {
    ...formData,
    [fieldName]: {
      ...formData[fieldName],
      [newInput]: "",
    },
  };
  setFormData(updatedFormData);
  setModifiedFields?.((prev) => ({
    ...prev,
    [fieldName]: updatedFormData[fieldName],
  }));
}

/**
 * Counts the leaf fields of a subform, including those of nested subforms.
 *
 * @param fields - The subform's fields.
 * @returns The number of editable leaf fields.
 */
export function countSubformFields(fields: TFormField[]): number {
  return fields.reduce(
    (count, field) =>
      count + (field.type === "subform" ? countSubformFields(field.fields) : 1),
    0,
  );
}

/**
 * Adds a stable UI key without mutating the source record.
 *
 * @param data - The record to identify.
 * @param identity - The database ID and UI key field configuration.
 * @returns The existing record, or a copy containing its generated key.
 * @throws TypeError if the configuration or identity values are invalid.
 */
export function ensureRecordIdentity(
  data: Record<string, unknown>,
  identity?: IFormItemIdentity,
): Record<string, unknown> {
  if (!identity) return data;

  const { idField, keyField } = identity;

  if (!idField || !keyField || idField === keyField) {
    throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_CONFIGURATION);
  }

  const existingKey = data[keyField];

  if (existingKey !== undefined && existingKey !== null && existingKey !== "") {
    if (typeof existingKey !== "string" || existingKey.trim() === "") {
      throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_KEY);
    }

    return data;
  }

  const recordId = data[idField];
  const hasRecordId =
    recordId !== undefined && recordId !== null && recordId !== "";

  if (
    hasRecordId &&
    !(typeof recordId === "string" && recordId.trim() !== "") &&
    !(typeof recordId === "number" && Number.isFinite(recordId))
  ) {
    throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_ID);
  }

  return {
    ...data,
    [keyField]: hasRecordId
      ? `record:${recordId}`
      : `new:${crypto.randomUUID()}`,
  };
}

/**
 * Assigns record identities throughout normalised form data.
 *
 * @param formConfig - Configuration describing the form's subforms.
 * @param data - Form data produced by createInitialDataSnapshot.
 * @returns A copy containing identities for configured records.
 * @throws TypeError if the subform data is not normalised correctly.
 */
export function initialisedRecordIdentities(
  formConfig: IFormConfig,
  data: Record<string, unknown>,
): Record<string, unknown> {
  const result = { ...data };

  for (const field of formConfig.fields) {
    if (field.type !== "subform") continue;

    const initialisedItem = (value: unknown): Record<string, unknown> => {
      if (!isRecord(value)) {
        throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_SUBFORM_DATA);
      }

      const item = initialisedRecordIdentities({ fields: field.fields }, value);

      return ensureRecordIdentity(item, field.identity);
    };

    const value = data[field.name];

    if (field.multiple) {
      if (!Array.isArray(value)) {
        throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_SUBFORM_DATA);
      }
      result[field.name] = value.map(initialisedItem);
    } else {
      result[field.name] = initialisedItem(value);
    }
  }
  return result;
}

/** 
 * Creates a subform item with identities for it and its nested items.
 *
 * @param field - The subform field configuration.
 * @returns A new subform item with assigned identities.
 */
export function createInitialSubformItem(
  field: ISubformField,
): Record<string, unknown> {
  const config = { fields: field.fields };
  const data = initialisedRecordIdentities(
    config,
    createInitialDataSnapshot(config),
  );
  return ensureRecordIdentity(data, field.identity);
}

/**
 * Builds selection options from records in the active form data.
 *
 * @param data - The active form data containing records.
 * @param optionsFrom - Configuration specifying how to extract options from the data.
 * @returns An array of selection options derived from the records.
 * @throws TypeError if the records are not in the expected format or contain invalid values.
 */
export function resolveFormOptions(
  data: Record<string, unknown>,
  optionsFrom: IFormOptionsFrom,
): IMultiSelectData[] {
  const {
    path,
    valueField,
    labelFields,
    emptyLabel = FORM_OPTION_EMPTY_LABEL,
  } = optionsFrom;
  const records = getValueAtPath(data, path);

  if (records === undefined) return [];

  if (!Array.isArray(records)) {
    throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_FORM_OPTIONS_TYPE);
  }

  const values = new Set<string>();

  return records.map((record) => {
    if (!isRecord(record)) {
      throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_FORM_OPTIONS_ORIGIN);
    }

    const value = record[valueField];

    if (typeof value !== "string" || value.trim() === "") {
      throw new TypeError(RECORD_IDENTITY_ERRORS.FORM_OPTION_EMPTY_STRING);
    }

    if (values.has(value)) {
      throw new TypeError(
        RECORD_IDENTITY_ERRORS.DUPLICATE_FORM_OPTIONS_VALUE(value),
      );
    }

    values.add(value);

    const label = labelFields
      .map((field) => {
        const part = record[field];

        if (part === undefined || part === null) return "";

        if (
          typeof part !== "string" &&
          !(typeof part === "number" && Number.isFinite(part))
        ) {
          throw new TypeError(RECORD_IDENTITY_ERRORS.INVALID_LABEL_TYPE);
        }

        return String(part).trim();
      })
      .filter((part) => part !== "")
      .join(" - ");

    return {
      value,
      label: label || emptyLabel,
    };
  });
}

/**
 * Determines whether an item can be
 * safely removed based on its references in the form data.
 *
 * @param data - The active form data containing records.
 * @param item - The item being checked for references.
 * @param identity - The identity configuration for the item.
 * @param references - The list of references that may block removal.
 * @returns `true` if the item can be safely removed, `false` otherwise.
 */
export function canRemoveReferencedItem(
  data: Record<string, unknown>,
  item: unknown,
  identity: IFormItemIdentity | undefined,
  references: IFormItemReference[],
): boolean {
  if (references.length === 0) return true;

  const blockRemoval = (message: string): false => {
    PopUpMessage({ type: MESSAGE_TYPE.ERROR, message });
    return false;
  };

  if (!identity || !isRecord(item)) return blockRemoval(UNABLE_TO_CHECK);

  const key = item[identity.keyField];

  if (typeof key !== "string" || key.trim() === "") {
    return blockRemoval(UNABLE_TO_CHECK);
  }

  for (const { path, valueField, message } of references) {
    const records = getValueAtPath(data, path);

    if (!Array.isArray(records)) return blockRemoval(UNABLE_TO_CHECK);

    for (const record of records) {
      if (!isRecord(record)) return blockRemoval(UNABLE_TO_CHECK);

      const values = record[valueField];

      if (!Array.isArray(values)) return blockRemoval(UNABLE_TO_CHECK);
      if (values.includes(key)) return blockRemoval(message);
    }
  }

  return true;
}
