import type { CSSProperties, ReactNode } from "react";

import {
  IconCalendar,
  IconChartBar,
  IconCheck,
  IconChevronDown,
  IconDots,
  IconHeart,
  IconMessageCircle,
  IconPhoto,
  IconRepeat,
  IconRosetteFilled,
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
    "--xp-accent": "#1d9bf0",
  },
  dark: {
    "--xp-bg": "#000",
    "--xp-text": "#fff",
    "--xp-sub": "#999",
    "--xp-border": "rgb(255 255 255 / 0.15)",
    "--xp-divider": "rgb(255 255 255 / 0.06)",
    "--xp-banner": "#262626",
    "--xp-blank": "#404040",
    "--xp-accent": "#1d9bf0",
  },
};

/** X's font stack (system fonts), measured on x.com on Windows. */
const X_FONT =
  '"Segoe UI", Meiryo, system-ui, -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';

/**
 * The profile avatar's side, border included, on x.com: a quarter of the
 * column, 48px to 136px. On phones 88px (80px of image), as X's iPhone app
 * draws it. The copy and the button over it both use it.
 */
const AVATAR = "[--avatar:clamp(48px,25cqw,136px)] max-sm:[--avatar:88px]";

/**
 * The frame of the preview: X's colors and font, read as one image. The
 * `overlay` lies over it, outside the image, so it can be operated.
 */
