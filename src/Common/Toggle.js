import { Switch } from "./Input/Switch";
import { themeObjects } from "@dash/Utils/themeObjects";

/**
 * Deprecated (DASH-280): Toggle, Toggle2 and Toggle3 are now thin aliases of
 * `Switch`, so there is one on/off control. Existing callers keep working:
 * `enabled` → `checked`, `setEnabled` → `onChange`, `text` or children →
 * `label`, and every other prop (theme={false}, backgroundColor,
 * hoverBackgroundColor, …) still reaches the theme lookup.
 *
 * Each keeps its own theme entry ("toggle", "toggle-2", "toggle-3", so Theme
 * Studio overrides still apply), its old track and knob sizes, its gap and
 * its label size. New code uses `Switch` (`size="sm"`,
 * `labelPosition="start"`).
 *
 * @deprecated Use Switch.
 */
function makeToggle(themeObject, size, gap, labelSize) {
    function ToggleAlias({
        text = "",
        enabled = false,
        setEnabled,
        disabled = false,
        className = "",
        children,
        ariaLabel = null,
        id = null,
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
                themeObject={themeObject}
                gap={gap}
                labelSize={labelSize}
            />
        );
    }
    return ToggleAlias;
}

/** @deprecated Use `<Switch />`. 44×24 track, 20px knob, 8px gap. */
const Toggle = makeToggle(themeObjects.TOGGLE, "toggle", "gap-2", "text-sm");
/** @deprecated Use `<Switch size="sm" />`. 36×20 track, 16px knob. */
const Toggle2 = makeToggle(
    themeObjects.TOGGLE_2,
    "toggle-2",
    "gap-2",
    "text-sm"
);
/** @deprecated Use `<Switch size="xs" />`. 28×16 track, 12px knob, 12px label. */
const Toggle3 = makeToggle(
    themeObjects.TOGGLE_3,
    "toggle-3",
    "gap-1.5",
    "text-xs"
);

export { Toggle, Toggle2, Toggle3 };
