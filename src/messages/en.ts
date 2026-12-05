// English texts of the pages: the Japanese texts (./ja.ts) are the source.
// They say the same, with the same conditions and notes, in natural English
// rather than word for word. Names that are in English on the Japanese
// pages (the categories, Just HEX) are the same here.
import type ja from "@/messages/ja";
import { layoutMessages } from "@/messages/layout";
import type { SameStructure } from "@/messages/types";

/** Texts of the pages: the keys of the Japanese messages, as strings. */
export type Messages = SameStructure<typeof ja>;

const en: Messages = {
  site: {
    description: layoutMessages.en.footer.description,
  },
  hero: {
    title: "Café by day. Bar by night.",
    description:
      "A day job and creative pursuits, side by side.\nHere’s what I make after hours.",
    day: "day",
    night: "night",
  },
  categories: {
    apps: "Apps",
    libraries: "Libraries",
    keyboards: "DIY Keyboards",
    "vr-3d": "VRChat",
  },
  links: {
    docs: "Docs",
  },
  categoryNavigation: "Work categories",
  appsIndex: {
    title: "Apps",
    description:
      "Web apps and small tools you can use right in your browser. Files and input are processed on your device, without being sent to a server.",
    webApps: "Web apps",
    browserTools: "Browser tools",
  },
  workDetails: {
    more: "View details",
    close: "Close",
    openApp: "Open app",
    viewOnBooth: "View on BOOTH",
    npm: "npm",
    pypi: "PyPI",
    moreWorks: { keyboards: "more" },
  },
  works: {
    "tkinter-unblur": {
      title: "tkinter-unblur",
      summary:
        "A Python library that offers a simple fix for Tkinter apps that look blurry on Windows.",
    },
    "keyboards-cover": {
      title: "The Blank Endgame",
      summary:
        "A keyboard is a tool I use every day. That is exactly why I want to pursue my ideal in it: the number of keys, the layout, the typing feel, and even the look. These are the DIY keyboards born from that trial and error.",
    },
    "mira-zero": {
      title: "mira zero",
      summary:
        "A split keyboard full of memories: my first, with both the PCB and the case made by me.",
    },
    prototypes: {
      title: "prototypes",
      summary:
        "The many prototype keyboards that came before I arrived at my endgame...",
    },
    "fosty-natural": {
      title: "fosty natural",
      summary:
        "My endgame keyboard: the HHKB layout brought to a 40% keyboard, with a beautiful design and a great typing feel.",
      description: `A low-profile (Choc V2) keyboard that brings the distinctive HHKB layout to a 40% size.
A detail I care about: where the HHKB has just 60 keys, this one has just 40.
It pursues a beautiful design with a machined aluminum case and a slim build with nothing extra, a pleasant typing feel from its gasket mount, and the portability and stability of a one-piece layout.
Its white and silver colors stand out on a white desk, and even the key switches match them: chimera switches.
Typing feel, portability, layout and design came together in my ideal balance, and it became the one I can call my “endgame.”`,
    },
    "fosty-dark": {
      title: "fosty dark",
      summary: "Another color of fosty natural. My other endgame.",
      description: `Another color of fosty natural: a 40% low-profile keyboard.
It keeps the typing feel, portability, layout and design of fosty natural, and is customized with key switches specially put together for its black and orange colors, which stand out on a black desk.
I made it because I wanted a black one too: my other endgame.`,
    },
    "xoyo-plus": {
      title: "xoyo plus",
      summary:
        "xoyo, rebuilt with normal-profile switches in search of the best typing feel. A deluxe build, with a machined aluminum case and a brass weight.",
    },
    xoyo: {
      title: "xoyo",
      summary:
        "Where it all began: the HHKB layout, kept as it is and built low-profile on a gasket mount.",
    },
    "i18n-tiny-next": {
      title: "@i18n-tiny/next",
      summary:
        "An i18n library under 1 KB that makes Next.js apps multilingual, with zero dependencies, type safety and a minimal setup.",
    },
    "i18n-tiny-react": {
      title: "@i18n-tiny/react",
      summary:
        "An i18n library under 1 KB that makes React apps multilingual, with zero dependencies, type safety and a minimal setup.",
    },
    "i18n-tiny-astro": {
      title: "@i18n-tiny/astro",
      summary:
        "An i18n library under 1 KB that makes Astro sites multilingual, with zero dependencies, type safety and a minimal setup.",
    },
    "just-hex": {
      title: "Just HEX",
      summary:
        "Just one color. A small web app: enter a color code to fill your screen with color. Share your favorite color with a share card.",
    },
    "color-palettes": {
      title: "Color Swatch Book",
      summary:
        "Find a color by name, then try it in a UI. Japanese traditional colors, world color names, and palettes such as Tailwind CSS and Nord in one swatch book.",
    },
    "favicon-generator": {
      title: "Favicon Generator",
      summary:
        "Generates favicons and an Apple Touch Icon from one image, all at once. You can also set rounded corners and a background color.",
    },
    "svg-optimizer": {
      title: "SVG Optimizer",
      summary:
        "Reduces the file size of your SVGs while keeping their quality, so your website loads faster.",
    },
    "password-generator": {
      title: "Password Generator",
      summary:
        "Generates strong passwords with the length and character types you choose. It can also leave out characters that are easy to confuse.",
    },
    "x-icon-preview": {
      title: "X Icon Preview",
      summary:
        "Crop and check your X profile picture before you change it. See how it looks on your profile and in the timeline, in light and dark.",
    },
    "mururu-blink-lipsync": {
      title: "Mururu Blink & LipSync",
      summary:
        "A Unity tool that adds lip sync, which moves the mouth naturally with the user's voice, and blinking to Mururu.",
    },
  },
  donate: {
    title: "Support My Work",
    description:
      "Ways to support unlibra's work. You can support it through GitHub Sponsors or with an Amazon gift card.",
    intro: "For those who would like to support this site and my work.",
    note: "Your support is a way to show encouragement. There are no rewards or perks in return.",
    github: {
      name: "GitHub Sponsors",
      language: "",
      description: "You can give a one-time tip or sponsor me monthly.",
      requirement: "A GitHub account is required.",
      oneTime: "Give a one-time tip",
      monthly: "Sponsor monthly",
    },
    amazon: {
      name: "Amazon Gift Card",
      language: "(Japanese site)",
      description: "Please send a gift card delivered by email.",
      copyStep: "Copy the recipient's email address",
      copyLabel: "Copy email address to clipboard",
      copyFailed: "Could not copy.",
      buyStep: "Buy a gift card on Amazon",
      buyDescription:
        "Enter the copied address as the recipient. Any amount is welcome.",
      buy: "Choose a gift card on Amazon",
    },
  },
  credits: {
    title: "Credits",
    description:
      "Credits for unlibra: the rights notices for the characters, materials and other content used on this site.",
    intro:
      "The rights notices for the characters, materials and other content used on this site.",
    characters: "Characters",
    materials: "Materials and Data",
    author: "Author: ",
    license: "License: ",
    logos: "Logos",
    trademark: "{name}: a trademark of {owner}",
    openSource: "Open Source Licenses",
    thirdPartyLicenses: "Third-party licenses",
  },
};

export default en;
