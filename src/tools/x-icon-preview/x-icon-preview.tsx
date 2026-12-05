import "@/components/ui/slider.css";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from "react";

import { FullPageDropZone } from "@/components/ui/full-page-drop-zone";
import {
  IconMinus,
  IconMoon,
  IconPhoto,
  IconPlus,
  IconRefresh,
  IconShieldCheck,
  IconSun,
} from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { useIsDark } from "@/components/ui/use-is-dark";
import { useMessages } from "@/tools/i18n";
import { validateImageFile } from "@/tools/lib/file";
import {
  downloadBlob,
  getHeicSupport,
  loadImageFromFile,
} from "@/tools/lib/image";
import type { ToolLocale } from "@/tools/messages";
import { ToolRoot } from "@/tools/tool-root";

import { MAX_ZOOM, MIN_ZOOM, initialCrop, zoomCrop, type Crop } from "./crop";
import type { Picture } from "./cropped-image";
import { IconEditor } from "./icon-editor";
import { renderIcon } from "./render";
import { ProfilePreview, type XTheme } from "./x-preview";

const ACCEPTED_IMAGE_TYPES =
  "image/png, image/jpeg, image/webp, image/svg+xml, image/gif, image/avif, image/tiff, image/bmp";
const HEIC_TYPES = "image/heic, image/heif";

/** Zoom factor of one press of the zoom buttons. */
const BUTTON_ZOOM = 1.25;

const DOWNLOAD_NAME = "x-icon.png";

/** X's limits on the length of a display name and a username. */
const NAME_MAX_LENGTH = 50;
const HANDLE_MAX_LENGTH = 15;

/** A text field: the box around the input, with a ring on focus. */
const TEXT_FIELD =
  "dark:bg-atom-one-dark-light focus-within:ring-primary flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base transition-colors focus-within:border-transparent focus-within:ring-2 dark:border-gray-600";
const TEXT_INPUT = "min-w-0 flex-1 bg-transparent outline-hidden";

/** A 44px round button with an icon only (its name in aria-label). */
const ICON_BUTTON =
  "focus-visible:outline-primary flex size-11 shrink-0 items-center justify-center rounded-full text-gray-600 outline-hidden transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white";

/** The two buttons under the editor, 48px high and side by side. */
const ACTION_BUTTON =
  "flex h-12 items-center justify-center gap-2 rounded-full px-4 text-base whitespace-nowrap font-medium outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Island entry: the X icon preview, below the page's title. */
export default function XIconPreviewIsland({
  locale,
  sample,
}: {
  locale: ToolLocale;
  /**
   * Shown until an image is chosen. It can be adjusted but not saved. The
   * page passes it, as code in src/tools may not import the image (LICENSE).
   */
  sample: Picture;
}) {
  return (
    <ToolRoot locale={locale}>
      <XIconPreview sample={sample} />
    </ToolRoot>
  );
}

type Loaded = { image: HTMLImageElement; picture: Picture };

