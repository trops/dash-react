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

/**
 * A theme's classes as dash-core's ThemeModel makes them (DASH-339): the
 * mock's primary, secondary and tertiary, plus the neutral channel the app
 * always has (ThemeModel takes every colorType, neutral included, and gives
 * a channel it isn't told "gray"). Text shades are the background shade
 * inverted (900 − shade), as ThemeModel's invert(): in dark mode
 * text-neutral-medium is gray-200, not the gray-400 components fall back to
 * when the key is missing. Every board's neutral text (muted captions, a
 * row's chevron, the ⋯ menu) follows.
 */
export function dashClasses(channels) {
    const neutral = channels.neutral || "gray";
    const theme = generateMockTheme(channels);
    const asNeutral = generateMockTheme({ ...channels, primary: neutral });
    for (const mode of ["light", "dark"]) {
        for (const [key, value] of Object.entries(asNeutral[mode])) {
            if (/-primary-/.test(key))
                theme[mode][key.replace("-primary-", "-neutral-")] = value;
        }
    }
    theme.neutral = neutral;
    return theme;
}

export const theme1 = {
    key: "theme-1",
    name: "Theme 1",
    ...dashClasses(DEFAULT_1),
    cssVarsByMode: cssVarsFor(DEFAULT_1),
};
