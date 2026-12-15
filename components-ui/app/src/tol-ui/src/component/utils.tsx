/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import {
  DataPoints,
  deepCopy,
  getRelationshipNameByField,
  ORIGIN_OPERATOR,
  PARAM_ATTRIBUTE,
  PARAM_ATTRIBUTE_OBJECT_KEY,
  PARAM_TAG_END,
  PARAM_TAG_START,
  SPREAD_OPERATOR,
} from "..";
import type { IFieldMeta, IFilter, IRecordRange, TField, TCellRenderer, TCustomDataPointRenderers, TDataObjectListOrNull, TDataRecord, TsDataSource, TDataRecordList } from "..";

/** Resolves the default data point renderer for an attribute's Python type. */
export function addDefaultDataPointRenderer(type?: string): TCellRenderer {
  switch (type) {
    case "datetime":
      return { type: "datetime" };
    case "bool":
      return { type: "boolean" };
  }
}

/**
 * Ensures component field metadata has the maps and active-field order required by list rendering.
 *
 * @param fieldMeta Field metadata from component props or persisted configuration.
 * @returns Complete field metadata, defaulting missing maps and active fields to empty values.
 */
export function normaliseFieldMeta(fieldMeta?: Partial<IFieldMeta>): IFieldMeta {
  return {
    ...fieldMeta,
    data: fieldMeta?.data ?? {},
    dataWithDefaults: fieldMeta?.dataWithDefaults ?? {},
    order: {
      ...fieldMeta?.order,
      active: Array.isArray(fieldMeta?.order?.active) ? fieldMeta.order.active : [],
    },
  };
}

/**
 * Removes derived field metadata before saving component configuration.
 *
 * @param fieldMeta - The field metadata to persist.
 * @returns A copy of the field metadata without `dataWithDefaults`.
 */
export function optimiseFieldMetaForSave(fieldMeta?: IFieldMeta): IFieldMeta {
  const fm = deepCopy(normaliseFieldMeta(fieldMeta));
  delete fm.dataWithDefaults;
  return fm;
}

/**
 * Merges a field's defaults with its explicit configuration, preferring explicit settings.
 *
 * @param fields - The field metadata to look up the attribute in.
 * @param attribute - The identifier of the field to look up.
 * @returns The merged metadata, or `undefined` if the field is absent from both maps.
 */
export function getField(fields: IFieldMeta, attribute: string): TField | undefined {
  const defaults = fields.dataWithDefaults?.[attribute];
  const configured = fields.data?.[attribute];
  if (!defaults && !configured) return undefined;
  return { ...defaults, ...configured };
}

/**
 * Adds fields referenced by a renderer template string to the API request set.
 * Resolves relative attributes against the renderer field's relationship, unless
 * the template explicitly references the parent object.
 *
 * @param requestedFields - Set of API fields to add dependencies to.
 * @param value - Renderer property value to inspect for template parameters.
 * @param fieldName - Field that owns the renderer, used to resolve relationship paths.
 */
function addFieldsFromStringParam(
  requestedFields: Set<string>,
  value: unknown,
  fieldName: string,
): void {
  if (typeof value !== "string" || !value.includes(PARAM_TAG_START)) return;

  const matches: string[] = value.match(PARAM_ATTRIBUTE) || [];
  const refersToParentObject = value.includes(ORIGIN_OPERATOR);

  for (const match of matches) {
    const relativeAttribute = match
      .replace(PARAM_TAG_START, "")
      .replace(PARAM_TAG_END, "")
      .replace(SPREAD_OPERATOR, "")
      .replace(PARAM_ATTRIBUTE_OBJECT_KEY, "")
      .replace(ORIGIN_OPERATOR, "")
      .trim();

    if (refersToParentObject) {
      requestedFields.add(relativeAttribute);
    } else {
      const relationship = getRelationshipNameByField(fieldName);
      const field = relationship ? `${relationship}.${relativeAttribute}` : relativeAttribute;
      if (field) requestedFields.add(field);
    }
  }
}

