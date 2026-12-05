import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import { FullPageDropZone } from "@/components/ui/full-page-drop-zone";
import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowRight,
  IconArrowUp,
  IconPlus,
  IconRefresh,
  IconShieldCheck,
} from "@/components/ui/icons";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/components/ui/toast";
import { TogglePill } from "@/components/ui/toggle-pill";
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

import {
  MAX_ZOOM,
  MIN_ZOOM,
  initialCrop,
  moveCrop,
  zoomCrop,
  type Crop,
} from "./crop";
import type { Picture } from "./cropped-image";
import { IconEditor } from "./icon-editor";
import { renderIcon } from "./render";
import { ProfilePreview, type XTheme } from "./x-preview";

const ACCEPTED_IMAGE_TYPES =
  "image/png, image/jpeg, image/webp, image/svg+xml, image/gif, image/avif, image/tiff, image/bmp";
const HEIC_TYPES = "image/heic, image/heif";

/** Frame units moved by one press of a move button. */
const BUTTON_STEP = 0.02;

const DOWNLOAD_NAME = "x-icon.png";

/** X's limits on the length of a display name and a username. */
const NAME_MAX_LENGTH = 50;
const HANDLE_MAX_LENGTH = 15;

/** A text field: the box around the input, with a ring on focus. */
const TEXT_FIELD =
  "dark:bg-atom-one-dark-light focus-within:ring-primary flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base transition-colors focus-within:border-transparent focus-within:ring-2 dark:border-gray-600";
const TEXT_INPUT = "min-w-0 flex-1 bg-transparent outline-hidden";

/** Island entry: the tool body of the X icon preview page. */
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
      // The same file can be chosen again after a reset.
      e.target.value = "";
    },
    [handleFileSelect],
  );

  const move = (dx: number, dy: number) => {
    setCrop((c) => moveCrop(imageSize, c, dx, dy));
  };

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

  return (
    <FullPageDropZone onFileDrop={handleFileSelect} accept={accept}>
      <div className="mb-8 flex flex-col gap-12 lg:flex-row">
        <div className="flex-1 space-y-8">
          <div className="space-y-2">
            <h2 className="block text-base font-semibold">
              {common.selectImage}
            </h2>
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
              className="bg-primary hover:bg-primary-dark focus-visible:outline-primary flex items-center gap-2 rounded-lg px-4 py-2.5 text-base font-medium text-white outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <IconPlus className="size-5 stroke-2" />
              {common.selectImage}
            </button>
            <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
              {t.uploadHint}
              <br />
              {common.dragDropAnywhere}
            </p>
            <div className="flex items-center gap-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 dark:border-sky-950 dark:bg-sky-950">
              <IconShieldCheck className="size-5 shrink-0" />
              <div className="text-sm leading-6">{common.privacyNotice}</div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-semibold">{t.adjust}</h2>
            <IconEditor picture={picture} crop={crop} setCrop={setCrop} />
            <Slider
              label={t.zoom}
              value={Math.round(crop.zoom * 100)}
              min={MIN_ZOOM * 100}
              max={MAX_ZOOM * 100}
              unit="%"
              onChange={(percent) =>
                setCrop((c) => zoomCrop(imageSize, c, percent / 100))
              }
            />
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 text-base font-medium">{t.move}</span>
              <MoveButton
                label={t.moveLeft}
                onClick={() => move(-BUTTON_STEP, 0)}
              >
                <IconArrowLeft className="size-5" />
              </MoveButton>
              <MoveButton
                label={t.moveUp}
                onClick={() => move(0, -BUTTON_STEP)}
              >
                <IconArrowUp className="size-5" />
              </MoveButton>
              <MoveButton
                label={t.moveDown}
                onClick={() => move(0, BUTTON_STEP)}
              >
                <IconArrowDown className="size-5" />
              </MoveButton>
              <MoveButton
                label={t.moveRight}
                onClick={() => move(BUTTON_STEP, 0)}
              >
                <IconArrowRight className="size-5" />
              </MoveButton>
              <button
                type="button"
                onClick={() => setCrop(initialCrop(imageSize))}
                className="focus-visible:outline-primary ml-auto flex h-11 items-center gap-2 rounded-lg px-3 text-base font-medium outline-hidden transition-colors hover:bg-gray-100 focus-visible:outline-2 dark:hover:bg-gray-700"
              >
                <IconRefresh className="size-5" />
                {t.reset}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!loaded || isSaving}
              className="dark:disabled:bg-atom-one-dark-light rounded-full bg-amber-500 px-8 py-3 font-medium text-white outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 enabled:hover:bg-amber-600 disabled:bg-gray-300 disabled:text-gray-500 dark:bg-amber-600 dark:enabled:hover:bg-amber-500"
            >
              {common.download}
            </button>
            <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
              {t.downloadHint}
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-semibold">{common.preview}</h2>
            <div role="group" aria-label={t.theme} className="flex gap-2">
              {(["light", "dark"] as const).map((value) => (
                <TogglePill
                  key={value}
                  pressed={theme === value}
                  onClick={() => setChosenTheme(value)}
                >
                  {t[value]}
                </TogglePill>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor={nameId} className="block text-base font-medium">
                {t.name}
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
            <div className="space-y-2">
              <label htmlFor={handleId} className="block text-base font-medium">
                {t.handle}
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
          <ProfilePreview
            picture={picture}
            crop={crop}
            theme={theme}
            name={name}
            handle={handle}
          />
        </div>
      </div>
    </FullPageDropZone>
  );
}

function MoveButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="focus-visible:outline-primary flex size-11 items-center justify-center rounded-lg bg-gray-200 outline-hidden transition-colors hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-gray-700 dark:hover:bg-gray-600"
    >
      {children}
    </button>
  );
}
