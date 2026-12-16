import { generateMockTheme } from "@dash/Mock";
import { cssVarsFor } from "./aurora";

// The screen-map boards' theme: the hermetic app's Default 1 (gray, indigo,
// blue), with every token from Dash's own theme math (auroraTokens, as
// dash-core's ThemeModel writes them), so a board and the app it's compared
// with get the same colours (John, 2026-12-16: "Boards use Dash's theme
// math"). It was hand-set hex values (#5b58e6, #22264a…) no Dash theme
// could produce. The key stays "indigo": the stories name it.
const CHANNELS = {
    primary: "gray",
    secondary: "indigo",
    tertiary: "blue",
};

export const indigo = {
    key: "indigo",
    name: "Default 1 (Dash theme math)",
    ...generateMockTheme(CHANNELS),
    cssVarsByMode: cssVarsFor(CHANNELS),
};
