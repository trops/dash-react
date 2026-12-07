import { useContext } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";
import { dispatchInputChange } from "./dispatchInputChange";

const SearchInput = ({
    label = "",
    value = "",
    onChange = () => {},
    placeholder = "Search...",
    icon = "magnifying-glass",
    id = null,
    // Accessible name when there's no visible `label` (falls back to the placeholder).
    ariaLabel = null,
    className = "",
    inputClassName = "",
    disabled = false,
    // Style override props
    backgroundColor = null,
    textColor = null,
    borderColor = null,
    placeholderTextColor = null,
    focusRingColor = null,
    focusBorderColor = null,
    ...htmlProps
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.SEARCH_INPUT, currentTheme, {
        backgroundColor,
        textColor,
        borderColor,
        placeholderTextColor,
        focusRingColor,
        focusBorderColor,
        scrollable: false,
        grow: false,
    });
    const labelStyles = getStylesForItem(
        themeObjects.FORM_LABEL,
        currentTheme,
        {
            textColor,
            scrollable: false,
            grow: false,
        }
    );

    const inputId = id || getUUID("", "search-input");
    const unlabeledName = label
        ? undefined
        : ariaLabel || placeholder || undefined;

    return (
        <div className={`flex flex-col space-y-1 ${className}`}>
            {label && (
                <label
                    htmlFor={inputId}
                    className={`text-sm ${labelStyles.textColor}`}
                >
                    {label}
                </label>
            )}
            <div className="relative">
                {/* Centred with flex on the input's full height, not a
                    translate (which needs Tailwind's base layer, DASH-279). */}
                <span
                    aria-hidden="true"
                    className={`dr-search-icon pointer-events-none absolute inset-y-0 left-3 flex items-center ${styles.textColor} opacity-70`}
                >
                    <FontAwesomeIcon icon={icon} />
                </span>
                <input
                    {...htmlProps}
                    id={inputId}
                    aria-label={unlabeledName}
                    type="search"
                    value={value}
                    onChange={(event) => dispatchInputChange(onChange, event)}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`dr-input w-full border pl-10 pr-3 py-2 ${styles.string} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 ${styles.focusRingColor || ""} ${inputClassName}`}
                />
            </div>
        </div>
    );
};

export { SearchInput };
