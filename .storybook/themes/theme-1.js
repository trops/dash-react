import { generateMockTheme } from "@dash/Mock";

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
    cssVars: {
        "--primary-500": "#6b7280",
        "--secondary-500": "#3b82f6",
        "--tertiary-500": "#6366f1",
    },
};
