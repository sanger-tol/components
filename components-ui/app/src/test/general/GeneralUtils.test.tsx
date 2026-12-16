/*
SPDX-FileCopyrightText: 2023 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { expect, test, vi } from "vitest";
import {
  isPropDefined,
  isEmptyObject,
  normaliseCaps,
  timeout,
  numberWithSpaces,
  isInt,
  isFloat,
  generateId,
  getAttributeSources,
  getFlattenedMetaData,
  getAttributeDetail,
  normaliseNumber,
  getJsonEditorTheme,
  deepestEqual,
  removeEmptyMarkdown,
} from "../../tol-ui/src";


test("deepestEqual compares dates by timestamp", () => {
  const initialDate = new Date("2026-10-21T10:00:00.000Z");
  const sameDate = new Date("2026-10-21T10:00:00.000Z");
  const changedDate = new Date("2026-10-21T11:00:00.000Z");

  expect(deepestEqual(initialDate, sameDate)).toBe(true);
  expect(deepestEqual(initialDate, changedDate)).toBe(false);
  expect(deepestEqual(initialDate, {})).toBe(false);
  expect(deepestEqual({}, initialDate)).toBe(false);
  expect(deepestEqual({ created_at: initialDate }, { created_at: changedDate })).toBe(false);
  expect(deepestEqual([initialDate], [sameDate])).toBe(true);
  expect(deepestEqual([initialDate], [changedDate])).toBe(false);
});

test("isPropDefined function", () => {
  expect(isPropDefined(undefined)).toBe(false);
  expect(isPropDefined(true)).toBe(true);
});

test("isEmptyObject function", () => {
  const empty = {};
  const not_empty = { value: true };
  expect(isEmptyObject(empty)).toBe(true);
  expect(isEmptyObject(not_empty)).toBe(false);
  expect(isEmptyObject([])).toBe(true);
  expect(isEmptyObject(["value"])).toBe(false);
});

test("normailseCaps function", () => {
  expect(normaliseCaps("id", "species")).toBe("Species ID");
  expect(normaliseCaps("test.relationship")).toBe("Test Relationship");
  expect(normaliseCaps("id")).toBe("ID");
  expect(normaliseCaps("sts")).toBe("STS");
  expect(normaliseCaps("tolid")).toBe("ToLID");
});

test("timeout function", () => {
  vi.useFakeTimers();
  vi.spyOn(globalThis, "setTimeout");
  timeout(1);
  expect(setTimeout).toHaveBeenCalledTimes(1);
});

test("numberWithSpaces Function", () => {
  expect(numberWithSpaces(5)).toBe("5");
  expect(numberWithSpaces(100)).toBe("100");
  expect(numberWithSpaces(1000)).toBe("1 000");
  expect(numberWithSpaces(10101)).toBe("10 101");
});

test("isInt Function", () => {
  expect(isInt(1)).toBe(true);
  expect(isInt(1000)).toBe(true);
  expect(isInt(1.5)).toBe(false);
  expect(isInt("number")).toBe(false);
});

test("isFloat Function", () => {
  expect(isFloat(1.5)).toBe(true);
  expect(isFloat(1.555555)).toBe(true);
  expect(isFloat(1)).toBe(false);
  expect(isFloat(1000)).toBe(false);
  expect(isFloat("number")).toBe(false);
});

test("generateId Function", () => {
  const prefix = "test";
  const id = generateId(prefix);
  const id2 = generateId(prefix);
  expect(id).toContain(prefix + "_");
  expect(id).toHaveLength(17);
  expect(id2).toContain(prefix + "_");
  expect(id2).toHaveLength(17);
  expect(id).not.toBe(id2);
});

test("getAttributeSources function", () => {
  const entityMeta = {
    flatAttributes: {
      endpoint1: {
        attribute1: { source: "source1" },
        attribute2: { source: "source2" },
      },
      endpoint2: {
        attribute3: { source: "source3" },
        attribute4: { source: "source4" },
      },
    },
  };

  expect(getAttributeSources(entityMeta, "endpoint1")).toEqual([
    "all",
    "source1",
    "source2",
    "undefined",
  ]);
  expect(getAttributeSources(entityMeta, "endpoint2")).toEqual([
    "all",
    "source3",
    "source4",
    "undefined",
  ]);
  expect(getAttributeSources(entityMeta, "endpoint3")).toEqual([
    "all",
    "undefined",
  ]);
});

test("getFlattenedMetaData function", () => {
  const entityMeta = {
    relationships: {},
    flatAttributes: {
      endpoint1: {
        attr1: { data: "data1" },
        attr2: { data: "data2" },
      },
    },
  };
  expect(getFlattenedMetaData(entityMeta, "endpoint1")).toEqual({
    attr1: { data: "data1" },
    attr2: { data: "data2" },
  });
  expect(getFlattenedMetaData(entityMeta, "endpoint1", "attr1")).toEqual({
    data: "data1",
  });
  expect(
    getFlattenedMetaData(entityMeta, "endpoint1", "attr3"),
  ).toBeUndefined();
  expect(getFlattenedMetaData(entityMeta, "endpoint2")).toBeUndefined();
});

test("getAttributeDetail function", () => {
  const entityMeta = {
    relationships: {},
    flatAttributes: {
      endpoint1: {
        attr1: { display_name: "Display Name 1" },
        attr2: { display_name: "Display Name 2" },
      },
    },
  };
  expect(getAttributeDetail(entityMeta, "endpoint1", "attr1", "display_name")).toBe(
    "Display Name 1",
  );
  expect(getAttributeDetail(entityMeta, "endpoint1", "attr2", "display_name")).toBe(
    "Display Name 2",
  );
  expect(getAttributeDetail(entityMeta, "endpoint1", "attr3", "display_name")).toBe("Attr3");
  expect(getAttributeDetail(entityMeta, "endpoint2", "attr1", "display_name")).toBe("Attr1");
});

test("normaliseNumber function", () => {
  expect(normaliseNumber(5)).toBe("5");
  expect(normaliseNumber(1000000)).toBe("1 000k");
  expect(normaliseNumber(1000000000)).toBe("1 000M");
  expect(normaliseNumber(1000000000000)).toBe("1 000G");
  expect(normaliseNumber(1000000000000000)).toBe("1 000T");
  expect(normaliseNumber(1000000000000000000)).toBe("1 000P");

  expect(normaliseNumber(0.05)).toBe("0.05");
  expect(normaliseNumber(0.001234)).toBe("1.23m");
  expect(normaliseNumber(0.000001)).toBe("1µ");
  expect(normaliseNumber(0.000000001)).toBe("1n");
  expect(normaliseNumber(0.000000000001234)).toBe("1.23p");
  expect(normaliseNumber(0.000000000000001)).toBe("1f");
  expect(normaliseNumber(0.000000000000001234)).toBe("1.23f");
});

test("getJsonEditorTheme function", () => {
  // Mock the window.matchMedia function to simulate dark mode
  const mockMatchMedia = (matches: boolean) => {
    return {
      matches,
      addListener: () => {},
      removeListener: () => {},
    };
  };

  // Test dark mode
  window.matchMedia = vi.fn().mockImplementation(() => mockMatchMedia(true));
  expect(getJsonEditorTheme()).toEqual([
    expect.objectContaining({}),
    { styles: { container: { backgroundColor: "var(--tol-bg)" } } },
  ]);

  // Test light mode
  window.matchMedia = vi.fn().mockImplementation(() => mockMatchMedia(false));
  expect(getJsonEditorTheme()).toEqual([expect.objectContaining({})]);
});

test("removeEmptyMarkdown handles empty Markdown syntax and whitespace", () => {
  // Remove empty bold and italic delimiters left by blank template values.
  expect(removeEmptyMarkdown("Species: ** ** and * *")).toBe("Species:  and");

  // Remove an empty heading while preserving following non-empty content.
  expect(removeEmptyMarkdown("###   \n\n## Available species")).toBe("## Available species");

  // Collapse excessive blank lines to a single paragraph break.
  expect(removeEmptyMarkdown("First paragraph\n\n\nSecond paragraph")).toBe(
    "First paragraph\n\nSecond paragraph",
  );

  // Preserve meaningful Markdown and trim surrounding whitespace.
  expect(removeEmptyMarkdown("  ### Species *common name*  ")).toBe(
    "### Species *common name*",
  );

  // Return an empty string when only empty Markdown syntax remains.
  expect(removeEmptyMarkdown("  ### ** **  ")).toBe("");
});
