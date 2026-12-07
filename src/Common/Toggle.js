import { Switch } from "./Input/Switch";

/**
 * Deprecated (DASH-280): Toggle, Toggle2 and Toggle3 are now thin aliases of
 * `Switch`, so there is one on/off control. Existing callers keep working:
 * `enabled` → `checked`, `setEnabled` → `onChange`, `text` or children →
 * `label`. New code uses `Switch` (`size="sm"`, `labelPosition="start"`).
 *
 * Toggle is the 44×24 switch, Toggle2 the 34×19 one (size "sm") and Toggle3
 * the 30×17 one (size "xs"), each the nearest Switch size to what it was.
 *
 * @deprecated Use Switch.
 */
function Toggle({
    text = "",
    enabled = false,
    setEnabled,
    disabled = false,
    className = "",
    children,
    ariaLabel = null,
    id = null,
    size = "md",
    ...props
}) {
    return (
        <Switch
            {...props}
            label={children !== undefined ? children : text}
            checked={enabled}
            onChange={(next) => setEnabled && setEnabled(next)}
            disabled={disabled}
            className={className}
            ariaLabel={ariaLabel}
            id={id}
            size={size}
        />
    );
}

/** @deprecated Use `<Switch size="sm" />`. */
function Toggle2(props) {
    return <Toggle size="sm" {...props} />;
}

/** @deprecated Use `<Switch size="xs" />`. */
function Toggle3(props) {
    return <Toggle size="xs" {...props} />;
}

export { Toggle, Toggle2, Toggle3 };
