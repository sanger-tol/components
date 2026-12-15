// SPDX-FileCopyrightText: 2026 Genome Research Ltd.
//
// SPDX-License-Identifier: MIT

import { expect, test } from "@playwright/test";
import {
  addComponent,
  configureTable,
  createBoardAndViewAndZone,
  enterEditMode,
  isInHeadlessMode,
  setAuth,
} from "../helpers";

test.use({ headless: isInHeadlessMode });

test("User can select provenances in a table", async ({ page }) => {
  // Set up a new user session
  const userId = await setAuth(page);
  
  // Use a zone with an object type that has provenance
  const { boardId } = await createBoardAndViewAndZone({
    userId,
    zoneDataSourceInstanceId: "test",
    zoneObjectType: "record",
  });

  // Navigate to the newly created board and enter edit mode
  await page.goto(`/board/${boardId}`);
  await enterEditMode(page);

  // Add a table to the zone
  await addComponent(page, page.getByTestId("zone"), "table");

  // Show Big String and its two source-specific columns.
  const table = page.getByTestId("board-component-table");
  await configureTable(
    page,
    table,
    {
      activeColumns: ["big_string", "big_string[source1]", "big_string[source2]"]
    }
  );
  const titles = table.locator(".tol-header-text:visible").filter({ hasText: "Big String" });
  await expect(titles).toHaveCount(3);
});
