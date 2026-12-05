// Draws the sample the X icon preview shows
// (src/assets/tools/third-party/x-icon-preview-sample-labeled.webp): the
// sample icon with the word SAMPLE over it, so it is not taken for the
// chosen image. The word is the transparent overlay beside it, with a 4px
// outline of #333333 drawn around its letters here. The page and the app's
// card both show this picture.
//
//   npm run generate:x-icon-preview-sample
//
// The icon is another party's (LICENSE, section 3), so the output, which
// has it, is kept beside it. The icon and the overlay are kept as they are.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = "src/assets/tools/third-party";

const SAMPLE = `${dir}/x-icon-preview-sample.webp`;
/** The word SAMPLE, unlibra's own, so it is not in third-party/. */
const OVERLAY = "src/assets/tools/x-icon-preview-sample-overlay.webp";
/** The picture, imported by the page and by src/config/works.ts. */
export const OUTPUT = `${dir}/x-icon-preview-sample-labeled.webp`;

const OUTLINE_WIDTH = 4;
const OUTLINE_COLOR = { r: 0x33, g: 0x33, b: 0x33 };

/**
 * The outline's alpha: for each pixel, the most opaque pixel of the
 * letters within OUTLINE_WIDTH of it, so the letters grow by that width
 * with their soft edges.
 */
const dilate = (alpha, width, height) => {
  const out = new Uint8Array(alpha.length);
  const offsets = [];
  for (let dy = -OUTLINE_WIDTH; dy <= OUTLINE_WIDTH; dy++) {
    for (let dx = -OUTLINE_WIDTH; dx <= OUTLINE_WIDTH; dx++) {
      if (dx * dx + dy * dy <= OUTLINE_WIDTH * OUTLINE_WIDTH) {
        offsets.push([dx, dy]);
      }
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let max = 0;
      for (const [dx, dy] of offsets) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const value = alpha[ny * width + nx];
        if (value > max) max = value;
      }
      out[y * width + x] = max;
    }
  }
  return out;
};

export const drawSample = async () => {
  const { data, info } = await sharp(join(root, OVERLAY))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  const grown = dilate(alpha, width, height);
  const outline = Buffer.alloc(width * height * 4);
  for (let i = 0; i < grown.length; i++) {
    outline[i * 4] = OUTLINE_COLOR.r;
    outline[i * 4 + 1] = OUTLINE_COLOR.g;
    outline[i * 4 + 2] = OUTLINE_COLOR.b;
    outline[i * 4 + 3] = grown[i];
  }
  return sharp(join(root, SAMPLE))
    .composite([
      { input: outline, raw: { width, height, channels: 4 } },
      { input: join(root, OVERLAY) },
    ])
    .webp({ quality: 88 })
    .toBuffer();
};

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  writeFileSync(join(root, OUTPUT), await drawSample());
  console.log(`Wrote ${OUTPUT}`);
}