function Screen({
  theme,
  label,
  overlay,
  children,
}: {
  theme: XTheme;
  label: string;
  overlay: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`@container relative ${AVATAR}`}>
      <div
        role="img"
        aria-label={label}
        // The site's type checks leave this copy of X out (DESIGN.md 9.5).
        data-x-copy
        className="overflow-hidden rounded-2xl border border-gray-200 bg-(--xp-bg) text-[15px]/5 text-(--xp-text) max-sm:rounded-none max-sm:border-x-0 dark:border-gray-700"
        style={{ ...themes[theme], fontFamily: X_FONT } as CSSProperties}
      >
        {children}
      </div>
      {overlay}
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

/** The blue verified badge, next to the name. */
function Badge({ className }: { className: string }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center align-[-0.2em] text-(--xp-accent) ${className}`}
    >
      <IconRosetteFilled className="size-full" />
      <IconCheck className="absolute size-[55%] stroke-[3] text-white" />
    </span>
  );
}

/** A round button of the profile, such as "more" and "message". */
function RoundButton({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-9 items-center justify-center rounded-full border border-(--xp-border)">
      {children}
    </span>
  );
}

/** Counts of replies, reposts, likes and views; an empty one is not shown. */
type Counts = readonly [string, string, string, string];

/** The profile as another user sees it, with the user's posts below. */
export function ProfilePreview({
  picture,
  crop,
  theme,
  name,
  handle,
  onAvatarClick,
}: {
  picture: Picture;
  crop: Crop;
  theme: XTheme;
  name: string;
  handle: string;
  /** A click on the profile's icon: choosing an image. */
  onAvatarClick: () => void;
}) {
  const { xIconPreview: t } = useMessages();
  const d = t.dummy;
  const posts: { text: string; time: string; counts: Counts }[] = [
    { text: d.post1, time: d.post1Time, counts: ["12", "48", "512", "8,765"] },
    { text: d.post2, time: d.post2Time, counts: ["3", "5", "24", "1,024"] },
    { text: d.post3, time: d.post3Time, counts: ["8", "12", "86", "2,048"] },
    { text: d.post4, time: d.post4Time, counts: ["", "", "7", "156"] },
  ];
  const tabs = [d.tabPosts, d.tabReplies, d.tabReposts, d.tabMedia];

  return (
    <Screen
      theme={theme}
      label={t.profileAlt}
      overlay={
        // Over the icon: 1px of border, 16px of padding, and the icon's
        // upper half over the 3:1 header. On phones the copy has no side
        // borders.
        <button
          type="button"
          aria-label={t.chooseImage}
          title={t.chooseImage}
          onClick={onAvatarClick}
          className="group focus-visible:outline-primary absolute top-[calc(1px+(100cqw-2px)/3-var(--avatar)/2)] left-[17px] flex size-(--avatar) cursor-pointer items-center justify-center rounded-full outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 max-sm:top-[calc(1px+100cqw/3-var(--avatar)/2)] max-sm:left-4"
        >
          <span className="flex size-full items-center justify-center rounded-full text-white transition-colors group-hover:bg-black/40 group-focus-visible:bg-black/40">
            <IconPhoto className="size-[30%] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
          </span>
        </button>
      }
    >
      <div className="aspect-3/1 bg-(--xp-banner)" />
      <div className="flex flex-col gap-3 px-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          {/* As on X: the avatar's upper half lies over the header. */}
          <div className="-mt-[calc(var(--avatar)/2)] size-(--avatar) shrink-0 rounded-full border-4 border-(--xp-bg) bg-(--xp-bg)">
            <Avatar picture={picture} crop={crop} className="size-full" />
          </div>
          <div className="flex items-center gap-2 pt-3">
            <RoundButton>
              <IconDots className="size-5" />
            </RoundButton>
            <RoundButton>
              <IconMessageCircle className="size-5" />
            </RoundButton>
            <span className="flex h-9 items-center rounded-full bg-(--xp-text) px-4 font-bold text-(--xp-bg)">
              {d.follow}
            </span>
          </div>
        </div>
        <div>
          <p className="text-xl/6 font-bold wrap-anywhere">
            {name} <Badge className="size-5" />
          </p>
          <p className="text-(--xp-sub)">@{handle}</p>
        </div>
        <p className="whitespace-pre-line">{d.bio}</p>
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
      </div>
      <div className="flex border-b border-(--xp-border) font-medium text-(--xp-sub)">
        {tabs.map((tab, i) => (
          <span
            key={tab}
            className={`relative flex flex-1 items-center justify-center gap-1 py-4 ${
              i === 0 ? "font-bold text-(--xp-text)" : ""
            }`}
          >
            {tab}
            {i === 0 && (
              <>
                <IconChevronDown className="size-4" />
                <span className="absolute bottom-0 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-(--xp-accent)" />
              </>
            )}
          </span>
        ))}
      </div>
      {posts.map((post) => (
        <Post
          key={post.time + post.text}
          picture={picture}
          crop={crop}
          name={name}
          handle={handle}
          {...post}
        />
      ))}
    </Screen>
  );
}

function Post({
  picture,
  crop,
  name,
  handle,
  text,
  time,
  counts,
}: {
  picture: Picture;
  crop: Crop;
  name: string;
  handle: string;
  text: string;
  time: string;
  counts: Counts;
}) {
  const actions = [IconMessageCircle, IconRepeat, IconHeart, IconChartBar];
  return (
    <div className="border-b border-(--xp-divider) px-4 py-3 last:border-b-0">
      <div className="flex gap-2">
        {/* 40px as on x.com; 44px on phones, as X's iPhone app draws it. */}
        <Avatar
          picture={picture}
          crop={crop}
          className="size-10 max-sm:size-11"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 truncate">
                <span className="font-bold">{name}</span>{" "}
                <Badge className="size-[18px]" />{" "}
                <span className="text-(--xp-sub)">
                  @{handle} · {time}
                </span>
              </p>
              <IconDots className="size-4 shrink-0 text-(--xp-sub)" />
            </div>
            <p>{text}</p>
          </div>
          <div className="flex items-center justify-between text-[13px]/4 text-(--xp-sub)">
            {actions.map((Icon, i) => (
              <span key={i} className="flex items-center gap-1">
                <Icon className="size-[19px]" />
                {counts[i]}
              </span>
            ))}
            {/* X's bookmark and share sit here (two 19px icons, 12px
                apart). They are left out, but their room is kept so the
                other actions stay where X puts them. */}
            <span className="w-[50px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
