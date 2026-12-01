import { generateMockTheme } from "@dash/Mock";

// A second real Dash theme (the "hex" preset): other palettes, other accents.
export const hex = {
    key: "hex",
    name: "Hex",
    ...generateMockTheme({
        primary: "slate",
        secondary: "emerald",
        tertiary: "amber",
    }),
    cssVars: {
        "--primary-500": "#64748b",
        "--secondary-500": "#10b981",
        "--tertiary-500": "#f59e0b",
    },
};
