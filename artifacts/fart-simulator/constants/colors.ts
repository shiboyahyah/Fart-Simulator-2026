/**
 * Semantic design tokens for the mobile app.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: "#1a2e1a",
    tint: "#8bc63e",

    // Core surfaces
    background: "#eef7de",
    foreground: "#1a2e1a",

    // Cards / elevated surfaces
    card: "#ffffff",
    cardForeground: "#1a2e1a",

    // Primary action color (buttons, links, active states)
    primary: "#7cb518",
    primaryForeground: "#ffffff",

    // Secondary / less-emphasis interactive surfaces
    secondary: "#fff2c2",
    secondaryForeground: "#5a4a00",

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: "#dcecc3",
    mutedForeground: "#5e6e4e",

    // Accent highlights (badges, selected items, focus rings)
    accent: "#ffcb3d",
    accentForeground: "#4a3600",

    // Destructive actions (delete, error states)
    destructive: "#e2554b",
    destructiveForeground: "#ffffff",

    // Borders and input outlines
    border: "#c9e2a4",
    input: "#c9e2a4",
  },

  radius: 20,
};

export default colors;
