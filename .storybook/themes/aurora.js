import colors from "tailwindcss/colors";
import { auroraTokens } from "./auroraTokens";

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const paletteOf = (name) => {
    const c = colors[name];
    if (!c) return null;
    const out = {};
    for (const s of SHADES) out[s] = c[s] || null;
    return out;
};

/**
 * The CSS variables dash-core's ThemeModel writes for a theme, per mode:
 * each channel's shade-500 plus the Aurora tokens (surfaces tinted by the
 * primary, the accent from the first colourful channel, readable shades).
 */
export function cssVarsFor(channels, strength = "balanced") {
    const pals = {};
    const base = {};
    for (const [type, name] of Object.entries(channels)) {
        pals[type] = paletteOf(name);
        if (pals[type]) base[`--${type}-500`] = pals[type][500];
    }
    return {
        dark: { ...base, ...auroraTokens(pals, "dark", strength) },
        light: { ...base, ...auroraTokens(pals, "light", strength) },
    };
}
