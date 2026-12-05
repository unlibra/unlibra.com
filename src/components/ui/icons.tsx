// The icons of the tools: Tabler Icons (outline, from the npm
// package @tabler/icons-react; ui-revise7 8'). The icons are decorative, next
// to a text or in a button with a name, so they are hidden from assistive
// technology (as the Heroicons components used before were).
import {
  IconAlertCircle as AlertCircle,
  IconAlertTriangle as AlertTriangle,
  IconArrowDown as ArrowDown,
  IconArrowLeft as ArrowLeft,
  IconArrowRight as ArrowRight,
  IconArrowUp as ArrowUp,
  IconArrowUpRight as ArrowUpRight,
  IconBookmark as Bookmark,
  IconCalendar as Calendar,
  IconChartBar as ChartBar,
  IconCheck as Check,
  IconChevronDown as ChevronDown,
  IconCircleCheck as CircleCheck,
  IconClipboard as Clipboard,
  IconCopy as Copy,
  IconDots as Dots,
  IconDownload as Download,
  IconFilePlus as FilePlus,
  IconHeart as Heart,
  IconInfoCircle as InfoCircle,
  IconMessageCircle as MessageCircle,
  IconMoon as Moon,
  IconPhoto as Photo,
  IconPin as Pin,
  IconPlus as Plus,
  IconRefresh as Refresh,
  IconRepeat as Repeat,
  IconRosetteFilled as RosetteFilled,
  IconSearch as Search,
  IconShieldCheck as ShieldCheck,
  IconSun as Sun,
  IconUpload as Upload,
  IconX as X,
  type IconProps,
  type TablerIcon,
} from "@tabler/icons-react";

const decorative = (Icon: TablerIcon) => {
  const Decorative = (props: IconProps) => (
    <Icon aria-hidden="true" {...props} />
  );
  Decorative.displayName = Icon.displayName;
  return Decorative;
};

export const IconAlertCircle = decorative(AlertCircle);
export const IconAlertTriangle = decorative(AlertTriangle);
export const IconArrowDown = decorative(ArrowDown);
export const IconArrowLeft = decorative(ArrowLeft);
export const IconArrowRight = decorative(ArrowRight);
export const IconArrowUp = decorative(ArrowUp);
export const IconArrowUpRight = decorative(ArrowUpRight);
export const IconBookmark = decorative(Bookmark);
export const IconCalendar = decorative(Calendar);
export const IconChartBar = decorative(ChartBar);
export const IconCheck = decorative(Check);
export const IconChevronDown = decorative(ChevronDown);
export const IconCircleCheck = decorative(CircleCheck);
export const IconClipboard = decorative(Clipboard);
export const IconCopy = decorative(Copy);
export const IconDots = decorative(Dots);
export const IconDownload = decorative(Download);
export const IconFilePlus = decorative(FilePlus);
export const IconHeart = decorative(Heart);
export const IconInfoCircle = decorative(InfoCircle);
export const IconMessageCircle = decorative(MessageCircle);
export const IconMoon = decorative(Moon);
export const IconPhoto = decorative(Photo);
export const IconPin = decorative(Pin);
export const IconPlus = decorative(Plus);
export const IconRefresh = decorative(Refresh);
export const IconRepeat = decorative(Repeat);
export const IconRosetteFilled = decorative(RosetteFilled);
export const IconSearch = decorative(Search);
export const IconShieldCheck = decorative(ShieldCheck);
export const IconSun = decorative(Sun);
export const IconUpload = decorative(Upload);
export const IconX = decorative(X);
