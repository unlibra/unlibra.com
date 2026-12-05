import {
  useEffect,
  useId,
  useRef,
  type Dispatch,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type SetStateAction,
} from "react";

import { useMessages } from "@/tools/i18n";

import { moveCrop, zoomCrop, type Crop } from "./crop";
import { CroppedImage, type Picture } from "./cropped-image";

/** Frame units moved by an arrow key (with Shift: KEY_STEP_LARGE). */
const KEY_STEP = 0.01;
const KEY_STEP_LARGE = 0.05;
/** Zoom factor of one + or - key press. */
const KEY_ZOOM = 1.1;
/**
 * Zoom per pixel of wheel scrolling: about 5% for one notch of a mouse
 * wheel (100px).
 */
const WHEEL_ZOOM = 0.0005;

/**
 * Where the frame sits in the editor, in percent of the editor's side, the
 * same on every edge. The image outside the frame stays visible, dimmed.
 * The band below the frame holds the `footer` (the zoom slider).
 */
const FRAME_INSET = { top: 12, right: 12, bottom: 12, left: 12 };

type Point = { x: number; y: number };

/**
 * The square editor: the image under a square frame with the circle that X
 * shows. Dragging moves the image, the wheel and a pinch zoom it.
 */
export function IconEditor({
  picture,
  crop,
  setCrop,
  footer,
}: {
  picture: Picture;
  crop: Crop;
  setCrop: Dispatch<SetStateAction<Crop>>;
  /**
   * Shown in the band below the frame. It is not inside the editor, so its
   * pointer and key events do not move the image.
   */
  footer: ReactNode;
}) {
  const { xIconPreview: t } = useMessages();
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const hintId = useId();
  const imageSize = picture.size;

  /** A point of the page in frame units, and the frame's side in pixels. */
  const toFrame = (clientX: number, clientY: number) => {
    const rect = frameRef.current!.getBoundingClientRect();
    return {
      point: {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      },
      side: rect.width,
    };
  };

  // React's wheel listener is passive, so the page would scroll as well.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    // Around the frame's center, wherever the pointer is.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setCrop((c) =>
        zoomCrop(imageSize, c, c.zoom * Math.exp(-e.deltaY * WHEEL_ZOOM)),
      );
    };
    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => frame.removeEventListener("wheel", onWheel);
  }, [imageSize, setCrop]);

  // Safari on iPhone may still scroll or zoom the page under touch-action:
  // none, and then cancels the pointers. Cancelling the touches and its
  // gesture events keeps a drag and a pinch on the image.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const prevent = (e: Event) => e.preventDefault();
    const events = ["touchstart", "touchmove", "gesturestart", "gesturechange"];
    for (const type of events) {
      frame.addEventListener(type, prevent, { passive: false });
    }
    return () => {
      for (const type of events) frame.removeEventListener(type, prevent);
    };
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const map = pointers.current;
    const previous = map.get(e.pointerId);
    if (!previous) return;
    const current = { x: e.clientX, y: e.clientY };

    if (map.size === 1) {
      const { side } = toFrame(0, 0);
      const dx = (current.x - previous.x) / side;
      const dy = (current.y - previous.y) / side;
      setCrop((c) => moveCrop(imageSize, c, dx, dy));
    } else if (map.size === 2) {
      // Pinch: zoom by the change of the distance, around the midpoint.
      const other = [...map.entries()].find(([id]) => id !== e.pointerId)![1];
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      const after = Math.hypot(current.x - other.x, current.y - other.y);
      if (before > 0) {
        const { point } = toFrame(
          (current.x + other.x) / 2,
          (current.y + other.y) / 2,
        );
        setCrop((c) =>
          zoomCrop(imageSize, c, (c.zoom * after) / before, point),
        );
      }
    }
    map.set(e.pointerId, current);
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      setCrop((c) => moveCrop(imageSize, c, move[0], move[1]));
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setCrop((c) => zoomCrop(imageSize, c, c.zoom * KEY_ZOOM));
    } else if (e.key === "-") {
      e.preventDefault();
      setCrop((c) => zoomCrop(imageSize, c, c.zoom / KEY_ZOOM));
    }
  };

  const inset = `${FRAME_INSET.top}% ${FRAME_INSET.right}% ${FRAME_INSET.bottom}% ${FRAME_INSET.left}%`;

  return (
    <div className="space-y-2">
      <div className="relative mx-auto w-full max-w-sm">
        {/* Only the frame takes pointers: on a phone the editor fills the
            screen's width, and the band around the frame scrolls the page. */}
        <div className="bg-atom-one-dark-light relative aspect-square w-full overflow-hidden rounded-2xl select-none">
          <div
            ref={frameRef}
            role="application"
            aria-label={t.editorLabel}
            aria-describedby={hintId}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
            className="focus-visible:outline-primary absolute cursor-grab touch-none outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
            style={{ inset }}
          >
            <CroppedImage picture={picture} crop={crop} />
            {/* Outside the frame: dimmed more than the corners. */}
            <div className="pointer-events-none absolute inset-0 shadow-[0_0_0_9999px_rgb(0_0_0/0.6)] outline outline-white/70" />
            {/* The circle X shows: the corners of the frame dimmed. */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgb(0_0_0/0.4)] outline outline-white" />
            </div>
          </div>
        </div>
        <div
          className="absolute flex items-center"
          style={{
            left: `${FRAME_INSET.left}%`,
            right: `${FRAME_INSET.right}%`,
            bottom: 0,
            height: `${FRAME_INSET.bottom}%`,
          }}
        >
          {footer}
        </div>
      </div>
      <p
        id={hintId}
        className="mx-auto max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-400"
      >
        {t.editorHint}
      </p>
    </div>
  );
}
