import { useContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

const Switch = ({
    label = "",
    checked = false,
    onChange = () => {},
    id = null,
    className = "",
    // Accessible name when there's no visible `label` (e.g. icon-flanked switches).
    ariaLabel = null,
    // DASH-284: "md" (default) is a 44×24 track; "sm" is the mockups' 34×19.
    size = "md",
    // DASH-284: "end" (default) puts the label after the switch; "start"
    // puts it first, as a settings row reads (label, then its control).
    labelPosition = "end",
    ...props
}) => {
    const sm = size === "sm";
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
        onChange(!checked);
    };

    return (
        <div
            className={`flex items-center gap-3 ${labelPosition === "start" ? "flex-row-reverse justify-end" : ""} ${className}`}
        >
            <button
                id={switchId}
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby={label ? `${switchId}-label` : undefined}
                aria-label={label ? undefined : ariaLabel || undefined}
                onClick={handleToggle}
                data-checked={checked ? "true" : "false"}
                className={`dr-switch relative inline-flex ${sm ? "h-[19px] w-[34px]" : "h-6 w-11"} shrink-0 items-center rounded-full transition-colors duration-200 ${styles.backgroundColor} ${checked ? "opacity-100" : "opacity-60"} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${styles.focusRingColor || ""} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {/* The knob's position is an inline transform, not Tailwind's
                    translate-x-*: those need the base layer's --tw-* defaults,
                    and without them (a page with no preflight) a checked
                    switch kept its knob on the left (DASH-279). */}
                <span
                    data-knob={checked ? "on" : "off"}
                    style={{
                        transform: sm
                            ? `translateX(${checked ? "17px" : "2px"})`
                            : `translateX(${checked ? "1.5rem" : "0.25rem"})`,
                    }}
                    className={`dr-switch-knob inline-block ${sm ? "h-[15px] w-[15px]" : "h-4 w-4"} rounded-full ${styles.activeBackgroundColor || "bg-white"} transition`}
                />
            </button>
            {label && (
                <label
                    id={`${switchId}-label`}
                    htmlFor={switchId}
                    className={`text-sm cursor-pointer ${labelStyles.textColor}`}
                >
                    {label}
                </label>
            )}
        </div>
    );
};

export { Switch };
