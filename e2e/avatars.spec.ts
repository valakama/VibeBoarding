import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Photos de profil locales (#120)", () => {
  test("Michel ouvre /organigramme et voit la photo locale de Claire Petit", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/organigramme");

    const photo = page.getByRole("img", { name: "Claire Petit" }).first();
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute("src", "/avatars/claire-petit.jpg");

    const naturalWidth = await photo.evaluate((el) =>
      el instanceof HTMLImageElement ? el.naturalWidth : 0,
    );
    expect(naturalWidth).toBeGreaterThan(0);
  });
});
