import { test, expect } from "@playwright/test";

test.describe("VELORA COLLECTION — Full Flagship Smoke & Flow Tests", () => {
  test("homepage renders hero, 3D canvas, editorial sections, and zero page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2500);

    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Stay somewhere/i);
    await expect(page.locator("canvas").first()).toBeVisible();
    await expect(page.getByText(/The Collection/i).first()).toBeVisible();
    await expect(page.getByText(/Featured Destinations/i).first()).toBeVisible();
    await expect(page.getByText(/Signature Stays/i).first()).toBeVisible();
    await expect(page.getByText(/Your extraordinary escape begins here/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("destinations & stays discovery routes load cleanly", async ({ page }) => {
    await page.goto("/destinations", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Sanctuaries shaped/i);
    await expect(page.getByText("Solmara").first()).toBeVisible();

    await page.goto("/destinations/solmara", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Solmara/i);

    await page.goto("/stays", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Sanctuaries proportioned/i);

    await page.goto("/stays/cantilever-infinity-pavilion", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Cantilever Infinity Pavilion/i);
  });

  test("secondary pages load without 404 or server errors", async ({ page }) => {
    for (const route of [
      "/experiences",
      "/dining",
      "/wellness",
      "/journal",
      "/about",
      "/contact",
      "/enquire",
      "/privacy",
      "/terms",
      "/booking",
    ]) {
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `route ${route} status`).toBeLessThan(400);
    }
  });

  test("end-to-end availability check & demo booking submission persists", async ({ page }) => {
    await page.goto("/booking", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    await expect(page.getByText(/Demo Inventory/i).first()).toBeVisible();

    await page.getByLabel(/Full Name/i).or(page.locator("input").nth(3)).fill("Elena Playwright");
    await page.getByLabel(/Email/i).or(page.locator("input[type='email']")).fill("elena.pw@example.com");
    await page.getByRole("button", { name: /Submit Demo Reservation Request/i }).click();

    await expect(page.getByText(/Demo Request Saved/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/VLR-/i)).toBeVisible();
  });

  test("admin login unlocks protected hospitality console", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await page.locator("input[type='email']").fill("admin@veloracollection.demo");
    await page.locator("input[type='password']").fill("VeloraAdmin2026!");
    await page.getByRole("button", { name: /Sign In/i }).click();

    await page.waitForURL(/\/admin/, { timeout: 10000 });
    await expect(page.getByText(/Hospitality Operations/i)).toBeVisible();
    await expect(page.getByText(/Estimated Revenue by Sanctuary/i)).toBeVisible();
  });
});
