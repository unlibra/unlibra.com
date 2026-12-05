// Unit tests of the X icon preview's crop geometry.
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  MAX_ZOOM,
  MIN_ZOOM,
  clampCrop,
  initialCrop,
  moveCrop,
  scaledSize,
  sourceRect,
  zoomCrop,
} from "../src/tools/x-icon-preview/crop.ts";

const landscape = { width: 1200, height: 800 };
const portrait = { width: 600, height: 900 };

const close = (actual, expected, message) =>
  assert.ok(
    Math.abs(actual - expected) < 1e-9,
    `${message}: ${actual} != ${expected}`,
  );

test("the first crop fills the frame with the middle of the image", () => {
  assert.deepEqual(initialCrop(landscape), { zoom: 1, x: -0.25, y: 0 });
  assert.deepEqual(initialCrop(portrait), { zoom: 1, x: 0, y: -0.25 });
  assert.deepEqual(sourceRect(landscape, initialCrop(landscape)), {
    x: 200,
    y: 0,
    side: 800,
  });
});

test("the image always covers the whole frame", () => {
  for (const image of [landscape, portrait]) {
    for (const crop of [
      { zoom: 1, x: 5, y: 5 },
      { zoom: 1, x: -5, y: -5 },
      { zoom: 3, x: 0.4, y: -9 },
      { zoom: 0.2, x: 0, y: 0 },
    ]) {
      const c = clampCrop(image, crop);
      const size = scaledSize(image, c.zoom);
      assert.ok(c.x <= 0 && c.y <= 0, "top-left inside the frame");
      assert.ok(c.x + size.width >= 1 - 1e-9, "right edge");
      assert.ok(c.y + size.height >= 1 - 1e-9, "bottom edge");
      assert.ok(c.zoom >= MIN_ZOOM && c.zoom <= MAX_ZOOM, "zoom range");
    }
  }
});

test("zooming keeps the image point under the anchor", () => {
  const start = { zoom: 2, x: -0.5, y: -0.5 };
  const anchor = { x: 0.3, y: 0.6 };
  const zoomed = zoomCrop(landscape, start, 3, anchor);
  const before = sourceRect(landscape, start);
  const after = sourceRect(landscape, zoomed);
  // The anchor's image pixel, before and after.
  close(
    before.x + anchor.x * before.side,
    after.x + anchor.x * after.side,
    "x",
  );
  close(
    before.y + anchor.y * before.side,
    after.y + anchor.y * after.side,
    "y",
  );
  assert.equal(zoomCrop(landscape, start, 99).zoom, MAX_ZOOM);
  assert.equal(zoomCrop(landscape, start, 0).zoom, MIN_ZOOM);
});

test("moving shifts the image and stops at the edges", () => {
  const start = initialCrop(landscape);
  assert.deepEqual(moveCrop(landscape, start, 0.1, 0), {
    zoom: 1,
    x: -0.15,
    y: 0,
  });
  // Nothing to move vertically at zoom 1: the height just fills the frame.
  assert.deepEqual(moveCrop(landscape, start, 0, 0.1), start);
  assert.equal(moveCrop(landscape, start, 9, 0).x, 0);
  assert.equal(moveCrop(landscape, start, -9, 0).x, -0.5);
});

test("the saved square is the part inside the frame", () => {
  const crop = { zoom: 2, x: -1, y: -0.5 };
  // At zoom 2 the frame spans half of the 800px height: 400 image pixels.
  assert.deepEqual(sourceRect(landscape, crop), { x: 400, y: 200, side: 400 });
});

test("the saved file is named after the chosen file and the time of saving", async () => {
  const { iconFileName } =
    await import("../src/tools/x-icon-preview/file-name.ts");
  // Month, day, hour, minute and second, each in two digits.
  const at = new Date(2026, 0, 5, 9, 3, 7);
  assert.equal(iconFileName("selfie.jpg", at), "selfie-x-icon-0105090307.png");
  assert.equal(
    iconFileName("photo.final.png", new Date(2026, 11, 25, 23, 59, 58)),
    "photo.final-x-icon-1225235958.png",
  );
  // Characters Windows does not allow become "_"; long names are cut.
  assert.equal(
    iconFileName(String.raw`a:b*c?"d<e>f|g\h/i.png`, at),
    "a_b_c__d_e_f_g_h_i-x-icon-0105090307.png",
  );
  assert.equal(
    iconFileName(`${"x".repeat(80)}.png`, at),
    `${"x".repeat(50)}-x-icon-0105090307.png`,
  );
  // Without a usable name, it starts with "x-icon".
  assert.equal(iconFileName("", at), "x-icon-0105090307.png");
  assert.equal(iconFileName(".png", at), "x-icon-0105090307.png");
});
