/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { FormAllInOne } from "../../tol-ui/src/forms/FormAllInOne";
import type {
  IFormConfig,
  IFormSearchConfig,
} from "../../tol-ui/src/interfaces/forms/Forms";

type TLookupResult = {
  title: string;
};

const FORM_CONFIG: IFormConfig = {
  fields: [
    {
      name: "title",
      label: "Title",
      type: "text",
      placeholder: "Enter title",
      required: true,
    },
  ],
};

function createSearchConfig(
  overrides: Partial<IFormSearchConfig<TLookupResult>> = {},
): IFormSearchConfig<TLookupResult> {
  return {
    searchLabel: "Search DOI",
    searchPlaceholder: "Enter a DOI",
    searchButtonText: "Search",
    manualEntryButtonText: "Enter manually",
    emptySearchMessage: "Enter a DOI.",
    searchErrorMessage: "Search failed.",
    onSearch: vi.fn().mockResolvedValue({ title: "Found reference" }),
    ...overrides,
  };
}

describe("FormAllInOne search mode", () => {
  beforeEach(() => {
    vi.stubGlobal("crypto", { randomUUID: () => "test-form" });
  });

  afterEach(() => vi.unstubAllGlobals());

  test("keeps ordinary forms visible when search is not configured", () => {
    render(<FormAllInOne formConfig={FORM_CONFIG} initialData={{ title: "Existing" }} />);
    expect(screen.getByPlaceholderText("Enter title")).toHaveValue("Existing");
    expect(screen.queryByRole("button", { name: "Search" })).not.toBeInTheDocument();
  });

  test.each(["unsectioned", "sectioned", "misc"])("defers minus removal to the field callback for %s fields", mode => {
    const onMinus = vi.fn();
    const fields: IFormConfig["fields"] = [{
      name: "title",
      type: "text",
      multiple: true,
      onMinus,
      section: mode === "sectioned" ? "details" : undefined,
    }];
    if (mode === "misc") {
      fields.push({ name: "other", type: "text", section: "details" });
    }
    render(<FormAllInOne formConfig={{ fields }} initialData={{ title: { title1: "Existing" } }} />);

    fireEvent.click(screen.getByRole("button", { name: "" }));

    expect(onMinus).toHaveBeenCalledWith("title1", "Existing", expect.any(Function));
    expect(screen.getByDisplayValue("Existing")).toBeInTheDocument();

    act(() => onMinus.mock.calls[0][2]());

    expect(screen.queryByDisplayValue("Existing")).not.toBeInTheDocument();
  });

  test("removes a multiple row immediately without an onMinus callback", () => {
    render(<FormAllInOne
      formConfig={{ fields: [{ name: "title", type: "text", multiple: true }] }}
      initialData={{ title: { title1: "Existing" } }}
    />);

    fireEvent.click(screen.getByRole("button", { name: "" }));

    expect(screen.queryByDisplayValue("Existing")).not.toBeInTheDocument();
  });

  test("runs a configured action without submitting the form", () => {
    const onSubmit = vi.fn();
    const onClick = vi.fn();
    const formConfig: IFormConfig = {
      ...FORM_CONFIG,
      buttonConfig: {
        buttons: [{ text: "Next", onClick }],
      },
    };

    render(<FormAllInOne formConfig={formConfig} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("does not request a record for an empty query", () => {
    const onSearch = vi.fn();
    render(<FormAllInOne formConfig={FORM_CONFIG} searchConfig={createSearchConfig({ onSearch })} />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByText("Enter a DOI.")).toBeInTheDocument();
    expect(onSearch).not.toHaveBeenCalled();
  });

  test("renders the search control inside the RSuite form context", () => {
    render(
      <FormAllInOne
        formConfig={FORM_CONFIG}
        searchConfig={createSearchConfig()}
      />,
    );

    expect(screen.getByPlaceholderText("Enter a DOI").closest("form")).not.toBeNull();
  });

  test("reveals the manual fields when manual entry is selected", () => {
    render(
      <FormAllInOne
        formConfig={FORM_CONFIG}
        searchConfig={createSearchConfig()}
      />,
    );

    expect(screen.queryByPlaceholderText("Enter title")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Enter manually" }));
    expect(screen.getByPlaceholderText("Enter title")).toBeInTheDocument();
  });

  test("prefills the same form with successful search results", async () => {
    const onSearch = vi.fn().mockResolvedValue({ title: "Found reference" });
    const onSearchResult = vi.fn();

    render(
      <FormAllInOne
        formConfig={FORM_CONFIG}
        searchConfig={createSearchConfig({ onSearch, onSearchResult })}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Enter a DOI"), {
      target: { value: "10.1234/example" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Enter title")).toHaveValue("Found reference");
    });
    expect(onSearch).toHaveBeenCalledWith("10.1234/example");
    expect(onSearchResult).toHaveBeenCalledWith({ title: "Found reference" });
  });

  test("shows a search error and leaves search mode available", async () => {
    render(
      <FormAllInOne
        formConfig={FORM_CONFIG}
        searchConfig={createSearchConfig({
          onSearch: vi.fn().mockRejectedValue(new Error("DOI not found.")),
        })}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Enter a DOI"), {
      target: { value: "10.1234/missing" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("DOI not found.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enter manually" })).toBeInTheDocument();
  });
});
