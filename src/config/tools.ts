import type { ImageMetadata } from "astro";
import faviconGeneratorIcon from "@/assets/tools/favicon-generator.svg";
import svgOptimizerIcon from "@/assets/tools/svg-optimizer.svg";
import passwordGeneratorIcon from "@/assets/tools/password-generator.svg";
import xIconPreviewIcon from "@/assets/tools/x-icon-preview.svg";
import type { Locale } from "@/config/locales";
import { localizedPath, paths, type SitePath } from "@/config/site";

/** Web tools served under /apps, in display order. */
export const toolIds = [
  "svg-optimizer",
  "favicon-generator",
  "password-generator",
  "x-icon-preview",
] as const;

export type ToolId = (typeof toolIds)[number];

/** Path of a tool page: `/apps/{tool}` (Japanese) or `/en/apps/{tool}`. */
export const toolPath = (id: ToolId, lang: Locale): SitePath =>
  localizedPath(`${paths.tools}/${id}`, lang);

/** Tool icons (square SVGs drawn on a colored circle). */
export const toolIcons: Record<ToolId, ImageMetadata> = {
  "favicon-generator": faviconGeneratorIcon,
  "svg-optimizer": svgOptimizerIcon,
  "password-generator": passwordGeneratorIcon,
  "x-icon-preview": xIconPreviewIcon,
};
