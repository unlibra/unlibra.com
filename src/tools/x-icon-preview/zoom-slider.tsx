import "./zoom-slider.css";

import { useRef, type PointerEvent } from "react";

/** The knob's width in pixels (zoom-slider.css): the track ends half a knob in. */
const THUMB = 20;

/**
 * The zoom slider. The whole band, 44px high and as wide as the frame, takes
 * a press and a drag: Safari on iPhone moves a native range only from its
 * knob, which is 20px (DESIGN.md 5.4). The range input keeps the keyboard
 * and assistive technology.
 */
export function ZoomSlider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const valueAt = (clientX: number, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    const ratio = (clientX - rect.left - THUMB / 2) / (rect.width - THUMB);
    const clamped = Math.min(1, Math.max(0, ratio));
    return Math.round(min + clamped * (max - min));
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    inputRef.current?.focus({ preventScroll: true });
    onChange(valueAt(e.clientX, e.currentTarget));
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    onChange(valueAt(e.clientX, e.currentTarget));
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      className="flex h-11 w-full cursor-pointer touch-none items-center select-none"
    >
      <input
        ref={inputRef}
        type="range"
        aria-label={label}
        aria-valuetext={`${value}%`}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="xp-zoom pointer-events-none w-full outline-hidden"
      />
    </div>
  );
}
