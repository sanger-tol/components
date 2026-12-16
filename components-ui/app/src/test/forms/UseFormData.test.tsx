/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { useFormData } from "../../tol-ui/src/hooks/forms/useFormData";
import { TsDataSource } from "../../tol-ui/src/datasource/TsDataSource";
import { upsertFormData } from "../../tol-ui/src";

vi.mock("../../tol-ui/src", async (importOriginal) => ({
  ...await importOriginal<typeof import("../../tol-ui/src")>(),
  useAuth: () => ({ user: { id: "authenticated-user" } }),
  useQueryData: () => ({ data: null, isLoading: false, isError: false }),
  upsertFormData: vi.fn(),
}));

const dataSource = new TsDataSource();
const submitted = { id: "sample-7", name: "Example" };

function TestForm({ id }: { id?: string }) {
  const { updateFormData } = useFormData<typeof submitted>({
    formName: "sample",
    objectType: "sample",
    dataSource,
    id,
  });

  return <button onClick={() => updateFormData(submitted)}>Save</button>;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(upsertFormData).mockReset();
  vi.mocked(upsertFormData).mockResolvedValue(submitted);
});

describe("useFormData record identity", () => {
  test.each([undefined, "explicit-record"])(
    "passes record override %s instead of the authenticated user's ID",
    async (id) => {
      const client = new QueryClient({
        defaultOptions: { mutations: { retry: false } },
      });

      render(
        <QueryClientProvider client={client}>
          <TestForm id={id} />
        </QueryClientProvider>,
      );
      fireEvent.click(screen.getByRole("button", { name: "Save" }));

      await waitFor(() => {
        expect(upsertFormData).toHaveBeenCalledWith(
          dataSource, "sample", submitted, id,
        );
        expect(client.getQueryData([
          "sample", "authenticated-user", "unnamed-form",
        ])).toEqual(submitted);
      });
      client.clear();
    },
  );
});
