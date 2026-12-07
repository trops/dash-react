import React from "react";
import { useDashTokens } from "@dash/Hooks/useDashTokens";

/**
 * A settings field (DASH-293, from the Bot settings mockup): a semibold
 * label, an optional hint, then the control(s), 6px apart. The hint sits
 * between the label and the control, or under the control with `hintBelow`.
 * All text is 14px.
 *
 * Give the control its own accessible name (`ariaLabel`); Field draws the
 * label but doesn't wire it. For a form input that needs a required mark,
 * an error and label wiring, use FormField.
 *
 * @param {object} props
 * @param {React.ReactNode} [props.label]
 * @param {React.ReactNode} [props.hint]  only what the screen doesn't show
 * @param {boolean} [props.hintBelow]  the hint under the control
 * @param {string} [props.className]
 * @param {string} [props.testId]
 */
export function Field({
    label = null,
    hint = null,
    hintBelow = false,
    className = "",
    testId,
    children,
}) {
    const t = useDashTokens();
    const hintEl = hint ? (
        <span className={`text-sm ${t.muted}`}>{hint}</span>
    ) : null;
    return (
        <div
            className={`flex flex-col gap-1.5 ${className}`}
            data-testid={testId}
        >
            {label ? (
                <span className={`text-sm font-semibold ${t.text}`}>
                    {label}
                </span>
            ) : null}
            {hintBelow ? null : hintEl}
            {children}
            {hintBelow ? hintEl : null}
        </div>
    );
}
