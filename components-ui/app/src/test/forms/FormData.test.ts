/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { describe, expect, test, vi } from "vitest";
import {
  normaliseFormData,
  upsertFormData,
} from "../../tol-ui/src/forms/defined-forms/utils";
import { TsDataSource } from "../../tol-ui/src/datasource/TsDataSource";

function createDataSource() {
  const dataSource = new TsDataSource({ apiPath: "/api" });
  vi.spyOn(dataSource, "upsert").mockResolvedValue([
    { id: "saved-record", objectType: "sample", name: "Saved" },
  ]);
  vi.spyOn(dataSource, "getEntityMeta").mockResolvedValue({
    flatAttributes: { sample: {} },
    relationships: {},
  });
  return dataSource;
}

describe("form data persistence", () => {
  test.each(["record-7", 0])(
    "separates root ID %s while preserving nested IDs and unrendered values",
    async (id) => {
      const dataSource = createDataSource();
      const data = Object.freeze({
        id,
        name: "Example",
        hiddenValue: false,
        items: [{ id: "child-1", form_key: "record:child-1" }],
      });

      const saved = await upsertFormData(dataSource, "sample", data);

      expect(dataSource.upsert).toHaveBeenCalledWith({
        objectType: "sample",
        payload: [{
          id,
          type: "sample",
          attributes: {
            name: "Example",
            hiddenValue: false,
            items: data.items,
          },
        }],
        params: { merge_collections: false },
      });
      expect(data.id).toBe(id);
      expect(saved).toEqual({ id: "saved-record" });
    },
  );

  test("lets an explicit ID override the submitted ID", async () => {
    const dataSource = createDataSource();

    await upsertFormData(dataSource, "sample", {
      id: "submitted-id",
      name: "Example",
    }, "explicit-id");

    expect(dataSource.upsert).toHaveBeenCalledWith(expect.objectContaining({
      payload: [{
        id: "explicit-id",
        type: "sample",
        attributes: { name: "Example" },
      }],
    }));
  });

  test("omits the resource ID when creating a record", async () => {
    const dataSource = createDataSource();

    await upsertFormData(dataSource, "sample", { name: "New" });

    expect(dataSource.upsert).toHaveBeenCalledWith(expect.objectContaining({
      payload: [{ type: "sample", attributes: { name: "New" } }],
    }));
  });

  test("retains a fetched ID even when it is absent from attribute metadata", async () => {
    const dataSource = createDataSource();

    await expect(normaliseFormData(dataSource, {
      id: "existing-id",
      objectType: "sample",
    }, "sample")).resolves.toEqual({ id: "existing-id" });
  });

  test.each(["", {}, NaN])("rejects invalid record ID %j before persisting", async (id) => {
    const dataSource = createDataSource();

    await expect(upsertFormData(dataSource, "sample", { id }))
      .rejects.toThrow("A record ID must be a non-empty string or finite number.");
    expect(dataSource.upsert).not.toHaveBeenCalled();
  });
});
