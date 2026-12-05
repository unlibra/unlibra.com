import type { CSSProperties, ReactNode } from "react";

import {
  IconBookmark,
  IconCalendar,
  IconChartBar,
  IconDots,
  IconHeart,
  IconMessageCircle,
  IconRepeat,
  IconUpload,
} from "@/components/ui/icons";
import { useMessages } from "@/tools/i18n";

import type { Crop } from "./crop";
import { CroppedImage, type Picture } from "./cropped-image";

export type XTheme = "light" | "dark";

/**
 * X's colors, measured on x.com (decision log x-icon-preview). The preview
 * copies X, so it does not use the site's colors.
 */
const themes: Record<XTheme, Record<string, string>> = {
  light: {
    "--xp-bg": "#fff",
    "--xp-text": "#000",
    "--xp-sub": "#666",
    "--xp-border": "rgb(0 0 0 / 0.15)",
    "--xp-divider": "rgb(0 0 0 / 0.06)",
    "--xp-banner": "#ebebeb",
    "--xp-blank": "#cfcfcf",
  },
  dark: {
    "--xp-bg": "#000",
    "--xp-text": "#fff",
    "--xp-sub": "#999",
    "--xp-border": "rgb(255 255 255 / 0.15)",
    "--xp-divider": "rgb(255 255 255 / 0.06)",
    "--xp-banner": "#262626",
    "--xp-blank": "#404040",
  },
};

/** X's font stack (system fonts), measured on x.com on Windows. */
const X_FONT =
  '"Segoe UI", Meiryo, system-ui, -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';

/** The frame of one preview: X's colors and font, read as one image. */
function Screen({
  theme,
  label,
  children,
}: {
  theme: XTheme;
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      // The site's type checks leave this copy of X out (DESIGN.md 9.5).
      data-x-copy
      className="@container overflow-hidden rounded-lg border border-gray-200 bg-(--xp-bg) text-[15px]/5 text-(--xp-text) dark:border-gray-700"
      style={{ ...themes[theme], fontFamily: X_FONT } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** The icon as X shows it: a circle. */
function Avatar({
  picture,
  crop,
  className,
}: {
  picture: Picture;
  crop: Crop;
  className: string;
}) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-(--xp-blank) ${className}`}
    >
      <CroppedImage picture={picture} crop={crop} />
    </div>
  );
}

export function ProfilePreview({
  picture,
  crop,
  theme,
}: {
  picture: Picture;
  crop: Crop;
  theme: XTheme;
}) {
  const { xIconPreview: t } = useMessages();
  const d = t.dummy;
  return (
    <Screen theme={theme} label={t.profileAlt}>
      <div className="aspect-3/1 bg-(--xp-banner)" />
      <div className="flex flex-col gap-3 px-4 pb-4 [--avatar:clamp(48px,25cqw,136px)]">
        {/* As on X: the avatar's upper half lies over the header. */}
        <div className="-mt-[calc(var(--avatar)/2)] size-(--avatar) rounded-full border-4 border-(--xp-bg) bg-(--xp-bg)">
          <Avatar picture={picture} crop={crop} className="size-full" />
        </div>
        <div>
          <p className="text-xl/6 font-bold">{d.name}</p>
          <p className="text-(--xp-sub)">@{d.handle}</p>
        </div>
        <p>{d.bio}</p>
        <p className="flex items-center gap-1 text-(--xp-sub)">
          <IconCalendar className="size-[18px]" />
          {d.joined}
        </p>
        <p className="flex gap-5 text-sm/4">
          <span>
            <b>123</b> <span className="text-(--xp-sub)">{d.following}</span>
          </span>
          <span>
            <b>456</b> <span className="text-(--xp-sub)">{d.followers}</span>
          </span>
        </p>
        <div className="flex gap-2 font-medium">
          <span className="flex h-10 flex-1 items-center justify-center rounded-full border border-(--xp-border)">
            {d.mention}
          </span>
          <span className="flex h-10 flex-1 items-center justify-center rounded-full bg-(--xp-text) text-(--xp-bg)">
            {d.follow}
          </span>
        </div>
      </div>
      <div className="flex border-b border-(--xp-border) font-medium text-(--xp-sub)">
        {[d.tabPosts, d.tabReplies, d.tabMedia].map((tab, i) => (
          <span
            key={tab}
            className={`relative flex-1 py-4 text-center ${
              i === 0 ? "text-(--xp-text)" : ""
            }`}
          >
            {tab}
            {i === 0 && (
              <span className="absolute bottom-0 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-(--xp-text)" />
            )}
          </span>
        ))}
      </div>
      <Post picture={picture} crop={crop} text={d.post1} time={d.post1Time} />
    </Screen>
  );
}

export function TimelinePreview({
  picture,
  crop,
  theme,
}: {
  picture: Picture;
  crop: Crop;
  theme: XTheme;
}) {
  const { xIconPreview: t } = useMessages();
  const d = t.dummy;
  return (
    <Screen theme={theme} label={t.timelineAlt}>
      <Post picture={picture} crop={crop} text={d.post1} time={d.post1Time} />
      <Post picture={picture} crop={crop} text={d.post2} time={d.post2Time} />
      <Post picture={picture} crop={crop} text={d.post3} time={d.post3Time} />
    </Screen>
  );
}

function Post({
  picture,
  crop,
  text,
  time,
}: {
  picture: Picture;
  crop: Crop;
  text: string;
  time: string;
}) {
  const { xIconPreview: t } = useMessages();
  const d = t.dummy;
  const actions = [
    [IconMessageCircle, "3"],
    [IconRepeat, "5"],
    [IconHeart, "24"],
    [IconChartBar, "1,024"],
  ] as const;
  return (
    <div className="flex gap-2 border-b border-(--xp-divider) px-4 py-3 last:border-b-0">
      <Avatar picture={picture} crop={crop} className="size-10" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 truncate">
              <span className="font-bold">{d.name}</span>{" "}
              <span className="text-(--xp-sub)">
                @{d.handle} · {time}
              </span>
            </p>
            <IconDots className="size-4 shrink-0 text-(--xp-sub)" />
          </div>
          <p>{text}</p>
        </div>
        <div className="flex items-center justify-between text-[13px]/4 text-(--xp-sub)">
          {actions.map(([Icon, count]) => (
            <span key={count} className="flex items-center gap-1">
              <Icon className="size-[19px]" />
              {count}
            </span>
          ))}
          <span className="flex items-center gap-3">
            <IconBookmark className="size-[19px]" />
            <IconUpload className="size-[19px]" />
          </span>
        </div>
      </div>
    </div>
  );
}