/**
 * Adds fields referenced by an `and_` condition object to the API request set.
 *
 * @param requestedFields - Set of API fields to add dependencies to.
 * @param value - Renderer property value to inspect for condition fields.
 */
function addFieldsFromConditionParam(requestedFields: Set<string>, value: unknown): void {
  if (
    typeof value !== "object" ||
    value === null ||
    !("and_" in (value as IFilter))
  ) return;

  const filter = value as IFilter;
  Object.keys(filter.and_ || {}).forEach((fieldSystemName) => {
    requestedFields.add(fieldSystemName);
  });
}

/**
 * Adds fields referenced by active cell-renderer templates and conditions to the API request fields.
 *
 * @param fieldMeta - The field metadata describing active fields and their renderers.
 * @returns Unique API field paths required to render the configured fields.
 */
export function amalgamateRequestedFields(fieldMeta: IFieldMeta): string[] {
  const requestedFields = new Set<string>(fieldMeta?.order?.active || []);
  const dataWithDefaults = fieldMeta?.dataWithDefaults || {};

  for (const [fieldName, meta] of Object.entries<any>(dataWithDefaults)) {
    if (meta?.custom === true) {
      requestedFields.delete(fieldName);
      continue;
    }

    const props = meta?.cellRenderer?.props || {};
    for (const value of Object.values(props)) {
      addFieldsFromStringParam(requestedFields, value, fieldName);
      addFieldsFromConditionParam(requestedFields, value);
    }
  }

  return Array.from(requestedFields);
}

/**
 * Converts a list of data objects into `TDataRecord`s (one per row), rendering
 * each active field via `DataPoints` using its merged metadata.
 *
 * @param dataObjects - The data objects to convert, e.g. from `dataSource.getListPage`.
 * @param dataSource - The data source the objects belong to.
 * @param fieldMeta - Field metadata describing which fields to render and how.
 * @param customDataPointRenderers - Custom cell renderers to use in addition to the pre-defined ones.
 * @returns One `TDataRecord` per data object, keyed by attribute.
 */
export function buildDataRecords(
  dataObjects: TDataObjectListOrNull,
  dataSource: TsDataSource,
  fieldMeta: IFieldMeta,
  customDataPointRenderers?: TCustomDataPointRenderers,
): TDataRecordList {
  if (!dataObjects) return [];

  return dataObjects.map((dataObject) => {
    const record: TDataRecord = {};
    for (const field of fieldMeta?.order?.active ?? []) {
      record[field] = (
        <DataPoints
          field={field}
          dataObject={dataObject}
          dataSource={dataSource}
          meta={getField(fieldMeta, field) ?? {}}
          customCellRenderers={customDataPointRenderers}
        />
      );
    }
    return record;
  });
}

/**
 * Joins class names, ignoring any falsy values.
 *
 * @param classNames - Class names to join.
 * @returns The joined class names, separated by spaces.
 */
export function joinClassNames(...classNames: (string | undefined | null | false)[]): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * Calculates the first and last record numbers shown on the current page.
 *
 * @param totalSize - The total number of records.
 * @param page - The current page, starting at 1.
 * @param pageSize - The number of records displayed per page.
 * @returns The inclusive range of displayed records, or 0 to 0 when there are no records.
 */
export function getRecordRange(
  totalSize: number,
  page = 1,
  pageSize?: number,
): IRecordRange {
  if (totalSize === 0) return { start: 0, end: 0 };

  const start = pageSize === undefined ? 1 : (page - 1) * pageSize + 1;
  const end = pageSize === undefined ? totalSize : Math.min(page * pageSize, totalSize);
  return { start, end };
}

/**
 * Formats a total size with localized number separators.
 *
 * @param totalSize - The total number of records.
 * @returns The formatted record count.
 */
export function formatTotalSize(totalSize: number): string {
  return totalSize.toLocaleString();
}

/**
 * Formats a record range using localized numbers and a compact separator.
 *
 * @param start - The first record number in the range.
 * @param end - The last record number in the range.
 * @returns The formatted range, e.g. "1–10".
 */
export function formatRecordRange(start: number, end: number): string {
  return `${start.toLocaleString()}–${end.toLocaleString()}`;
}
