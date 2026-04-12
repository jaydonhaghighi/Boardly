import { expect, test } from "@playwright/test";

test("marketing page renders the core product pitch", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Keep your docs and your board in the same room.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open workspace" })).toBeVisible();
});
