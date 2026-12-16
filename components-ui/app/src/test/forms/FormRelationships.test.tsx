/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { FormAllInOne } from "../../tol-ui/src/forms/FormAllInOne";
import { PopUpMessage } from "../../tol-ui/src/messaging/PopUpMessage";
import { useSubformDrawer } from "../../tol-ui/src/hooks/forms/useSubformDrawer";
import type { IFormConfig } from "../../tol-ui/src/interfaces/forms/Forms";
import type { ISubformField } from "../../tol-ui/src/interfaces/forms/Subforms";

vi.mock("../../tol-ui/src/messaging/PopUpMessage", () => ({
  PopUpMessage: vi.fn(),
}));

const config: IFormConfig = {
  fields: [
    {
      name: "links",
      type: "subform",
      multiple: true,
      itemLabel: "Link",
      fields: [{
        name: "item_keys",
        type: "multipleselect",
        label: "Items",
        data: [],
        optionsFrom: {
          path: ["items"],
          valueField: "form_key",
          labelFields: ["name"],
        },
      }],
    },
    {
      name: "items",
      type: "subform",
      multiple: true,
      itemLabel: "Item",
      summary: true,
      summaryFields: ["name"],
      identity: { idField: "database_id", keyField: "form_key" },
      referencedBy: [{
        path: ["links"],
        valueField: "item_keys",
        message: "Unlink this item first.",
      }],
      fields: [{ name: "name", type: "text", placeholder: "Item name" }],
    },
  ],
};

const initialData = {
  links: [{ item_keys: ["record:7"] }],
  items: [
    { database_id: 7, name: "First" },
    { database_id: 8, name: "Second" },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test("blocks deletion of referenced items and permits unreferenced items", async () => {
  vi.stubGlobal("crypto", { randomUUID: () => "test-uuid" });
  const onChange = vi.fn<(data: Record<string, unknown>) => void>();
  const { container } = render(
    <FormAllInOne formConfig={config} initialData={initialData} onChange={onChange} />,
  );

  const cards = container.querySelectorAll<HTMLElement>(".tol-form-subform-item--summary");
  expect(cards).toHaveLength(2);
  const firstButtons = within(cards[0]).getAllByRole("button");
  fireEvent.click(firstButtons[firstButtons.length - 1]);

  expect(PopUpMessage).toHaveBeenCalledWith(
    expect.objectContaining({ message: "Unlink this item first." }),
  );
  expect(screen.queryByText("Confirm Deletion")).not.toBeInTheDocument();

  const secondButtons = within(cards[1]).getAllByRole("button");
  fireEvent.click(secondButtons[secondButtons.length - 1]);
  fireEvent.click(await screen.findByTestId("confirm-delete-button"));

  await waitFor(() => {
    expect(onChange.mock.lastCall?.[0].items).toEqual([
      { database_id: 7, name: "First", form_key: "record:7" },
    ]);
  });
  expect(onChange.mock.lastCall?.[0].links).toEqual([
    { item_keys: ["record:7"] },
  ]);
});

test("keeps a new blank item open with Done disabled", () => {
  vi.stubGlobal("crypto", { randomUUID: () => "test-uuid" });
  render(<FormAllInOne formConfig={config} initialData={initialData} />);

  fireEvent.click(screen.getByRole("button", { name: "Add Item" }));

  expect(screen.getByPlaceholderText("Item name")).toHaveValue("");
  expect(screen.getByRole("button", { name: "Done" })).toBeDisabled();
});

test("updates a selected item's label without changing its relationship", async () => {
  vi.stubGlobal("crypto", { randomUUID: () => "test-uuid" });
  const onChange = vi.fn<(data: Record<string, unknown>) => void>();
  render(
    <FormAllInOne formConfig={config} initialData={initialData} onChange={onChange} />,
  );

  expect(screen.getByRole("combobox")).toHaveTextContent("First");
  fireEvent.click(screen.getAllByRole("button", { name: "Edit Item" })[0]);
  fireEvent.change(screen.getByPlaceholderText("Item name"), {
    target: { value: "Renamed" },
  });

  expect(screen.getByRole("combobox")).toHaveTextContent("Renamed");
  await waitFor(() => {
    expect(onChange.mock.lastCall?.[0].links).toEqual([
      { item_keys: ["record:7"] },
    ]);
  });
});

test("preserves unsaved item keys and edits on equivalent incoming data", async () => {
  const randomUUID = vi.fn()
    .mockReturnValueOnce("form-uuid")
    .mockReturnValueOnce("item-uuid");
  vi.stubGlobal("crypto", { randomUUID });
  const onChange = vi.fn<(data: Record<string, unknown>) => void>();
  const draft = { links: [], items: [{ name: "Original" }] };
  const { rerender } = render(
    <FormAllInOne formConfig={config} initialData={draft} onChange={onChange} />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Edit Item" }));
  fireEvent.change(screen.getByPlaceholderText("Item name"), {
    target: { value: "Edited" },
  });
  rerender(
    <FormAllInOne
      formConfig={{ ...config }}
      initialData={{ links: [], items: [{ name: "Original" }] }}
      onChange={onChange}
    />,
  );

  expect(screen.getByPlaceholderText("Item name")).toHaveValue("Edited");
  await waitFor(() => {
    expect(onChange.mock.lastCall?.[0].items).toEqual([
      { name: "Edited", form_key: "new:item-uuid" },
    ]);
  });
  expect(randomUUID).toHaveBeenCalledTimes(2);
});

test.each(["inline", "drawer"] as const)(
  "initialises nested single-item identities when adding via %s",
  async (presentation) => {
    vi.stubGlobal("crypto", { randomUUID: () => "test-uuid" });
    const field: ISubformField = {
      name: "items",
      type: "subform",
      multiple: true,
      itemLabel: "Item",
      identity: { idField: "database_id", keyField: "form_key" },
      fields: [{
        name: "details",
        type: "subform",
        identity: { idField: "database_id", keyField: "form_key" },
        fields: [{ name: "name", type: "text" }],
      }],
    };

    if (presentation === "inline") {
      const onChange = vi.fn<(data: Record<string, unknown>) => void>();
      render(<FormAllInOne formConfig={{ fields: [field] }} onChange={onChange} />);
      fireEvent.click(screen.getByRole("button", { name: "Add Item" }));

      await waitFor(() => {
        expect(onChange.mock.lastCall?.[0].items).toEqual([{
          form_key: "new:test-uuid",
          details: { name: "", form_key: "new:test-uuid" },
        }]);
      });
    } else {
      function DrawerProbe() {
        const drawer = useSubformDrawer({ items: [] }, vi.fn());
        return (
          <>
            <button onClick={() => drawer.openDrawer(field, ["items"])}>Open</button>
            <output data-testid="draft">{JSON.stringify(drawer.source?.data.items)}</output>
            <output data-testid="dirty">{String(drawer.hasPendingChanges)}</output>
          </>
        );
      }
      render(<DrawerProbe />);
      fireEvent.click(screen.getByRole("button", { name: "Open" }));

      expect(JSON.parse(screen.getByTestId("draft").textContent ?? "")).toEqual([{
        form_key: "new:test-uuid",
        details: { name: "", form_key: "new:test-uuid" },
      }]);
      expect(screen.getByTestId("dirty")).toHaveTextContent("false");
    }
  },
);
