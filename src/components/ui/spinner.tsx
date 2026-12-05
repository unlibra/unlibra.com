/** The ring's radius and width in a 24-unit box, and its circumference. */
const RADIUS = 9;
const STROKE = 3;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** The arc covers this part of the ring. */
const ARC = 0.375;

/**
 * A loading indicator: an arc turning on a faint ring, in one gray. It is a
 * live region, and `label` is what assistive technology reads. Under reduced
 * motion the arc stands still (DESIGN.md 5.6).
 */
export function Spinner({
  label,
  className = "size-6",
}: {
  label: string;
  /** Sets the size; the color is the gray below unless overridden. */
  className?: string;
}) {
  return (
    <span
      role="status"
      className={`inline-block text-gray-900 dark:text-gray-100 ${className}`}
    >
      <span className="sr-only">{label}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinecap="round"
        className="size-full animate-[spin_0.525s_linear_infinite] motion-reduce:animate-none"
      >
        <circle cx="12" cy="12" r={RADIUS} opacity={0.2} />
        <circle
          cx="12"
          cy="12"
          r={RADIUS}
          strokeDasharray={`${CIRCUMFERENCE * ARC} ${CIRCUMFERENCE}`}
        />
      </svg>
    </span>
  );
}
