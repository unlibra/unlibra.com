import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import { FullPageDropZone } from "@/components/ui/full-page-drop-zone";
import {
  IconDownload,
  IconMoon,
  IconPhoto,
  IconSun,
} from "@/components/ui/icons";
import { Spinner } from "@/components/ui/spinner";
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
import { iconFileName } from "./file-name";
import { IconEditor } from "./icon-editor";
import { renderIcon } from "./render";
import { ProfilePreview, type XTheme } from "./x-preview";
import { ZoomSlider } from "./zoom-slider";

const ACCEPTED_IMAGE_TYPES =
  "image/png, image/jpeg, image/webp, image/svg+xml, image/gif, image/avif, image/tiff, image/bmp";
const HEIC_TYPES = "image/heic, image/heif";

/** X's limits on the length of a display name and a username. */
const NAME_MAX_LENGTH = 50;
const HANDLE_MAX_LENGTH = 15;

/** A text field: the box around the input, with a ring on focus. */
const TEXT_FIELD =
  "dark:bg-atom-one-dark-light focus-within:ring-primary flex overflow-hidden rounded-lg border border-gray-300 bg-white text-base transition-colors focus-within:border-transparent focus-within:ring-2 dark:border-gray-600";
const TEXT_INPUT = "min-w-0 flex-1 bg-transparent px-3 py-2 outline-hidden";

/** The two buttons under the editor, 48px high and the same width. */
const ACTION_BUTTON =
  "flex h-12 flex-1 basis-0 items-center justify-center gap-2 rounded-full px-3 text-base font-medium whitespace-nowrap outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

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

/** A chosen image. The sample is `null`: it is shown, but not saved. */
type Loaded = {
  image: HTMLImageElement;
  picture: Picture;
  /** The chosen file's name, for the saved file's. */
  name: string;
} | null;

function XIconPreview({ sample }: { sample: Picture }) {
  const { common, xIconPreview: t } = useMessages();
  const toast = useToast();
  const isDark = useIsDark();
  const [loaded, setLoaded] = useState<Loaded>(null);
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
  // The site's theme is known only once mounted (useIsDark). Until then the
  // preview waits, so it does not flash in the light theme.
  const [isMounted, setIsMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const theme: XTheme = chosenTheme ?? (isDark ? "dark" : "light");
  const picture = loaded?.picture ?? sample;
  const imageSize = picture.size;

  useEffect(() => {
    setIsHeicSupport(getHeicSupport());
    setIsMounted(true);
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
          name: file.name,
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

  const handleDownload = useCallback(async () => {
    if (!loaded) return;
    setIsSaving(true);
    try {
      downloadBlob(
        await renderIcon(loaded.image, crop),
        iconFileName(loaded.name, new Date()),
      );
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
          <IconEditor
            picture={picture}
            crop={crop}
            setCrop={setCrop}
            footer={
              <ZoomSlider
                label={t.zoom}
                min={MIN_ZOOM * 100}
                max={MAX_ZOOM * 100}
                value={zoomPercent}
                onChange={(value) =>
                  setCrop((c) => zoomCrop(imageSize, c, value / 100))
                }
              />
            }
          />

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
                className={`${ACTION_BUTTON} ${
                  loaded
                    ? "border border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-white/10"
                    : "bg-primary hover:bg-primary-dark text-white"
                }`}
              >
                <IconPhoto className="size-5 shrink-0" />
                {t.chooseImage}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!loaded || isSaving}
                className={`${ACTION_BUTTON} bg-primary enabled:hover:bg-primary-dark text-white disabled:bg-gray-200 disabled:text-gray-500 dark:disabled:bg-gray-700 dark:disabled:text-gray-400`}
              >
                <IconDownload className="size-5 shrink-0" />
                {t.save}
              </button>
            </div>
            <p className="text-center text-sm leading-6 text-gray-600 dark:text-gray-400">
              {t.privacy}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                {/* Not part of the input: set apart on a gray ground. */}
                <span
                  aria-hidden="true"
                  className="flex items-center border-r border-gray-300 bg-gray-100 px-3 text-gray-600 select-none dark:border-gray-600 dark:bg-white/10 dark:text-gray-400"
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
        </section>

        {/* On phones the preview runs to the screen's edges, as X does. */}
        <section
          aria-labelledby={previewHeadingId}
          className="relative max-sm:-mx-4"
        >
          <h2 id={previewHeadingId} className="sr-only">
            {t.previewHeading}
          </h2>
          {/* Laid out while it waits, so nothing below it moves. */}
          <div className={isMounted ? undefined : "invisible"}>
            <ProfilePreview
              onAvatarClick={() => fileInputRef.current?.click()}
              picture={picture}
              crop={crop}
              theme={theme}
              name={name}
              handle={handle}
            />
          </div>
          {!isMounted && (
            <div className="absolute inset-0 flex justify-center rounded-2xl border border-gray-200 bg-gray-50 pt-24 max-sm:rounded-none max-sm:border-x-0 dark:border-gray-700 dark:bg-white/5">
              <Spinner label={t.previewLoading} />
            </div>
          )}
          {/* Over the preview's header image, outside the copy of X (which
              is one image for assistive technology). Each button is 32px
              high; ::before makes its target 44px (DESIGN.md 5.4). */}
          <div
            role="group"
            aria-label={t.theme}
            className={`absolute top-3 right-3 flex rounded-full bg-black/50 p-0.5 backdrop-blur-sm ${isMounted ? "" : "invisible"}`}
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
                className="relative flex h-8 w-11 items-center justify-center rounded-full text-white outline-hidden transition-colors before:absolute before:inset-x-0 before:-inset-y-1.5 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white aria-pressed:bg-white aria-pressed:text-gray-900"
              >
                <Icon className="size-[18px]" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </FullPageDropZone>
  );
}
