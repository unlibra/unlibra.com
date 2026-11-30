import { OUTPUT_SIZE, sourceRect, type Crop } from "./crop";

/**
 * The part of the image inside the frame as a square PNG of OUTPUT_SIZE.
 * Large images are halved step by step first: one big downscale with the
 * canvas skips pixels and looks rough.
 */
export async function renderIcon(
  image: HTMLImageElement,
  crop: Crop,
): Promise<Blob> {
  const rect = sourceRect(
    { width: image.naturalWidth, height: image.naturalHeight },
    crop,
  );

  let source: CanvasImageSource = image;
  let { x, y, side } = rect;
  while (side / 2 >= OUTPUT_SIZE) {
    const next = Math.round(side / 2);
    const step = drawSquare(source, x, y, side, next);
    source = step;
    x = 0;
    y = 0;
    side = next;
  }
  const canvas = drawSquare(source, x, y, side, OUTPUT_SIZE);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Failed to create the PNG")),
      "image/png",
    );
  });
}

function drawSquare(
  source: CanvasImageSource,
  x: number,
  y: number,
  side: number,
  size: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to get the canvas context");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, x, y, side, side, 0, 0, size, size);
  return canvas;
}
