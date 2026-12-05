import type ja from "./ja";
import type { SameStructure } from "./types";

/** Texts of the web tools: the keys of the Japanese messages, as strings. */
export type ToolMessages = SameStructure<typeof ja>;

// The Japanese texts (./ja.ts) are the source: these say the same, with the
// same conditions and notes, in natural English rather than word for word.
const en: ToolMessages = {
  common: {
    selectImage: "Select an Image",
    download: "Download",
    copy: "Copy",
    copied: "Copied!",
    regenerate: "Regenerate",
    preview: "Preview",
    privacyNotice:
      "Images are processed securely in your browser and never sent to our servers.",
    dragDropAnywhere: "Or drag and drop anywhere on the screen.",
    unsupportedFileType: "Unsupported file type.",
    fileValidationError: "File validation failed.",
    dropToUpload: "Drop to upload your image.",
    close: "Close",
    fileErrors: {
      tooLarge: "The file is too large (max {max}MB).",
      selectImage: "Please select an image file.",
      svgOnly: "Only SVG files can be uploaded.",
      dimensionsTooLarge: "The image is too large (max {width}×{height}px).",
      loadFailed: "Failed to load the image.",
    },
  },
  tools: {
    "favicon-generator": {
      name: "Favicon Generator",
      description:
        "A free tool that generates all your favicons at once. Just upload a PNG, JPEG, SVG or other image, and it creates favicons in every size your website needs, along with an Apple Touch Icon.\nRounded corners and a background color are easy to set, too, right in your browser.",
    },
    "svg-optimizer": {
      name: "SVG Optimizer",
      description:
        "A free tool that optimizes and compresses SVGs. It reduces the file size while keeping the quality, so your website loads faster.\nEverything runs in your browser, so optimization is secure and fast.",
    },
    "password-generator": {
      name: "Password Generator",
      description:
        "A free tool that generates strong passwords. Choose the length and any combination of uppercase and lowercase letters, numbers and symbols to create a secure password.\nIt can also leave out characters that are easy to confuse, and it runs entirely in your browser, so it is safe.",
    },
  },
  passwordGenerator: {
    selectCharacterTypes: "Select Character Types",
    copyToClipboard: "Copy Password to Clipboard",
    length: "Length",
    characterTypes: "Character Types",
    characterTypesHint:
      "Selected character types will each include at least one character.",
    uppercase: "Uppercase",
    lowercase: "Lowercase",
    numbers: "Numbers",
    symbols: "Symbols",
    avoidAmbiguous: "Exclude Ambiguous Characters",
    avoidAmbiguousHint: "e.g., 0 and O, 1 and l and I",
    errors: {
      copyFailed: "Failed to copy.",
    },
  },
  faviconGenerator: {
    outputOptions: "Output Options",
    uploadHint: "Upload PNG, JPG, WEBP, SVG, or other image files (max 10MB).",
    previewPlaceholder: {
      line1: "Select an image to",
      line2: "see a preview.",
    },
    fileFormat: "Output File Format",
    formatDescriptions: {
      favicon: "For traditional browsers.",
      "apple-touch-icon": "For iOS (180x180 px).",
      "android-icon": "For Android/PWAs (192x192, 512x512 px).",
    },
    faviconSizes: "Sizes to include in favicon.ico",
    recommendedSizes: "Recommended Sizes",
    otherSizes: "Other Sizes",
    borderRadius: "Adjust Corner Radius",
    borderRadiusHint:
      "Rounds the corners of your icon. iOS automatically applies rounded corners to Apple Touch Icons.",
    backgroundColorSetting: "Background Color Settings",
    backgroundColorHint:
      "Adds a background color to transparent PNGs. A background color is always applied to Apple Touch Icons.",
    addBackgroundColor: "Add Background Color",
    selectBackgroundColor: "Select Background Color",
    backgroundColorCode: "Background Color Code",
    errors: {
      imageLoadFailed: "Failed to load image.",
      selectImage: "Please select an image file.",
      selectOutputFormat: "Please select at least one output format.",
      selectSize:
        "If favicon.ico is selected, please choose at least one size.",
      generateFailed: "Failed to generate favicon.",
    },
  },
  xIconPreview: {
    title: "X Icon Preview",
    description:
      "A free tool to choose the image for your X icon and see how it looks on your profile and in the timeline, in light and dark. Adjust the position and size, and save it as an image you can upload to X as is. Your image is never sent anywhere.",
    lead: [
      "An icon preview with no limits. As many times as you like.",
      "Choose the image you want as your icon, and see how it looks on your profile and in the timeline.",
      "Once the position and size look right, save it as an image you can upload to X as is.",
    ],
    editorHeading: "Crop",
    previewHeading: "How it looks on X",
    editorLabel: "Crop area of the icon",
    editorHint:
      "Drag inside the frame to move, scroll or pinch to zoom. You can also drop an image here.",
    zoom: "Zoom",
    chooseImage: "Choose image",
    save: "Save image",
    privacy: "Your image is never sent anywhere.",
    theme: "X's theme",
    light: "Light",
    dark: "Dark",
    profileAlt: "How it looks on an X profile",
    previewLoading: "Preparing the preview",
    nameLabel: "Name",
    handleLabel: "Username",
    dummy: {
      name: "Rei Tadano",
      handle: "sample",
      bio: "Could live on Gong cha alone 🧋🤍\nI change my icon on a whim, a lot 🎀",
      joined: "Joined January 2020",
      following: "Following",
      followers: "Followers",
      follow: "Follow",
      tabPosts: "Posts",
      tabReplies: "Replies",
      tabReposts: "Reposts",
      tabMedia: "Media",
      post1:
        "Ugh, X locks you out just for changing your icon a few times in a row. That's insane.",
      post1Time: "1h",
      post2:
        "Spent the whole weekend gaming 🎮 Finally beat one from my backlog!",
      post2Time: "3h",
      post3:
        "Tried a new café and the milk tea was way better than I expected! Calm vibe too, so I'd love to go back ☕️",
      post3Time: "5h",
      post4: "so sleepy",
      post4Time: "Dec 1",
    },
    errors: {
      imageLoadFailed: "Failed to load the image.",
      saveFailed: "Failed to save the image.",
    },
  },
  svgOptimizer: {
    uploadHint: "Upload SVG files (max 10MB).",
    previewPlaceholder: {
      line1: "Select an SVG file to",
      line2: "see a preview.",
    },
    original: "Original",
    optimized: "Optimized",
    optimizedPreviewAlt: "Optimized preview",
    compressionRatio: "Compression Ratio",
    preset: "Preset",
    safe: "Recommended",
    "svgo-default": "Standard Compression",
    maximum: "Maximum Compression",
    precisionSettings: "Precision Settings",
    precisionHint:
      "Adjust the numeric precision. Lower values increase compression but reduce accuracy.",
    floatPrecision: "Floating Point Precision",
    transformPrecision: "Transform Attribute Precision",
    options: "Optimization Options",
    groups: {
      cleanup: "Cleanup",
      optimization: "Optimization",
      structural: "Structural Changes",
      advanced: "Advanced Settings",
      dangerous: "Dangerous Settings",
      dangerousDescription:
        "Security risks are present. Only use with trusted SVG files.",
    },
    errors: {
      svgLoadFailed: "Failed to load SVG file.",
      selectSvg: "Please select an SVG file.",
      optimizeFailed: "Failed to optimize SVG.",
    },
  },
};

export default en;