function XIconPreview({ sample }: { sample: Picture }) {
  const { common, xIconPreview: t } = useMessages();
  const toast = useToast();
  const isDark = useIsDark();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [crop, setCrop] = useState<Crop>(() => initialCrop(sample.size));
  // Follows the site's theme until a theme is chosen here.
  const [chosenTheme, setChosenTheme] = useState<XTheme | null>(null);
  const [name, setName] = useState(t.dummy.name);
  const [handle, setHandle] = useState(t.dummy.handle);
  const editorHeadingId = useId();
  const previewHeadingId = useId();
  const nameId = useId();
  const handleId = useId();
  const [isSaving, setIsSaving] = useState(false);
  const [isHeicSupport, setIsHeicSupport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const theme: XTheme = chosenTheme ?? (isDark ? "dark" : "light");
  const picture = loaded?.picture ?? sample;
  const imageSize = picture.size;

  useEffect(() => {
    setIsHeicSupport(getHeicSupport());
  }, []);

  // The object URL lives as long as its image is shown.
  useEffect(() => {
    if (!loaded) return;
    const url = loaded.picture.src;
    return () => URL.revokeObjectURL(url);
  }, [loaded]);

  const handleFileSelect = useCallback(
    async (file: File) => {
      const error = await validateImageFile(file, common.fileErrors, {
        maxSize: 10 * 1024 * 1024,
        maxDimensions: { width: 8192, height: 8192 },
      });
      if (error) {
        toast.error(error);
        return;
      }
      try {
        const image = await loadImageFromFile(file);
        const size = { width: image.naturalWidth, height: image.naturalHeight };
        setLoaded({
          image,
          picture: { src: URL.createObjectURL(file), size },
        });
        setCrop(initialCrop(size));
      } catch (err) {
        toast.error(t.errors.imageLoadFailed);
        console.error(err);
      }
    },
    [common, toast, t],
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelect(file);
      // The same file can be chosen again.
      e.target.value = "";
    },
    [handleFileSelect],
  );

  const zoomTo = (zoom: number) => setCrop((c) => zoomCrop(imageSize, c, zoom));

  const handleDownload = useCallback(async () => {
    if (!loaded) return;
    setIsSaving(true);
    try {
      downloadBlob(await renderIcon(loaded.image, crop), DOWNLOAD_NAME);
    } catch (err) {
      toast.error(t.errors.saveFailed);
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  }, [loaded, crop, toast, t]);

  const accept = isHeicSupport
    ? `${ACCEPTED_IMAGE_TYPES}, ${HEIC_TYPES}`
    : ACCEPTED_IMAGE_TYPES;
  const zoomPercent = Math.round(crop.zoom * 100);
  const fill = ((crop.zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100;

  return (
    <FullPageDropZone onFileDrop={handleFileSelect} accept={accept}>
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-16">
        <section
          aria-labelledby={editorHeadingId}
          className="mx-auto w-full max-w-sm space-y-6 lg:sticky lg:top-24"
        >
          <h2 id={editorHeadingId} className="sr-only">
            {t.editorHeading}
          </h2>
          <IconEditor picture={picture} crop={crop} setCrop={setCrop} />

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={t.zoomOut}
              title={t.zoomOut}
              disabled={crop.zoom <= MIN_ZOOM}
              onClick={() => zoomTo(crop.zoom / BUTTON_ZOOM)}
              className={ICON_BUTTON}
            >
              <IconMinus className="size-5" />
            </button>
            <input
              type="range"
              aria-label={t.zoom}
              aria-valuetext={`${zoomPercent}%`}
              min={MIN_ZOOM * 100}
              max={MAX_ZOOM * 100}
              value={zoomPercent}
              onChange={(e) => zoomTo(Number(e.target.value) / 100)}
              // The track is drawn in slider.css from these.
              style={
                {
                  "--slider-fill": `${fill}%`,
                  "--slider-track": isDark
                    ? "rgb(75, 85, 99)"
                    : "rgb(226, 232, 240)",
                } as CSSProperties
              }
              className="ui-slider h-11 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent outline-hidden"
            />
            <button
              type="button"
              aria-label={t.zoomIn}
              title={t.zoomIn}
              disabled={crop.zoom >= MAX_ZOOM}
              onClick={() => zoomTo(crop.zoom * BUTTON_ZOOM)}
              className={ICON_BUTTON}
            >
              <IconPlus className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t.reset}
              title={t.reset}
              onClick={() => setCrop(initialCrop(imageSize))}
              className={ICON_BUTTON}
            >
              <IconRefresh className="size-5" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept={accept}
                onChange={handleInputChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`${ACTION_BUTTON} flex-[3] ${
                  loaded
                    ? "border border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-white/10"
                    : "bg-primary hover:bg-primary-dark text-white"
                }`}
              >
                <IconPhoto className="size-5" />
                {t.chooseImage}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!loaded || isSaving}
                className={`${ACTION_BUTTON} bg-primary enabled:hover:bg-primary-dark flex-[2] text-white disabled:bg-gray-200 disabled:text-gray-500 dark:disabled:bg-gray-700 dark:disabled:text-gray-400`}
              >
                {t.save}
              </button>
            </div>
            <p className="text-center text-sm leading-6 text-gray-600 dark:text-gray-400">
              {loaded ? t.saveNote : t.sampleNote}
            </p>
          </div>
        </section>

        <section aria-labelledby={previewHeadingId} className="space-y-6">
          <div className="flex flex-wrap items-end gap-4">
            <h2 id={previewHeadingId} className="sr-only">
              {t.previewHeading}
            </h2>
            <div className="grid min-w-0 flex-1 basis-72 grid-cols-2 gap-3">
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={nameId}
                  className="block text-sm leading-6 text-gray-600 dark:text-gray-400"
                >
                  {t.nameLabel}
                </label>
                <span className={TEXT_FIELD}>
                  <input
                    id={nameId}
                    type="text"
                    value={name}
                    maxLength={NAME_MAX_LENGTH}
                    onChange={(e) => setName(e.target.value)}
                    className={TEXT_INPUT}
                  />
                </span>
              </div>
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={handleId}
                  className="block text-sm leading-6 text-gray-600 dark:text-gray-400"
                >
                  {t.handleLabel}
                </label>
                <span className={TEXT_FIELD}>
                  <span
                    aria-hidden="true"
                    className="text-gray-600 dark:text-gray-400"
                  >
                    @
                  </span>
                  <input
                    id={handleId}
                    type="text"
                    value={handle}
                    maxLength={HANDLE_MAX_LENGTH}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(e) => setHandle(e.target.value)}
                    className={TEXT_INPUT}
                  />
                </span>
              </div>
            </div>
            <div
              role="group"
              aria-label={t.theme}
              className="flex rounded-full bg-gray-100 p-1 dark:bg-white/10"
            >
              {(
                [
                  ["light", IconSun],
                  ["dark", IconMoon],
                ] as const
              ).map(([value, Icon]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={theme === value}
                  aria-label={t[value]}
                  title={t[value]}
                  onClick={() => setChosenTheme(value)}
                  className="focus-visible:outline-primary flex size-11 items-center justify-center rounded-full text-gray-600 outline-hidden transition-colors hover:text-gray-900 focus-visible:outline-2 aria-pressed:bg-white aria-pressed:text-gray-900 aria-pressed:shadow-sm dark:text-gray-400 dark:hover:text-white dark:aria-pressed:bg-gray-700 dark:aria-pressed:text-white"
                >
                  <Icon className="size-5" />
                </button>
              ))}
            </div>
          </div>
          <ProfilePreview
            picture={picture}
            crop={crop}
            theme={theme}
            name={name}
            handle={handle}
          />
          <p className="flex items-center justify-center gap-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
            <IconShieldCheck className="size-4 shrink-0" />
            {t.privacy}
          </p>
        </section>
      </div>
    </FullPageDropZone>
  );
}
