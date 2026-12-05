// E2E: X Icon Preview. The saved PNG is read back: its size and pixels show
// which part of the image was cut out.
import { expect, test } from "@playwright/test";

import {
  chooseFile,
  download,
  dropFile,
  LOCALES,
  open,
  pngFile,
  readPng,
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
      await open(page, url);
    });

    // A page of its own at the root, not a tool under /apps.
    const url = `${locale.prefix}/x-icon-preview`;
    const downloadButton = (page) =>
      page.getByRole("button", { name: m.save, exact: true });
    const editor = (page) =>
      page.getByRole("application", { name: m.editorLabel });

    test("the saved icon is the middle square at first, 400×400", async ({
      page,
    }) => {
      await chooseFile(page, await wideImage());

      const file = await download(page, downloadButton(page));
      // The chosen file's name and the time of saving (MMDDhhmmss).
      expect(file.name).toMatch(/^wide-x-icon-\d{10}\.png$/);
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

    test("moving and zooming change the saved part", async ({ page }) => {
      await chooseFile(page, await wideImage());

      // To the right edge: the frame shows x 0–300, the red square 300–400.
      await editor(page).focus();
      for (let i = 0; i < 6; i++) await page.keyboard.press("Shift+ArrowRight");
      let file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(CLEAR);
      expect((await readPng(file.buffer, 350, 200)).pixel).toEqual(RED);

      // Choosing the image again starts from the middle.
      await chooseFile(page, await wideImage());
      file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(RED);
      expect((await readPng(file.buffer, 50, 200)).pixel).toEqual(CLEAR);

      // Zoomed in with the keys: red everywhere near the center.
      await editor(page).focus();
      for (let i = 0; i < 8; i++) await page.keyboard.press("+");
      file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 30, 30)).pixel).toEqual(RED);

      // The slider in the editor zooms back out: the middle square again.
      await page.getByRole("slider", { name: m.zoom, exact: true }).fill("100");
      file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 50, 200)).pixel).toEqual(CLEAR);

      // Moving is limited to the image: up stops at the edge.
      await editor(page).focus();
      await page.keyboard.press("Shift+ArrowUp");
      file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(RED);
    });

    test("the wheel zooms around the frame's center, in small steps", async ({
      page,
    }) => {
      await chooseFile(page, await wideImage());
      const slider = page.getByRole("slider", { name: m.zoom, exact: true });
      // Over the editor's top-left corner, not its center.
      const box = await editor(page).boundingBox();
      await page.mouse.move(box.x + 10, box.y + 10);
      // One notch of a mouse wheel: 5%.
      await page.mouse.wheel(0, -100);
      await expect(slider).toHaveValue("105");
      // Far in: the middle stays in the middle, red all around it.
      await page.mouse.wheel(0, -2900);
      await expect(slider).toHaveValue("448");
      const file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(RED);
      expect((await readPng(file.buffer, 30, 30)).pixel).toEqual(RED);
    });

    test("the band around the frame leaves the page to scroll", async ({
      page,
    }) => {
      const slider = page.getByRole("slider", { name: m.zoom, exact: true });
      const frame = await editor(page).boundingBox();
      const band = [frame.x - 10, frame.y + frame.height / 2];
      expect(
        await page.evaluate(
          ([x, y]) =>
            getComputedStyle(document.elementFromPoint(x, y)).touchAction,
          band,
        ),
      ).toBe("auto");
      await page.mouse.move(...band);
      await page.mouse.wheel(0, -100);
      await expect(slider).toHaveValue("100");
    });

    test("a click on the profile's icon chooses an image", async ({ page }) => {
      const profile = page.getByRole("img", { name: m.profileAlt });
      const avatar = page
        .getByRole("button", { name: m.chooseImage, exact: true })
        .last();
      // The button lies over the profile's icon.
      const icon = await profile
        .locator(".rounded-full:has(> img)")
        .first()
        .boundingBox();
      const button = await avatar.boundingBox();
      expect(
        Math.abs(button.x + button.width / 2 - (icon.x + icon.width / 2)),
      ).toBeLessThan(1);
      expect(
        Math.abs(button.y + button.height / 2 - (icon.y + icon.height / 2)),
      ).toBeLessThan(1);

      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser"),
        avatar.click(),
      ]);
      await chooser.setFiles(await wideImage());
      await expect(downloadButton(page)).toBeEnabled();
    });

    test("an image dropped on the page is chosen", async ({ page }) => {
      await dropFile(page, await wideImage(), t.common.dropToUpload);
      await expect(downloadButton(page)).toBeEnabled();
      const file = await download(page, downloadButton(page));
      expect((await readPng(file.buffer, 200, 200)).pixel).toEqual(RED);
    });

    test("the preview switches between X's light and dark", async ({
      page,
    }) => {
      const profile = page.getByRole("img", { name: m.profileAlt });
      await expect(profile).toBeVisible();
      const background = (locator) =>
        locator.evaluate((el) => getComputedStyle(el).backgroundColor);

      await page.getByRole("button", { name: m.dark, exact: true }).click();
      expect(await background(profile)).toBe("rgb(0, 0, 0)");
      await page.getByRole("button", { name: m.light, exact: true }).click();
      expect(await background(profile)).toBe("rgb(255, 255, 255)");
      await expect(
        page.getByRole("button", { name: m.light, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");

      // DESIGN.md 9.5: the copy uses X's system fonts, not the site's.
      expect(
        await profile.evaluate((el) => getComputedStyle(el).fontFamily),
      ).toMatch(/^"Segoe UI"/);
      // The type checks leave out only this copy.
      await expect(page.locator("[data-x-copy]")).toHaveCount(1);
      await expect(page.locator('[data-x-copy][role="img"]')).toHaveCount(1);
    });

    test("the name and the username are shown where X shows them", async ({
      page,
    }) => {
      const profile = page.getByRole("img", { name: m.profileAlt });
      const name = page.getByLabel(m.nameLabel, { exact: true });
      const handle = page.getByLabel(m.handleLabel, { exact: true });
      await expect(name).toHaveValue(m.dummy.name);
      await expect(handle).toHaveValue(m.dummy.handle);
      // X's limits: 50 characters for a name, 15 for a username.
      await expect(name).toHaveAttribute("maxlength", "50");
      await expect(handle).toHaveAttribute("maxlength", "15");

      await name.fill("Test Name");
      await handle.fill("test_user");
      // The profile and the four posts.
      await expect(profile.getByText("Test Name", { exact: true })).toHaveCount(
        5,
      );
      await expect(profile.getByText(/@test_user\b/)).toHaveCount(5);
      await expect(profile.getByText(m.dummy.name)).toHaveCount(0);
    });

    test("the sample is shown in circles until an image is chosen", async ({
      page,
    }) => {
      const avatars = page.locator('[role="img"] .rounded-full:has(> img)');
      const sources = () =>
        avatars.evaluateAll((els) =>
          els.map((el) => el.querySelector("img").getAttribute("src")),
        );
      // The profile's icon and its four posts.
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
