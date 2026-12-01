import { generateMockTheme } from "@dash/Mock";
import { cssVarsFor } from "./aurora";

// A second real Dash theme (the "hex" preset): other palettes, other accents.
export const hex = {
    key: "hex",
    name: "Hex",
    ...generateMockTheme({
        primary: "slate",
        secondary: "emerald",
        tertiary: "amber",
    }),
    cssVarsByMode: cssVarsFor({ primary: "slate", secondary: "emerald", tertiary: "amber" }),
};
