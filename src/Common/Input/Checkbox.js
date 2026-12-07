import { useContext, useEffect, useRef } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

const Checkbox = ({
    label = "",
    checked = false,
    // Some but not all of a group is on: shows a dash and reads as "mixed".
    indeterminate = false,
    onChange = () => {},
    // Accessible name when there's no visible `label` (a checkbox at the
    // start of a list row).
    ariaLabel = null,
    id = null,
    className = "",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.CHECKBOX, currentTheme, {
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

    const inputId = id || getUUID("", "checkbox");
    const inputRef = useRef(null);
    const mixed = !!indeterminate && !checked;

    // `indeterminate` exists only as a DOM property, never an attribute.
    useEffect(() => {
        if (inputRef.current) inputRef.current.indeterminate = mixed;
    }, [mixed]);

    return (
        <label
            className={`flex items-center min-h-6 space-x-2 ${className}`}
            htmlFor={inputId}
        >
            {/* An 18px box (DASH-284, the mockups'); the span gives it a
                20px target. */}
            <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center">
                <input
                    ref={inputRef}
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    aria-checked={mixed ? "mixed" : undefined}
                    aria-label={label ? undefined : ariaLabel || undefined}
                    data-indeterminate={mixed ? "true" : undefined}
                    onChange={(event) => onChange(event.target.checked, event)}
                    disabled={props.disabled}
                    className={`dr-checkbox h-[18px] w-[18px] rounded border ${styles.borderColor} ${styles.backgroundColor} focus-visible:ring-2 ${styles.focusRingColor || ""} disabled:opacity-50 disabled:cursor-not-allowed`}
                />
            </span>
            {label && (
                <span className={`text-sm ${labelStyles.textColor}`}>
                    {label}
                </span>
            )}
        </label>
    );
};

export { Checkbox };
