/** Characters a file name may not have on Windows, and control characters. */
const UNSAFE = /[\\/:*?"<>|\u0000-\u001f]/g;

/** The longest part of the name taken from the chosen file. */
const MAX_BASE_LENGTH = 50;

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * The saved icon's file name: the chosen file's name, then "x-icon" and
 * the time of saving as month, day, hour, minute and second in the
 * viewer's time zone, such as "selfie-x-icon-1205193012.png". Saving again
 * gives a new name, and the names of one image sort in the order they were
 * saved within a year. Without a usable name, it starts with "x-icon".
 */
export function iconFileName(sourceName: string, savedAt: Date): string {
  const base = sourceName
    .replace(/\.[^.]*$/, "")
    .replace(UNSAFE, "_")
    .trim()
    .slice(0, MAX_BASE_LENGTH)
    .trim();
  const time = [
    savedAt.getMonth() + 1,
    savedAt.getDate(),
    savedAt.getHours(),
    savedAt.getMinutes(),
    savedAt.getSeconds(),
  ]
    .map(pad)
    .join("");
  return `${base ? `${base}-` : ""}x-icon-${time}.png`;
}
