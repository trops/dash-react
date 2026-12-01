import { generateMockTheme } from "@dash/Mock";
import { cssVarsFor } from "./aurora";

// The default Dash theme, ThemeModel-shaped: a dark and a light entry of
// Tailwind class names, plus the CSS variables dash-core writes on :root.
export const theme1 = {
    key: "theme-1",
    name: "Theme 1",
    ...generateMockTheme({
        primary: "gray",
        secondary: "blue",
        tertiary: "indigo",
    }),
    cssVarsByMode: cssVarsFor({ primary: "gray", secondary: "blue", tertiary: "indigo" }),
};
