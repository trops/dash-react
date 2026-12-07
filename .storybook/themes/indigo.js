import { generateMockTheme } from "@dash/Mock";
import { cssVarsFor } from "./aurora";

// The mockups' theme (DASH-279): slate surfaces with the indigo accent the
// Bot settings mockup uses (#5b58e6, the open menu item #22264a), so a story
// can be compared with the mockup side by side.
const base = cssVarsFor({
    primary: "slate",
    secondary: "indigo",
    tertiary: "violet",
});
const ACCENT = "#5b58e6";

export const indigo = {
    key: "indigo",
    name: "Indigo (mockups)",
    ...generateMockTheme({
        primary: "slate",
        secondary: "indigo",
        tertiary: "violet",
    }),
    cssVarsByMode: {
        dark: {
            ...base.dark,
            "--accent": "#8f8cff",
            "--accent-text": "#a9a7ff",
            "--focus-ring": "#a9a7ff",
            "--accent-soft": "#22264a",
            "--accent-grad": `linear-gradient(135deg, ${ACCENT}, ${ACCENT})`,
            "--accent-fill": ACCENT,
        },
        light: {
            ...base.light,
            "--accent": ACCENT,
            "--accent-text": "#4b48c9",
            "--focus-ring": ACCENT,
            "--accent-soft": "#e7e6fc",
            "--accent-grad": `linear-gradient(135deg, ${ACCENT}, ${ACCENT})`,
            "--accent-fill": ACCENT,
        },
    },
};
