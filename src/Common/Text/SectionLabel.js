import { useContext, createElement } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";

/**
 * SectionLabel — the small uppercase micro-label above a group of content
 * inside a widget ("TASK STATES", "LISTENER STATUS", "RESULTS").
 *
 * Replaces the hand-rolled `text-xs uppercase tracking-wide text-gray-500`
 * idiom so the label follows the active theme, and the Aurora design system
 * can render it as its mono caption via the `dr-section-label` hook.
 *
 * Not a heading: use SubHeading* for titles, Caption for inline metadata.
 *
 * Usage:
 *   <SectionLabel>Task States</SectionLabel>
 *   <SectionLabel text="Event Log" className="mb-1" />
 */
function SectionLabel({
    text = null,
    as = null,
    // "mono" (the default caption) or "sans": the body font, as menu groups
    // and list sections in a settings window use it (DASH-279).
    variant = "mono",
    // "medium" (default), "regular" or "semibold"; under Aurora too.
    weight = "medium",
    className = "",
    children,
}) {
    // The default context carries currentTheme: null — fall back to {}.
    const currentTheme = (useContext(ThemeContext) || {}).currentTheme || {};
    const color = currentTheme["text-neutral-medium"] || "text-gray-500";
    const weightClass =
        weight === "regular"
            ? "font-normal"
            : weight === "semibold"
              ? "font-semibold"
              : "font-medium";
    return createElement(
        as || "div",
        {
            className: `dr-section-label text-xs ${weightClass} uppercase tracking-wide ${color} ${className}`,
            "data-variant": variant === "sans" ? "sans" : undefined,
            "data-weight": weight === "medium" ? undefined : weight,
        },
        children !== undefined ? children : text
    );
}

export { SectionLabel };
