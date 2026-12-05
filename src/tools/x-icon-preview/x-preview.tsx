import type { CSSProperties, ReactNode } from "react";

import {
  IconArrowLeft,
  IconBookmark,
  IconCalendar,
  IconChartBar,
  IconChevronDown,
  IconDots,
  IconHeart,
  IconMessageCircle,
  IconPin,
  IconRepeat,
  IconSearch,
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

/** The frame of the preview: X's colors and font, read as one image. */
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

type Quote = { name: string; handle: string; text: string; time: string };

/** The profile as another user sees it, with the user's posts below. */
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
  const posts: {
    text: string;
    time: string;
    counts: Counts;
    pinned?: boolean;
    quote?: Quote;
  }[] = [
    {
      text: d.post1,
      time: d.post1Time,
      counts: ["12", "48", "512", "8,765"],
      pinned: true,
    },
    { text: d.post2, time: d.post2Time, counts: ["3", "5", "24", "1,024"] },
    {
      text: d.post3,
      time: d.post3Time,
      counts: ["1", "", "9", "310"],
      quote: d.quote,
    },
    { text: d.post4, time: d.post4Time, counts: ["8", "12", "86", "2,048"] },
    { text: d.post5, time: d.post5Time, counts: ["", "", "7", "156"] },
  ];
  const tabs = [d.tabPosts, d.tabReplies, d.tabReposts, d.tabMedia];

  return (
    <Screen theme={theme} label={t.profileAlt}>
      <div className="flex h-[53px] items-center gap-6 px-4">
        <IconArrowLeft className="size-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl/6 font-bold">{d.name}</p>
          <p className="text-[13px]/4 text-(--xp-sub)">{d.postCount}</p>
        </div>
        <IconSearch className="size-5 shrink-0" />
      </div>
      <div className="aspect-3/1 bg-(--xp-banner)" />
      <div className="flex flex-col gap-3 px-4 pb-3 [--avatar:clamp(48px,25cqw,136px)]">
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
          {...post}
        />
      ))}
    </Screen>
  );
}

function Post({
  picture,
  crop,
  text,
  time,
  counts,
  pinned = false,
  quote,
}: {
  picture: Picture;
  crop: Crop;
  text: string;
  time: string;
  counts: Counts;
  pinned?: boolean;
  quote?: Quote;
}) {
  const { xIconPreview: t } = useMessages();
  const d = t.dummy;
  const actions = [IconMessageCircle, IconRepeat, IconHeart, IconChartBar];
  return (
    <div className="border-b border-(--xp-divider) px-4 py-3 last:border-b-0">
      {pinned && (
        <p className="mb-1 flex items-center gap-2 text-[13px]/4 font-bold text-(--xp-sub)">
          <span className="flex w-10 justify-end">
            <IconPin className="size-4" />
          </span>
          {d.pinned}
        </p>
      )}
      <div className="flex gap-2">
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
            {quote && (
              <div className="mt-2 flex flex-col gap-1 rounded-2xl border border-(--xp-border) px-3 py-2.5">
                <p className="flex min-w-0 items-center gap-1">
                  <span className="size-5 shrink-0 rounded-full bg-(--xp-blank)" />
                  <span className="truncate">
                    <span className="font-bold">{quote.name}</span>{" "}
                    <span className="text-(--xp-sub)">
                      @{quote.handle} · {quote.time}
                    </span>
                  </span>
                </p>
                <p>{quote.text}</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between text-[13px]/4 text-(--xp-sub)">
            {actions.map((Icon, i) => (
              <span key={i} className="flex items-center gap-1">
                <Icon className="size-[19px]" />
                {counts[i]}
              </span>
            ))}
            <span className="flex items-center gap-3">
              <IconBookmark className="size-[19px]" />
              <IconUpload className="size-[19px]" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
