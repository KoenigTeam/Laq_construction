export const figmaConfig = {
  // Node IDs for specific frames containing design tokens.
  // Find these in Figma by right-clicking a frame > "Copy link" and extracting the node-id param.
  // Format: "12:34"
  tokenFrames: {
    colors: "",
    typography: "",
    spacing: "",
  },

  // Node IDs to export as image assets
  assetFrames: [] as string[],

  // Default export settings
  exportDefaults: {
    format: "svg" as "svg" | "png" | "jpg" | "pdf",
    scale: 2,
  },
};
