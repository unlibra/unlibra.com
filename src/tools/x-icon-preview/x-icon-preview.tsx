import "./zoom-slider.css";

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
import { CroppedImage, type Picture } from "./cropped-image";
import { IconEditor } from "./icon-editor";
import { renderIcon } from "./render";
import { ProfilePreview, type XTheme } from "./x-preview";

const ACCEPTED_IMAGE_TYPES =
  "image/png, image/jpeg, image/webp, image/svg+xml, image/gif, image/avif, image/tiff, image/bmp";
const HEIC_TYPES = "image/heic, image/heif";

const DOWNLOAD_NAME = "x-icon.png";

/** X's limits on the length of a display name and a username. */
const NAME_MAX_LENGTH = 50;
const HANDLE_MAX_LENGTH = 15;

/**
 * The history: how long the image and its crop must stay unchanged to be
 * kept, and how many are kept (the oldest goes first).
 */
const HISTORY_DELAY_MS = 600;
const HISTORY_LENGTH = 8;

/** A text field: the box around the input, with a ring on focus. */
const TEXT_FIELD =
  "dark:bg-atom-one-dark-light focus-within:ring-primary flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base transition-colors focus-within:border-transparent focus-within:ring-2 dark:border-gray-600";
const TEXT_INPUT = "min-w-0 flex-1 bg-transparent outline-hidden";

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
type Loaded = { image: HTMLImageElement; picture: Picture } | null;

/**
 * One state of the history. It lives in memory only: nothing is stored in
 * the browser, so the history is gone when the page is closed or reloaded.
 */
type Entry = { id: number; loaded: Loaded; crop: Crop };

const sameCrop = (a: Crop, b: Crop) =>
  Math.abs(a.zoom - b.zoom) < 1e-6 &&
  Math.abs(a.x - b.x) < 1e-6 &&
  Math.abs(a.y - b.y) < 1e-6;

function XIconPreview({ sample }: { sample: Picture }) {
  const { common, xIconPreview: t } = useMessages();
  const toast = useToast();
  const isDark = useIsDark();
  const [loaded, setLoaded] = useState<Loaded>(null);
  const [crop, setCrop] = useState<Crop>(() => initialCrop(sample.size));
  const [history, setHistory] = useState<Entry[]>([]);
  const nextId = useRef(0);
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
  const isCurrent = (entry: Entry) =>
    entry.loaded === loaded && sameCrop(entry.crop, crop);

  useEffect(() => {
    setIsHeicSupport(getHeicSupport());
  }, []);

  // A state that stays unchanged for a moment is added to the history,
  // unless it is in the history already (such as one chosen from it).
  useEffect(() => {
    const timer = setTimeout(() => {
      setHistory((entries) => {
        if (entries.some((e) => e.loaded === loaded && sameCrop(e.crop, crop)))
          return entries;
        const entry = { id: nextId.current++, loaded, crop };
        return [...entries, entry].slice(-HISTORY_LENGTH);
      });
    }, HISTORY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [loaded, crop]);

  // An image's object URL lives while the image is shown or in the history.
  const urls = useRef(new Set<string>());
  useEffect(() => {
    if (loaded) urls.current.add(loaded.picture.src);
    const used = new Set(
      [loaded, ...history.map((e) => e.loaded)].flatMap((l) =>
        l ? [l.picture.src] : [],
      ),
    );
    for (const url of urls.current) {
      if (!used.has(url)) {
        URL.revokeObjectURL(url);
        urls.current.delete(url);
      }
    }
  }, [loaded, history]);
  useEffect(() => {
    const all = urls.current;
    return () => {
      for (const url of all) URL.revokeObjectURL(url);
    };
  }, []);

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
              <input
                type="range"
                aria-label={t.zoom}
                aria-valuetext={`${zoomPercent}%`}
                min={MIN_ZOOM * 100}
                max={MAX_ZOOM * 100}
                value={zoomPercent}
                onChange={(e) =>
                  setCrop((c) =>
                    zoomCrop(imageSize, c, Number(e.target.value) / 100),
                  )
                }
                className="xp-zoom w-full cursor-pointer outline-hidden"
              />
            }
          />

          {history.length > 1 && (
            <div className="space-y-2">
              <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
                {t.history}
              </p>
              <ol className="flex flex-wrap gap-1">
                {history.map((entry, i) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      aria-label={t.historyItem.replace("{n}", String(i + 1))}
                      aria-pressed={isCurrent(entry)}
                      onClick={() => {
                        setLoaded(entry.loaded);
                        setCrop(entry.crop);
                      }}
                      className="group focus-visible:outline-primary flex size-11 items-center justify-center rounded-full outline-hidden focus-visible:outline-2"
                    >
                      <span className="relative size-9 overflow-hidden rounded-full bg-gray-200 ring-2 ring-transparent ring-offset-2 ring-offset-white transition-shadow group-hover:ring-gray-300 group-aria-pressed:ring-(--color-primary) dark:bg-gray-700 dark:ring-offset-gray-800 dark:group-hover:ring-gray-600">
                        <CroppedImage
                          picture={entry.loaded?.picture ?? sample}
                          crop={entry.crop}
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}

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
        </section>

        <section aria-labelledby={previewHeadingId} className="relative">
          <h2 id={previewHeadingId} className="sr-only">
            {t.previewHeading}
          </h2>
          <ProfilePreview
            picture={picture}
            crop={crop}
            theme={theme}
            name={name}
            handle={handle}
          />
          {/* Over the preview's header image, outside the copy of X (which
              is one image for assistive technology). Each button is 32px
              high; ::before makes its target 44px (DESIGN.md 5.4). */}
          <div
            role="group"
            aria-label={t.theme}
            className="absolute top-3 right-3 flex rounded-full bg-black/50 p-0.5 backdrop-blur-sm"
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
