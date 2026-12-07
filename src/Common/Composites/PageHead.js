import React from "react";
import { Card } from "../Card";
import { SectionLabel } from "../Text/SectionLabel";
import { SubHeading } from "../Text/Heading";
import { useDashTokens } from "@dash/Hooks/useDashTokens";

/**
 * A settings page's heading (DASH-293, from the Bot settings mockup): the
 * page title, then up to two outline boxes side by side, "What this is" and
 * "When you'd change it". Each box shows only when its text is given; with
 * neither it's just the title.
 *
 * Returns the title and the boxes as siblings, so the page's own gap spaces
 * them (a `flex flex-col gap-3` body).
 *
 * @param {object} props
 * @param {React.ReactNode} props.title  the page title (an h1)
 * @param {React.ReactNode} [props.what]  what this page is
 * @param {React.ReactNode} [props.when]  when someone would change it
 * @param {string} [props.whatLabel]  "What this is"
 * @param {string} [props.whenLabel]  "When you'd change it"
 * @param {string} [props.testId]  on the boxes' row
 */
export function PageHead({
    title,
    what = null,
    when = null,
    whatLabel = "What this is",
    whenLabel = "When you'd change it",
    testId,
}) {
    const t = useDashTokens();
    const box = (label, text) => (
        <Card
            key={label}
            variant="outline"
            padding="px-3 py-2.5"
            className="flex-1"
        >
            <div className="flex flex-col gap-1">
                <SectionLabel variant="sans" weight="semibold">
                    {label}
                </SectionLabel>
                <span className={`text-sm ${t.text}`}>{text}</span>
            </div>
        </Card>
    );
    const boxes = [
        what ? box(whatLabel, what) : null,
        when ? box(whenLabel, when) : null,
    ].filter(Boolean);
    return (
        <>
            <SubHeading as="h1" title={title} padding={false} />
            {boxes.length ? (
                <div
                    className={`grid ${boxes.length === 2 ? "grid-cols-2" : "grid-cols-1"} gap-3`}
                    data-testid={testId}
                >
                    {boxes}
                </div>
            ) : null}
        </>
    );
}
