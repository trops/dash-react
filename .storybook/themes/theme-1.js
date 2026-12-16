import { generateMockTheme } from "@dash/Mock";
import { cssVarsFor } from "./aurora";

// The default Dash theme, Default 1 as the hermetic app has it (gray,
// indigo, blue, in that order), ThemeModel-shaped: a dark and a light entry
// of Tailwind class names, plus the CSS variables dash-core writes on :root
// (Dash's theme math, auroraTokens). The class entries and the variables
// take the same channels, so a board's classes match the app's too.
export const DEFAULT_1 = {
    primary: "gray",
    secondary: "indigo",
    tertiary: "blue",
};

export const theme1 = {
    key: "theme-1",
    name: "Theme 1",
    ...generateMockTheme(DEFAULT_1),
    cssVarsByMode: cssVarsFor(DEFAULT_1),
};
