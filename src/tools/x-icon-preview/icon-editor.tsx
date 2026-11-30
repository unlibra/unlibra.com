import {
  useEffect,
  useId,
  useRef,
  type Dispatch,
  type KeyboardEvent,
  type PointerEvent,
  type SetStateAction,
} from "react";

import { IconPhoto } from "@/components/ui/icons";
import { useMessages } from "@/tools/i18n";

import { moveCrop, zoomCrop, type Crop } from "./crop";
import { CroppedImage, type Picture } from "./cropped-image";

/** Frame units moved by an arrow key (with Shift: KEY_STEP_LARGE). */
const KEY_STEP = 0.01;
const KEY_STEP_LARGE = 0.05;
/** Zoom factor of one + or - key press. */
const KEY_ZOOM = 1.1;
/** Zoom per pixel of wheel scrolling. */
const WHEEL_ZOOM = 0.002;

/**
 * Where the frame sits in the editor, as a fraction of the editor's side on
 * each edge. The image outside the frame stays visible, dimmed.
 */
const FRAME_INSET = 0.1;

type Point = { x: number; y: number };

/**
 * The square editor: the image under a square frame with the circle that X
 * shows. Dragging moves the image, the wheel and a pinch zoom it.
 */
export function IconEditor({
  picture,
  crop,
  setCrop,
}: {
  picture: Picture | null;
  crop: Crop;
  setCrop: Dispatch<SetStateAction<Crop>>;
}) {
  const { xIconPreview: t } = useMessages();
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const hintId = useId();
  const imageSize = picture?.size;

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
    const editor = frame?.parentElement;
    if (!editor || !imageSize) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = frame.getBoundingClientRect();
      const anchor = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
      setCrop((c) =>
        zoomCrop(
          imageSize,
          c,
          c.zoom * Math.exp(-e.deltaY * WHEEL_ZOOM),
          anchor,
        ),
      );
    };
    editor.addEventListener("wheel", onWheel, { passive: false });
    return () => editor.removeEventListener("wheel", onWheel);
  }, [imageSize, setCrop]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!imageSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const map = pointers.current;
    const previous = map.get(e.pointerId);
    if (!imageSize || !previous) return;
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
    if (!imageSize) return;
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

  const inset = `${FRAME_INSET * 100}%`;

  return (
    <div className="space-y-2">
      <div
        role={picture ? "application" : undefined}
        aria-label={picture ? t.editorLabel : undefined}
        aria-describedby={picture ? hintId : undefined}
        tabIndex={picture ? 0 : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        className={`focus-visible:outline-primary relative mx-auto aspect-square w-full max-w-sm touch-none overflow-hidden rounded-lg outline-hidden select-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
          picture
            ? "cursor-grab bg-gray-900 active:cursor-grabbing"
            : "dark:bg-atom-one-dark-light bg-gray-50"
        }`}
      >
        <div ref={frameRef} className="absolute" style={{ inset }}>
          {picture && (
            <>
              <CroppedImage picture={picture} crop={crop} />
              {/* Outside the frame: dimmed more than the corners. */}
              <div className="pointer-events-none absolute inset-0 shadow-[0_0_0_9999px_rgb(0_0_0/0.6)] outline outline-white/70" />
              {/* The circle X shows: the corners of the frame dimmed. */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgb(0_0_0/0.4)] outline outline-white" />
              </div>
            </>
          )}
        </div>
        {!picture && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-sm leading-6 text-gray-600 dark:text-gray-400">
            <IconPhoto className="mb-2 size-12" />
            <p>{t.editorPlaceholder.line1}</p>
            <p>{t.editorPlaceholder.line2}</p>
          </div>
        )}
      </div>
      {picture && (
        <p
          id={hintId}
          className="text-sm leading-6 text-gray-600 dark:text-gray-400"
        >
          {t.editorHint}
        </p>
      )}
    </div>
  );
}
