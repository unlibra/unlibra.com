// Draws the icon of the X icon preview
// (src/assets/tools/third-party/x-icon-preview-icon.webp): the page's sample
// icon in the editor, as the page shows it. The image is zoomed in a little
// under a square frame; outside the frame it is dimmed, the frame's corners
// outside X's circle less so, and the frame and the circle have thin white
// lines (src/tools/x-icon-preview/icon-editor.tsx).
//
//   npm run generate:x-icon-preview-icon
//
// The sample is another party's (LICENSE, section 3), so the icon is kept
// beside it in third-party/. The output is kept in the repository.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const SAMPLE = "src/assets/tools/third-party/x-icon-preview-sample.webp";
/** The drawing, imported by src/config/works.ts. */
export const ICON_FILE =
  "src/assets/tools/third-party/x-icon-preview-icon.webp";

/** The icon's side, and the frame's margin on each edge (as the editor's). */
const SIDE = 400;
const INSET = 0.11;
/**
 * How much the image is zoomed in, and how far it is moved down from the
 * middle, so the bow on the head shows above the frame.
 */
const ZOOM = 1.12;
const DOWN = 12;

const frame = SIDE * INSET;
const inner = SIDE - frame * 2;
const middle = SIDE / 2;
const radius = inner / 2;

// Even-odd fills: the ground without the frame, the frame without the circle.
const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE}" height="${SIDE}">
  <path fill-rule="evenodd" fill="rgb(0 0 0 / 0.6)"
    d="M0 0H${SIDE}V${SIDE}H0Z M${frame} ${frame}V${SIDE - frame}H${SIDE - frame}V${frame}Z"/>
  <path fill-rule="evenodd" fill="rgb(0 0 0 / 0.4)"
    d="M${frame} ${frame}H${SIDE - frame}V${SIDE - frame}H${frame}Z
       M${middle - radius} ${middle}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z"/>
  <rect x="${frame}" y="${frame}" width="${inner}" height="${inner}"
    fill="none" stroke="rgb(255 255 255 / 0.7)" stroke-width="1.5"/>
  <circle cx="${middle}" cy="${middle}" r="${radius}"
    fill="none" stroke="#fff" stroke-width="1.5"/>
</svg>`;

export const drawIcon = async () => {
  const zoomed = Math.round(SIDE * ZOOM);
  const offset = Math.round((zoomed - SIDE) / 2);
  const image = await sharp(join(root, SAMPLE))
    .resize(zoomed, zoomed)
    .extract({ left: offset, top: offset - DOWN, width: SIDE, height: SIDE })
    .toBuffer();
  return sharp(image)
    .composite([{ input: Buffer.from(overlay) }])
    .webp({ quality: 88 })
    .toBuffer();
};

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  writeFileSync(join(root, ICON_FILE), await drawIcon());
  console.log(`Wrote ${ICON_FILE}`);
}
