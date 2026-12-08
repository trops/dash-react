import { useContext, useState } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";
import { dispatchInputChange } from "./dispatchInputChange";
import { colorSchemeFor } from "../CodeEditor/editorTheme";
import { getStatusColors } from "@dash/Utils/statusColors";
import { ButtonIcon } from "../ButtonIcon";

const InputText = ({
    label = "",
    value = "",
    onChange = () => {},
    placeholder = "",
    type = "text",
    id = null,
    // Accessible name when there's no visible `label` (falls back to the placeholder).
    ariaLabel = null,
    className = "",
    inputClassName = "",
    autoFocus = false,
    disabled = false,
    // Style override props
    backgroundColor = null,
    textColor = null,
    borderColor = null,
    placeholderTextColor = null,
    focusRingColor = null,
    focusBorderColor = null,
    // Density overrides — pass alternate Tailwind class strings for
    // compact form contexts (e.g. inline filter inputs in a sidebar).
    height = "h-10",
    padding = "px-3 py-2",
    // A secret (type="password") gets a Show / Hide eye beside it (DASH-298).
    // `onReveal` runs when it's first shown: a caller that keeps a saved
    // secret out of the field loads it then.
    revealable = false,
    onReveal = null,
    ...htmlProps
}) => {
    const [revealed, setRevealed] = useState(false);
    const canReveal = revealable && type === "password";
    const { currentTheme, themeVariant } = useContext(ThemeContext);
    // A field that fails its check (aria-invalid, e.g. set by FormField's
    // error) gets the error border, so the message isn't the only sign.
    // Any aria-invalid value but false counts (true, "grammar", "spelling").
    // Aurora draws the same edge in CSS (designSystem.css), focus included.
    const ariaInvalid = htmlProps["aria-invalid"];
    const invalid =
        ariaInvalid !== undefined &&
        ariaInvalid !== null &&
        ariaInvalid !== false &&
        ariaInvalid !== "false";
    const styles = getStylesForItem(themeObjects.INPUT_TEXT, currentTheme, {
        backgroundColor,
        textColor,
        borderColor:
            borderColor ||
            (invalid ? getStatusColors(themeVariant).error.accentBorder : null),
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

    const inputId = id || getUUID("", "input-text");
    const unlabeledName = label
        ? undefined
        : ariaLabel || placeholder || undefined;

    const input = (
        <input
            {...htmlProps}
            // Native picker icons/popups (date, time, color) follow
            // the light/dark variant instead of the OS default.
            style={{
                colorScheme: colorSchemeFor(themeVariant),
                ...htmlProps.style,
            }}
            id={inputId}
            aria-label={unlabeledName}
            type={canReveal && revealed ? "text" : type}
            value={value}
            onChange={(event) => dispatchInputChange(onChange, event)}
            placeholder={placeholder}
            disabled={disabled}
            autoFocus={autoFocus}
            className={`dr-input w-full ${height} border shadow-sm ${padding} ${styles.string} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 ${styles.focusRingColor || ""} ${inputClassName}`}
        />
    );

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
            {canReveal ? (
                <div className="flex flex-row items-center gap-2">
                    <div className="flex-1 min-w-0">{input}</div>
                    <ButtonIcon
                        icon={revealed ? "eye-slash" : "eye"}
                        ariaLabel={`${revealed ? "Hide" : "Show"} ${
                            label || ariaLabel || placeholder || "value"
                        }`}
                        ariaPressed={revealed}
                        onClick={() => {
                            if (!revealed && onReveal) onReveal();
                            setRevealed((r) => !r);
                        }}
                    />
                </div>
            ) : (
                input
            )}
        </div>
    );
};

export { InputText };
