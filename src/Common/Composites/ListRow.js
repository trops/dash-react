import React, { useContext, useId } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

/**
 * A list item on one line (design guide: "List rows"; less-is-more rule 5):
 *
 *   [leading] [icon] title ············ [control] [trailing] [>]
 *   details, under the row, while `expanded`
 *
 * - `leading`: a Checkbox (or other control) before the title, outside the
 *   row's button, so ticking it doesn't open the row.
 * - `control`: the row's one control (a Switch, a select), always visible.
 * - `trailing`: quiet row actions (ButtonIcon3s); in Aurora they show on
 *   hover or focus.
 * - `onToggle` + `expanded` + `details`: an expand arrow at the far right.
 *   When the row has no `onClick`, the title toggles it too.
 * - `chosen`: a ticked row in a pick list, faintly tinted; `selected` is
 *   the row open in a detail pane (an accent fill, no bar; DASH-284).
 * - `size`: "md" (default, 36px), "lg" (52px) for settings lists, or "sm"
 *   (32px) for dense sub-rows (a service's tool groups; DASH-280).
 * - `flush`: no padding at the row's outer edges, so it lines up with the
 *   box it sits in (a group row inside a tool picker, a trigger in a card).
 * - `meta`: an optional second line, kept for existing callers. New rows put
 *   what it would say in `details`.
 *
 * @param {{ title: React.ReactNode, meta?: React.ReactNode,
 *           icon?: string|React.ReactNode, leading?: React.ReactNode,
 *           control?: React.ReactNode, trailing?: React.ReactNode,
 *           details?: React.ReactNode, expanded?: boolean,
 *           onToggle?: (next: boolean) => void, expandLabel?: string,
 *           size?: "md"|"lg", selected?: boolean, chosen?: boolean,
 *           mono?: boolean,
 *           onClick?: () => void,
 *           ariaLabel?: string }} props
 */
export const ListRow = ({
    title,
    meta = null,
    icon = null,
    leading = null,
    control = null,
    trailing = null,
    details = null,
    expanded = false,
    onToggle = null,
    expandLabel = "Show details",
    // The row open in a detail pane: accent fill and aria-current.
    selected = false,
    // Ticked in a pick list (its leading checkbox is on): a quiet tint only.
    // Not "selected": a fainter tint, no aria-current.
    chosen = false,
    mono = false,
    onClick = null,
    ariaLabel = null,
    // DASH-284: marks the row as the current one (aria-current) without the
    // selected fill, for a row whose frame already shows it (a block in a
    // workflow line).
    ariaCurrent = false,
    // "md": 36px rows (lists of things). "lg": 52px rows, for settings lists
    // like a bot's skills and services (the Bot settings mockup).
    size = "md",
    flush = false,
    testId,
    className = "",
}) => {
    // The default context carries currentTheme: null — fall back to {}.
    const currentTheme = (useContext(ThemeContext) || {}).currentTheme || {};
    const muted = currentTheme["text-neutral-medium"] || "";
    const strong = currentTheme["text-neutral-light"] || "";
    const selectedBg = currentTheme["bg-neutral-very-dark"] || "";
    const detailsId = `dr-list-row-details-${useId().replace(/:/g, "")}`;

    const expandable = typeof onToggle === "function";
    const open = expandable && !!expanded;
    const toggle = expandable ? () => onToggle(!open) : null;
    // Without its own click, the title opens the details like the arrow.
    const mainClick = onClick || toggle;
    const Main = mainClick ? "button" : "div";
    const twoLines = !!meta;
    const showDetails = open && details !== null && details !== undefined;
    // Point at the details only while they're on screen.
    const expandAria = {
        "aria-expanded": open,
        "aria-controls": showDetails ? detailsId : undefined,
    };

    return (
        <div
            className={`dr-list-row group flex flex-row flex-wrap items-center gap-1 rounded-md ${selected ? `dr-list-row-selected ${selectedBg}` : ""} ${chosen && !selected ? "dr-list-row-chosen" : ""} ${open ? "dr-list-row-open" : ""} ${className}`}
            data-testid={testId}
            data-size={size === "md" ? undefined : size}
            data-flush={flush ? "true" : undefined}
        >
            {leading ? (
                <div
                    className={`dr-list-row-lead shrink-0 flex items-center ${flush ? "" : "pl-2.5"}`}
                >
                    {leading}
                </div>
            ) : null}
            <Main
                {...(mainClick ? { type: "button", onClick: mainClick } : {})}
                {...(!onClick && toggle ? expandAria : {})}
                aria-current={selected || ariaCurrent ? "true" : undefined}
                aria-label={ariaLabel || undefined}
                className={`dr-list-row-main flex-1 min-w-0 flex flex-row ${twoLines ? "items-start" : "items-center"} gap-2.5 ${leading ? "pl-2" : flush ? "pl-1" : "pl-3"} pr-3 ${size === "lg" ? "py-4" : size === "sm" ? "py-1.5" : "py-2"} text-left`}
            >
                {icon ? (
                    <span
                        className={`dr-list-row-icon shrink-0 ${twoLines ? "mt-0.5" : "flex items-center"} ${muted}`}
                        aria-hidden="true"
                    >
                        {typeof icon === "string" ? (
                            <FontAwesomeIcon
                                icon={icon}
                                className="h-3.5 w-3.5"
                            />
                        ) : (
                            icon
                        )}
                    </span>
                ) : null}
                <span className="flex flex-col min-w-0">
                    <span
                        className={`dr-list-row-title text-sm font-medium truncate ${mono ? "font-mono" : ""} ${strong}`}
                        // A truncated title stays reachable (guide checklist).
                        title={typeof title === "string" ? title : undefined}
                    >
                        {title}
                    </span>
                    {meta ? (
                        <span className={`dr-list-row-meta text-xs ${muted}`}>
                            {meta}
                        </span>
                    ) : null}
                </span>
            </Main>
            {control ? (
                <div className="dr-list-row-control shrink-0 flex items-center">
                    {control}
                </div>
            ) : null}
            {trailing ? (
                <div className="dr-list-row-trail flex flex-row items-center gap-1 pr-1">
                    {trailing}
                </div>
            ) : null}
            {expandable ? (
                <button
                    type="button"
                    onClick={toggle}
                    {...expandAria}
                    aria-label={expandLabel}
                    className={`dr-list-row-chevron shrink-0 flex h-7 w-7 ${flush ? "" : "mr-2"} items-center justify-center rounded-md ${muted}`}
                >
                    {/* Inline, so it shows whether or not the app has
                        registered Font Awesome's icon library. */}
                    <svg
                        viewBox="0 0 16 16"
                        aria-hidden="true"
                        focusable="false"
                        className={`h-3 w-3 transition-transform duration-150 ${open ? "rotate-90" : ""}`}
                    >
                        <path
                            d="M6 3.5 10.5 8 6 12.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            ) : null}
            {showDetails ? (
                // An inset box under the row, off the row's edges (John,
                // 2026-12-20: a container, not a full-width strip).
                <div className="basis-full min-w-0 pt-1 pb-3">
                    <div
                        id={detailsId}
                        className="dr-list-row-details min-w-0 px-3 py-2.5 border rounded-lg text-sm"
                    >
                        {details}
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default ListRow;
