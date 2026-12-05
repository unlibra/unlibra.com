import { scaledSize, type Crop, type ImageSize } from "./crop";

export type Picture = { src: string; size: ImageSize };

/**
 * The image placed as the crop says, filling its parent: the parent is the
 * frame. Lengths are percentages of the frame, so one crop draws the same at
 * every size. The parent clips it (or not, in the editor).
 */
export function CroppedImage({
  picture,
  crop,
}: {
  picture: Picture;
  crop: Crop;
}) {
  const size = scaledSize(picture.size, crop.zoom);
  return (
    <img
      src={picture.src}
      alt=""
      draggable={false}
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        left: `${crop.x * 100}%`,
        top: `${crop.y * 100}%`,
        width: `${size.width * 100}%`,
        height: `${size.height * 100}%`,
      }}
    />
  );
}
