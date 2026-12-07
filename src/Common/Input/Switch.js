import { useContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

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
    ...props
}) => {
    // Track, knob and the knob's on/off offsets per size.
    const dims = {
        md: ["h-6 w-11", "h-4 w-4", "1.5rem", "0.25rem"],
        sm: ["h-[19px] w-[34px]", "h-[15px] w-[15px]", "17px", "2px"],
        xs: ["h-[17px] w-[30px]", "h-[13px] w-[13px]", "15px", "2px"],
    };
    const [track, knob, onX, offX] = dims[size] || dims.md;
    const sm = size === "sm" || size === "xs";
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.SWITCH, currentTheme, {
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

    const switchId = id || getUUID("", "switch");

    const handleToggle = () => {
        if (!disabled) onChange(!checked);
    };
    const start = labelPosition === "start";

    const labelEl = label ? (
        <label
            id={`${switchId}-label`}
            htmlFor={switchId}
            className={`dr-switch-label text-sm ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${labelStyles.textColor}`}
        >
            {label}
        </label>
    ) : null;

    return (
        <div
            data-label-position={start ? "start" : undefined}
            className={`dr-switch-row flex items-center ${sm ? "gap-2" : "gap-3"} ${start ? "justify-between" : ""} ${className}`}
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
                className={`dr-switch relative inline-flex ${track} shrink-0 items-center rounded-full transition-colors duration-200 ${styles.backgroundColor} ${checked ? "opacity-100" : "opacity-60"} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${styles.focusRingColor || ""} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {/* The knob's position is an inline transform, not Tailwind's
                    translate-x-*: those need the base layer's --tw-* defaults,
                    and without them (a page with no preflight) a checked
                    switch kept its knob on the left (DASH-279). */}
                <span
                    data-knob={checked ? "on" : "off"}
                    style={{
                        transform: `translateX(${checked ? onX : offX})`,
                    }}
                    className={`dr-switch-knob inline-block ${knob} rounded-full ${styles.activeBackgroundColor || "bg-white"} transition`}
                />
            </button>
            {start ? null : labelEl}
        </div>
    );
};

export { Switch };
