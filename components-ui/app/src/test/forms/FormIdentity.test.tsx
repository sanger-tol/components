/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  canRemoveReferencedItem,
  createInitialDataSnapshot,
  ensureRecordIdentity,
  initialisedRecordIdentities,
  isEmptyFormItem,
  resolveFormOptions,
} from "../../tol-ui/src/forms/utils/data";
import type { IFormConfig } from "../../tol-ui/src/interfaces/forms/Forms";

const { notify } = vi.hoisted(() => ({ notify: vi.fn() }));

vi.mock("../../tol-ui/src", async () => ({
  ...(await import("../../tol-ui/src/constants/form.constants")),
  MESSAGE_TYPE: { ERROR: "error" },
  PopUpMessage: notify,
}));

const identity = { idField: "database_id", keyField: "form_key" };
const references = [
  { path: ["links"], valueField: "item_keys", message: "Item is in use." },
];

beforeEach(() => {
  notify.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("generic form item identities", () => {
  test("assigns stable keys and preserves a new key after receiving an ID", () => {
    vi.stubGlobal("crypto", { randomUUID: () => "test-uuid" });

    const source = { database_id: 0, name: "Existing" };
    const existing = ensureRecordIdentity(source, identity);
    const added = ensureRecordIdentity({ name: "New" }, identity);

    expect(existing).toEqual({ ...source, form_key: "record:0" });
    expect(source).not.toHaveProperty("form_key");
    expect(added.form_key).toBe("new:test-uuid");
    expect(ensureRecordIdentity({ ...added, database_id: 8 }, identity).form_key)
      .toBe("new:test-uuid");
  });

  test("normalises nested items while retaining unconfigured identity fields", () => {
    const config: IFormConfig = {
      fields: [{
        name: "items",
        type: "subform",
        multiple: true,
        identity,
        fields: [{ name: "name", type: "text" }],
      }],
    };
    const source = { items: [{ database_id: 7, name: "Example" }] };

    const data = initialisedRecordIdentities(
      config,
      createInitialDataSnapshot(config, source),
    );

    expect(data.items).toEqual([
      { database_id: 7, name: "Example", form_key: "record:7" },
    ]);
    expect(source.items[0]).not.toHaveProperty("form_key");
  });

  test("ignores identity metadata when deciding if an item is empty", () => {
    const fields: IFormConfig["fields"] = [
      { name: "name", type: "text" },
      {
        name: "details",
        type: "subform",
        fields: [{ name: "description", type: "text" }],
      },
    ];
    const item = {
      database_id: 7,
      form_key: "record:7",
      name: "",
      details: { form_key: "new:child", description: "" },
    };

    expect(isEmptyFormItem(fields, item)).toBe(true);
    expect(isEmptyFormItem(fields, {
      ...item,
      details: { ...item.details, description: "Filled" },
    })).toBe(false);
  });
});

describe("generic form item relationships", () => {
  test("updates option labels without changing their values", () => {
    const optionsFrom = {
      path: ["items"],
      valueField: "form_key",
      labelFields: ["code", "name"],
    };
    const item = { form_key: "record:7", code: "A", name: "First" };

    expect(resolveFormOptions({ items: [item] }, optionsFrom)).toEqual([
      { value: "record:7", label: "A - First" },
    ]);
    expect(resolveFormOptions({
      items: [{ ...item, code: "B", name: "Changed" }],
    }, optionsFrom)).toEqual([{ value: "record:7", label: "B - Changed" }]);
  });

  test("rejects duplicate option keys", () => {
    expect(() => resolveFormOptions(
      { items: [{ form_key: "record:7" }, { form_key: "record:7" }] },
      { path: ["items"], valueField: "form_key", labelFields: [] },
    )).toThrow(/Duplicate/);
  });

  test("blocks deletion of referenced items and permits unreferenced items", () => {
    const data = { links: [{ item_keys: ["record:7", "new:abc"] }] };

    expect(canRemoveReferencedItem(
      data, { form_key: "record:7" }, identity, references,
    )).toBe(false);
    expect(notify).toHaveBeenCalledWith({
      type: "error",
      message: "Item is in use.",
    });
    expect(canRemoveReferencedItem(
      data, { form_key: "record:8" }, identity, references,
    )).toBe(true);
    expect(notify).toHaveBeenCalledTimes(1);
  });

  test("blocks removal when the reference source is invalid", () => {
    expect(canRemoveReferencedItem(
      { links: [{ item_keys: null }] },
      { form_key: "record:7" },
      identity,
      references,
    )).toBe(false);
    expect(notify).toHaveBeenCalledWith({
      type: "error",
      message: expect.stringContaining("Removal is blocked"),
    });
  });
});
