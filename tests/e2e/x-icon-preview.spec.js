// E2E: X Icon Preview. The saved PNG is read back: its size and pixels show
// which part of the image was cut out.
import { expect, test } from "@playwright/test";

import {
  chooseFile,
  download,
  LOCALES,
  open,
  pngFile,
  readPng,
  toolUrl,
} from "./helpers.js";

/** 600×300, transparent, with a red square at x 225–375, y 75–225. */
const wideImage = () => pngFile("wide.png", 600, 300);

const RED = [255, 0, 0, 255];
const CLEAR = [0, 0, 0, 0];

for (const locale of LOCALES) {
  const { t } = locale;
  const m = t.xIconPreview;

  test.describe(`X icon preview (${locale.lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, toolUrl(locale, "x-icon-preview"));
    });

    const downloadButton = (page) =>
      page.getByRole("button", { name: t.common.download, exact: true });
    const editor = (page) =>
      page.getByRole("application", { name: m.editorLabel });

    test("the saved icon is the middle square at first, 400×400", async ({
      page,
    }) => {
      await chooseFile(page, await wideImage());

      const file = await download(page, downloadButton(page));
      expect(file.name).toBe("x-icon.png");
      // The middle 300×300 of the image, scaled to 400: the red square
      // spans 100–300.
      const center = await readPng(file.buffer, 200, 200);
      expect([center.format, center.width, center.height]).toEqual([
        "png",
        400,
        400,
      ]);
      expect(center.pixel).toEqual(RED);
      expect((await readPng(file.buffer, 50, 200)).pixel).toEqual(CLEAR);
    });

    test("moving with the keys and buttons changes the saved part", async ({
      page,
    }) => {
      await chooseFile(page, await wideImage());
      // To the right edge: the frame shows x 0–300, the red square 300–400.
      await editor(page).focus();
      for (let i = 0; i < 6; i++) await page.keyboard.press("Shift+ArrowRight");
      let file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(CLEAR);
      expect((await readPng(file.buffer, 350, 200)).pixel).toEqual(RED);

      // Back to the middle, then zoomed in: red everywhere near the center.
      await page.getByRole("button", { name: m.reset, exact: true }).click();
      await editor(page).focus();
      for (let i = 0; i < 8; i++) await page.keyboard.press("+");
      file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 30, 30)).pixel).toEqual(RED);

      // Moving is limited to the image: the buttons stop at the edge.
      await page.getByRole("button", { name: m.reset, exact: true }).click();
      const up = page.getByRole("button", { name: m.moveUp, exact: true });
      await up.click();
      file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(RED);
    });

    test("the previews switch between X's light and dark", async ({ page }) => {
      const profile = page.getByRole("img", { name: m.profileAlt });
      const timeline = page.getByRole("img", { name: m.timelineAlt });
      await expect(profile).toBeVisible();
      await expect(timeline).toBeVisible();
      const background = (locator) =>
        locator.evaluate((el) => getComputedStyle(el).backgroundColor);

      await page.getByRole("button", { name: m.dark, exact: true }).click();
      expect(await background(profile)).toBe("rgb(0, 0, 0)");
      expect(await background(timeline)).toBe("rgb(0, 0, 0)");
      await page.getByRole("button", { name: m.light, exact: true }).click();
      expect(await background(profile)).toBe("rgb(255, 255, 255)");
      await expect(
        page.getByRole("button", { name: m.light, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");

      // DESIGN.md 9.5: the copy uses X's system fonts, not the site's.
      expect(
        await profile.evaluate((el) => getComputedStyle(el).fontFamily),
      ).toMatch(/^"Segoe UI"/);
      // The type checks leave out only these two copies.
      await expect(page.locator("[data-x-copy]")).toHaveCount(2);
      await expect(page.locator('[data-x-copy][role="img"]')).toHaveCount(2);
    });

    test("the sample is shown in circles until an image is chosen", async ({
      page,
    }) => {
      const avatars = page.locator('[role="img"] .rounded-full:has(> img)');
      const sources = () =>
        avatars.evaluateAll((els) =>
          els.map((el) => el.querySelector("img").getAttribute("src")),
        );
      // The profile's icon, its post, and the three posts of the timeline.
      await expect(avatars).toHaveCount(5);
      for (const avatar of await avatars.all()) {
        expect(
          await avatar.evaluate((el) => getComputedStyle(el).overflow),
        ).toBe("hidden");
      }
      // The sample can be adjusted but not saved.
      await expect(editor(page)).toBeVisible();
      await expect(downloadButton(page)).toBeDisabled();
      for (const src of await sources()) {
        expect(src).toMatch(/x-icon-preview-sample/);
      }

      await chooseFile(page, await wideImage());
      await expect(downloadButton(page)).toBeEnabled();
      for (const src of await sources()) expect(src).toMatch(/^blob:/);
    });
  });
}
