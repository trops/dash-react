import React, { useState } from "react";
import { Card } from "../Card";
import { Button3 } from "../Button";
import { SectionLabel } from "../Text/SectionLabel";
import { useDashTokens } from "@dash/Hooks/useDashTokens";

/**
 * "Clear all" in a list's section heading: a ghost Button3 that reads as a
 * link, at 14px (DASH-294). Size lg is Aurora's 14px button text; the
 * 16px line height and no vertical padding keep it inside the heading row's
 * height (the 12px label sets it). The color is the strong accent role: the
 * plain accent text is under 4.5:1 on an outline card's fill in some light
 * themes (theme-1's blue).
 */
function ClearAll({ onClick, label = "Clear all", ariaLabel }) {
    const t = useDashTokens();
    return (
        <Button3
            title={label}
            ariaLabel={ariaLabel}
            size="lg"
            padding="px-1.5 py-0"
            className={`text-sm leading-4 ${t.accentStrong}`}
            onClick={onClick}
        />
    );
}

/** A section heading inside the list, with its action at the right. */
function ListHead({ label, action = null, first = false }) {
    const t = useDashTokens();
    return (
        <div
            className={`flex items-center justify-between px-3 pt-2.5 pb-1 ${first ? "" : `border-t ${t.hairline}`}`}
        >
            <SectionLabel variant="sans" weight="semibold">
                {label}
            </SectionLabel>
            {action}
        </div>
    );
}

/**
 * Which rows show: the first `initialCount` across the sections (all of
 * them with `showAll`), and how many are hidden. Empty sections are dropped.
 */
function visibleRows(sections, initialCount, showAll) {
    let shown = 0;
    let hidden = 0;
    const parts = (sections || [])
        .filter((s) => s.items && s.items.length > 0)
        .map((s, si) => {
            const rows = [];
            s.items.forEach((item) => {
                if (showAll || shown < initialCount) {
                    rows.push(item);
                    shown += 1;
                } else {
                    hidden += 1;
                }
            });
            return { ...s, rows, first: si === 0 };
        })
        .filter((s) => s.rows.length > 0);
    return { parts, hidden };
}

/**
 * One bordered list in labelled sections (DASH-293; design guide "Less is
 * more": one list, the chosen items on top). It never scrolls inside: past
 * `initialCount` rows a "Show N more" button shows the rest.
 *
 * Each section is `{ label, items, action?, onClearAll?, clearAllLabel? }`.
 * `items` need a unique `key`; `renderRow(item)` draws each one (a ListRow
 * with `className="rounded-none"`). `onClearAll` puts a "Clear all" link in
 * the section's heading; `action` puts any other node there.
 *
 * `showAll` is optional: leave it out and the list keeps its own state; pass
 * it (e.g. `all || query !== ""`, so a search shows every match) and set it
 * from `onShowAll`.
 *
 * @param {object} props
 * @param {Array<{label: string, items: Array<{key: string}>, action?: React.ReactNode, onClearAll?: Function, clearAllLabel?: string}>} props.sections
 * @param {(item: object) => React.ReactNode} props.renderRow
 * @param {number} [props.initialCount]  rows shown before "Show N more"
 * @param {boolean} [props.showAll]
 * @param {() => void} [props.onShowAll]
 * @param {React.ReactNode} [props.empty]  shown when no section has items
 * @param {string} [props.testId]  on the bordered box
 */
export function OneList({
    sections,
    renderRow,
    initialCount = Infinity,
    showAll,
    onShowAll = () => {},
    empty = null,
    testId,
}) {
    const t = useDashTokens();
    const [ownAll, setOwnAll] = useState(false);
    const all = showAll === undefined ? ownAll : showAll;
    const { parts, hidden } = visibleRows(sections, initialCount, all);
    return (
        <>
            <Card
                variant="outline"
                padding="p-0"
                className="overflow-hidden"
                testId={testId}
            >
                {parts.length === 0 && empty ? (
                    <div className={`px-3 py-2.5 text-sm ${t.muted}`}>
                        {empty}
                    </div>
                ) : null}
                {parts.map((s) => (
                    <div key={s.label} role="group" aria-label={s.label}>
                        <ListHead
                            label={s.label}
                            first={s.first}
                            action={
                                s.action ||
                                (s.onClearAll ? (
                                    <ClearAll
                                        label={s.clearAllLabel}
                                        ariaLabel={`Clear all: ${s.label}`}
                                        onClick={s.onClearAll}
                                    />
                                ) : null)
                            }
                        />
                        {s.rows.map((item, i) => (
                            <div
                                key={item.key}
                                className={i ? `border-t ${t.hairline}` : ""}
                            >
                                {renderRow(item)}
                            </div>
                        ))}
                    </div>
                ))}
            </Card>
            {hidden > 0 ? (
                <div>
                    <Button3
                        title={`Show ${hidden} more`}
                        size="sm"
                        onClick={() => {
                            setOwnAll(true);
                            onShowAll();
                        }}
                    />
                </div>
            ) : null}
        </>
    );
}

// The same "Clear all" link, for a heading OneList doesn't draw.
OneList.ClearAll = ClearAll;
