/** Width and height of the saved icon, in pixels. */
export const OUTPUT_SIZE = 400;

/** Zoom limits. 1 is the smallest size at which the image fills the frame. */
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;

/**
 * Where the image sits in the square frame. Lengths are in frame units: the
 * frame's side is 1. `x` and `y` are the image's top-left corner relative to
 * the frame's top-left corner.
 */
export type Crop = { zoom: number; x: number; y: number };

export type ImageSize = { width: number; height: number };

/** The image's width and height in frame units at a zoom. */
export function scaledSize(image: ImageSize, zoom: number): ImageSize {
  const shorter = Math.min(image.width, image.height);
  return {
    width: (image.width / shorter) * zoom,
    height: (image.height / shorter) * zoom,
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * The crop moved and zoomed into the allowed range: the zoom between the
 * limits, and the image covering the whole frame.
 */
export function clampCrop(image: ImageSize, crop: Crop): Crop {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM);
  const size = scaledSize(image, zoom);
  return {
    zoom,
    x: clamp(crop.x, 1 - size.width, 0),
    y: clamp(crop.y, 1 - size.height, 0),
  };
}

/** The image filling the frame, centered. */
export function initialCrop(image: ImageSize): Crop {
  const size = scaledSize(image, MIN_ZOOM);
  return {
    zoom: MIN_ZOOM,
    x: (1 - size.width) / 2,
    y: (1 - size.height) / 2,
  };
}

/**
 * The crop at another zoom, keeping the image point under `anchor` (a point
 * of the frame, in frame units; the center by default) where it is.
 */
export function zoomCrop(
  image: ImageSize,
  crop: Crop,
  zoom: number,
  anchor = { x: 0.5, y: 0.5 },
): Crop {
  const nextZoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  const ratio = nextZoom / crop.zoom;
  return clampCrop(image, {
    zoom: nextZoom,
    x: anchor.x - (anchor.x - crop.x) * ratio,
    y: anchor.y - (anchor.y - crop.y) * ratio,
  });
}

/** The crop with the image moved by (dx, dy) frame units. */
export function moveCrop(
  image: ImageSize,
  crop: Crop,
  dx: number,
  dy: number,
): Crop {
  return clampCrop(image, { ...crop, x: crop.x + dx, y: crop.y + dy });
}

/**
 * The part of the image inside the frame, in image pixels: the source
 * rectangle to draw into the saved icon.
 */
export function sourceRect(image: ImageSize, crop: Crop) {
  const size = scaledSize(image, crop.zoom);
  // Image pixels per frame unit.
  const scale = image.width / size.width;
  return {
    x: (0 - crop.x) * scale,
    y: (0 - crop.y) * scale,
    side: scale,
  };
}
