import React from "react";
import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { ButtonIcon3 } from "../ButtonIcon";
import { Button2 } from "../Button";
import { useDashTokens } from "@dash/Hooks/useDashTokens";

/**
 * − value + (DASH-293, the Bot settings mockup's Max turns): two 30px
 * outline ButtonIcon3 squares around the value in mono, stepping by `step`
 * within `min`..`max`.
 *
 * With a `defaultValue`, a muted "Default" follows while the value is the
 * default; otherwise a small "Use default (N)" button puts it back. Without
 * one, nothing follows.
 *
 * The buttons are named "Decrease" / "Increase", or "Fewer {unit}" / "More
 * {unit}" with `unit`. Wrap it in a Field for its label.
 *
 * @param {object} props
 * @param {number} props.value
 * @param {(n: number) => void} props.onChange
 * @param {number} [props.min]
 * @param {number} [props.max]
 * @param {number} [props.step]
 * @param {number|null} [props.defaultValue]  null: no default to go back to
 * @param {boolean} [props.isDefault]  overrides `value === defaultValue`
 * @param {() => void} [props.onUseDefault]  default: onChange(defaultValue)
 * @param {React.ReactNode} [props.defaultHint]  "Default"
 * @param {string} [props.useDefaultTitle]  "Use default (N)"
 * @param {string} [props.unit]  e.g. "turns": "Fewer turns" / "More turns"
 * @param {string} [props.ariaLabel]  names the group
 * @param {boolean} [props.disabled]
 * @param {string} [props.testId]
 */
export function NumberStepper({
    value,
    onChange = () => {},
    min = -Infinity,
    max = Infinity,
    step = 1,
    defaultValue = null,
    isDefault,
    onUseDefault,
    defaultHint = "Default",
    useDefaultTitle,
    unit = null,
    ariaLabel,
    disabled = false,
    testId,
}) {
    const t = useDashTokens();
    const hasDefault =
        isDefault !== undefined ||
        (defaultValue !== null && defaultValue !== undefined);
    const atDefault =
        isDefault !== undefined ? isDefault : value === defaultValue;
    const fewer = unit ? `Fewer ${unit}` : "Decrease";
    const more = unit ? `More ${unit}` : "Increase";
    return (
        <div
            className="flex items-center gap-2.5"
            role="group"
            aria-label={ariaLabel}
            data-testid={testId}
        >
            <ButtonIcon3
                icon={faMinus}
                variant="outline"
                size="sm"
                ariaLabel={fewer}
                disabled={disabled || value <= min}
                onClick={() => onChange(Math.max(min, value - step))}
            />
            <span
                className={`font-mono text-sm text-center min-w-[28px] ${t.text}`}
                aria-live="polite"
            >
                {value}
            </span>
            <ButtonIcon3
                icon={faPlus}
                variant="outline"
                size="sm"
                ariaLabel={more}
                disabled={disabled || value >= max}
                onClick={() => onChange(Math.min(max, value + step))}
            />
            {!hasDefault ? null : atDefault ? (
                <span className={`text-sm ${t.muted}`}>{defaultHint}</span>
            ) : (
                <Button2
                    size="sm"
                    className="ml-1.5"
                    disabled={disabled}
                    title={
                        useDefaultTitle ||
                        (defaultValue !== null && defaultValue !== undefined
                            ? `Use default (${defaultValue})`
                            : "Use default")
                    }
                    onClick={() =>
                        onUseDefault ? onUseDefault() : onChange(defaultValue)
                    }
                />
            )}
        </div>
    );
}
