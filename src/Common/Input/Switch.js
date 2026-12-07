import { useContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

// Track, knob, the knob's on/off offsets and the knob's extra classes per
// size. The "toggle*" sizes are the old Toggle, Toggle2 and Toggle3
// geometries (DASH-280), kept so their callers don't change size.
const DIMS = {
    md: ["h-6 w-11", "h-4 w-4", "1.5rem", "0.25rem", ""],
    sm: ["h-[19px] w-[34px]", "h-[15px] w-[15px]", "17px", "2px", ""],
    xs: ["h-[17px] w-[30px]", "h-[13px] w-[13px]", "15px", "2px", ""],
    toggle: ["h-6 w-11", "h-5 w-5", "22px", "2px", "shadow-lg"],
    "toggle-2": ["h-5 w-9", "h-4 w-4", "18px", "2px", "shadow-lg"],
    "toggle-3": ["h-4 w-7", "h-3 w-3", "14px", "2px", "shadow-lg"],
};

/**
 * An on/off setting (design guide: "On / off setting"). The one switch in
 * dash-react: `Toggle`, `Toggle2` and `Toggle3` are deprecated aliases of it.
 *
 * - `labelPosition="start"`: the label first and the switch at the far right
 *   of the row, as a settings row reads (DASH-280). In a narrow slot (a list
 *   row's control) the two simply sit side by side.
 * - `labelPosition="end"` (default): the switch, then its label.
 * - `size`: "md" (44×24), "sm" (34×19, the Workflow mockup's switch) or
 *   "xs" (30×17, the Bot settings mockup's "Always load" in a list row).
 *   "toggle", "toggle-2" and "toggle-3" are the old Toggle geometries.
 * - `themeObject`: the theme entry its colors come from ("switch" by
 *   default; the Toggle aliases pass "toggle", "toggle-2", "toggle-3" so
 *   Theme Studio overrides of those still apply). Off, the track takes the
 *   entry's hover color when it has one (as Toggle did), else its fill at
 *   60%.
 * - `gap` and `labelSize`: Tailwind classes for the space between switch
 *   and label and the label's text size.
 */
const Switch = ({
    label = "",
    checked = false,
    onChange = () => {},
    disabled = false,
    id = null,
    className = "",
    // Accessible name when there's no visible `label` (e.g. icon-flanked switches).
    ariaLabel = null,
    // DASH-284: "md" (default) is a 44×24 track; "sm" is the mockups' 34×19.
    // DASH-280: "xs" is 30×17, a switch inside a list row.
    size = "md",
    // DASH-284: "end" (default) puts the label after the switch; "start"
    // puts it first, as a settings row reads (label, then its control).
    // DASH-280: with "start" the switch sits at the far right of the row.
    labelPosition = "end",
    themeObject = themeObjects.SWITCH,
    gap = null,
    labelSize = "text-sm",
    ...props
}) => {
    const [track, knob, onX, offX, knobExtra] = DIMS[size] || DIMS.md;
    const small = size === "sm" || size === "xs";
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObject, currentTheme, {
        ...props,
        scrollable: false,
        grow: false,
    });
    const labelStyles = getStylesForItem(
        themeObjects.FORM_LABEL,
        currentTheme,
        {
            ...props,
            scrollable: false,
            grow: false,
        }
    );
    // A Toggle's label took the toggle's own text color.
    const ownEntry = themeObject !== themeObjects.SWITCH;
    const labelColor = ownEntry
        ? styles.textColor || ""
        : labelStyles.textColor || "";
    const inline = styles.inlineStyle || {};
    const offFill = styles.hoverBackgroundColor
        ? styles.hoverBackgroundColor
              .replace("hover:", "")
              .replace("hover-", "")
        : null;
    const trackColor = checked
        ? `${styles.backgroundColor || ""} opacity-100`
        : offFill || `${styles.backgroundColor || ""} opacity-60`;
    const trackInline = checked
        ? inline.backgroundColor
        : inline.hoverBackgroundColor;

    const switchId = id || getUUID("", "switch");

    const handleToggle = () => {
        if (!disabled) onChange(!checked);
    };
    const start = labelPosition === "start";

    const labelEl = label ? (
        <label
            id={`${switchId}-label`}
            htmlFor={switchId}
            style={ownEntry ? inline.textColor : undefined}
            className={`dr-switch-label ${labelSize} ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${labelColor}`}
        >
            {label}
        </label>
    ) : null;

    return (
        <div
            data-label-position={start ? "start" : undefined}
            className={`dr-switch-row flex items-center ${gap || (small ? "gap-2" : "gap-3")} ${start ? "justify-between" : ""} ${className}`}
        >
            {start ? labelEl : null}
            <button
                id={switchId}
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby={label ? `${switchId}-label` : undefined}
                aria-label={label ? undefined : ariaLabel || undefined}
                onClick={handleToggle}
                disabled={disabled}
                data-checked={checked ? "true" : "false"}
                style={trackInline}
                className={`dr-switch relative inline-flex ${track} shrink-0 items-center rounded-full transition-colors duration-200 ${trackColor} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${styles.focusRingColor || ""} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {/* The knob's position is an inline transform, not Tailwind's
                    translate-x-*: those need the base layer's --tw-* defaults,
                    and without them (a page with no preflight) a checked
                    switch kept its knob on the left (DASH-279). */}
                <span
                    aria-hidden="true"
                    data-knob={checked ? "on" : "off"}
                    style={{
                        transform: `translateX(${checked ? onX : offX})`,
                        ...(inline.activeBackgroundColor || {}),
                    }}
                    className={`dr-switch-knob pointer-events-none inline-block ${knob} rounded-full ${inline.activeBackgroundColor ? "" : styles.activeBackgroundColor || "bg-white"} ${knobExtra} transition`}
                />
            </button>
            {start ? null : labelEl}
        </div>
    );
};

export { Switch };
