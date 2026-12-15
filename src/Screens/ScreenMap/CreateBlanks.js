import React, { useState } from "react";
import {
    faArrowLeft,
    faArrowRight,
    faArrowUpRightFromSquare,
    faBolt,
    faBook,
    faChartColumn,
    faCircleCheck,
    faCode,
    faDroplet,
    faEye,
    faGear,
    faGlobe,
    faMagnifyingGlass,
    faPlug,
    faShapes,
    faShuffle,
    faSwatchbook,
    faTerminal,
    faWrench,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SelectableCard } from "../../Common/Composites/SelectableCard";
import { Button, Button2, Button3 } from "../../Common/Button";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { Tabs3 } from "../../Common/Tabs";
import { InputText } from "../../Common/Input/InputText";
import { TextArea } from "../../Common/Input/TextArea";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SelectInput } from "../../Common/Input/SelectInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { col, row } from "./Frame";

/**
 * The three blank ways that are today's own full screens, drawn whole
 * inside Create (John, 2026-12-14, "Draw them first"). Each is copied
 * from the app as it is in v0.0.1205 (Dash Test screenshots), not
 * redesigned: the Widget Builder's Build by hand, the New theme window,
 * and Settings › Skills' Write one. Only the window's title bar is
 * Create's ("Making a widget", ← Back, ✕), like the blank bot.
 */

const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" };
const HAIR = "1px solid var(--hairline)";

/* ───────────────────────── Widget Builder ───────────────────────── */

// dash-electron composer/composerSampleLayouts.js INTENTS, verbatim.
const INTENTS = [
    {
        id: "search",
        label: "Search",
        icon: faMagnifyingGlass,
        tagline: "Find or filter data — input on top, results below.",
    },
    {
        id: "view",
        label: "View",
        icon: faChartColumn,
        tagline: "Show data, stats, or records — a read-only surface.",
    },
    {
        id: "act",
        label: "Act",
        icon: faBolt,
        tagline: "Submit a form or fire an action — inputs + a button.",
    },
    {
        id: "else",
        label: "Custom",
        icon: faShapes,
        tagline: "Start from a blank layout.",
    },
    {
        id: "provider",
        label: "Provider",
        icon: faPlug,
        tagline:
            "Start from a service — Slack, Algolia, Google Drive, GitHub, etc.",
    },
];

// SAMPLE_LAYOUTS, verbatim (label, intents, description, outline).
const L = (label, intents, description, outline) => ({
    label,
    intents,
    description,
    outline: outline.join("\n"),
});
const LAYOUTS = [
    L(
        "Algolia rules list",
        ["search", "view", "provider"],
        "Modeled on AlgoliaRulesList: title + filter input + result list, perfect for browsing query rules per index.",
        [
            "Panel",
            " ├─ SubHeading2 (Algolia Rules)",
            " ├─ SubHeading3 (Index rules)",
            " ├─ SearchInput",
            " └─ DataList",
        ]
    ),
    L(
        "GitHub PR list",
        ["view", "provider"],
        "Modeled on GitHubPRList: open PRs for a repo with a refresh button. Publishes prSelected on row click.",
        [
            "Panel",
            " ├─ SubHeading2 (Open Pull Requests)",
            " ├─ SubHeading3 (Repository)",
            " ├─ DataList",
            " └─ Button (Refresh)",
        ]
    ),
    L(
        "Slack channel list",
        ["view", "search", "provider"],
        "Modeled on SlackListChannels: scrollable list of channels with a filter. Publishes channelSelected for paired widgets.",
        [
            "Panel",
            " ├─ SubHeading2 (Slack Channels)",
            " ├─ SearchInput",
            " └─ DataList",
        ]
    ),
    L(
        "Gmail unread stat",
        ["view", "provider"],
        "Modeled on GmailUnreadCount: single big number for unread email with a refresh button. The stat-tile template.",
        [
            "Panel",
            " ├─ SubHeading2 (Unread Email)",
            " ├─ Heading2 (0)",
            " ├─ Paragraph",
            " └─ Button (Refresh)",
        ]
    ),
    L(
        "Drive recent files",
        ["view", "provider"],
        "Modeled on GoogleDriveRecentFiles: list of recently modified files with a refresh.",
        [
            "Panel",
            " ├─ SubHeading2 (Recent Files)",
            " ├─ DataList",
            " └─ Button (Refresh)",
        ]
    ),
    L(
        "Notion page search",
        ["search", "provider"],
        "Modeled on NotionPageSearch: debounced search input + result list of pages. Publishes pageSelected on click.",
        [
            "Panel",
            " ├─ SubHeading2 (Notion Search)",
            " ├─ SearchInput",
            " └─ DataList",
        ]
    ),
    L(
        "Filesystem tree",
        ["view", "provider"],
        "Modeled on FilesystemDirectoryViewer: title + root path sub-label + tree list of directory contents.",
        [
            "Panel",
            " ├─ SubHeading2 (Files)",
            " ├─ SubHeading3 (Root path)",
            " └─ DataList",
        ]
    ),
    L(
        "Search & list",
        ["search"],
        "Type-ahead search across a provider, with a list of matching items below.",
        ["Panel", " ├─ SubHeading2", " ├─ SearchInput", " └─ DataList"]
    ),
    L(
        "Two-column split",
        ["search", "view", "else"],
        "Two side-by-side cards. Drop different content in each — filters + results, metrics + chart, etc.",
        ["Panel", " └─ [ Card | Card ]"]
    ),
    L(
        "Stat tile",
        ["view"],
        "Single big number on a titled panel. The conventions-sanctioned use of Heading2 inside a widget.",
        [
            "Panel",
            " ├─ SubHeading2",
            " ├─ Heading2 (the number)",
            " └─ Paragraph (label)",
        ]
    ),
    L(
        "Table viewer",
        ["view"],
        "Titled panel containing a Table. Wire Table.data to a provider fetch.",
        ["Panel", " ├─ SubHeading2", " └─ Table"]
    ),
    L(
        "Submit form",
        ["act"],
        "Two text inputs and a submit button. Wire the button's onClick to a tool that reads the inputs.",
        [
            "Panel",
            " ├─ SubHeading2",
            " ├─ InputText",
            " ├─ InputText",
            " └─ Button",
        ]
    ),
];

// VALID_CATEGORIES (the install footer's picker).
const CATEGORIES = [
    "general",
    "utilities",
    "productivity",
    "development",
    "social",
    "media",
    "finance",
    "health",
    "education",
    "entertainment",
];

const TABS = [
    ["preview", "Preview", faEye],
    ["code", "Code", faCode],
    ["configure", "Configure", faGear],
    ["logs", "Logs", faTerminal],
    ["checks", "Style checks", faCircleCheck],
];

/** An outline's components, e.g. ["SubHeading2", "Algolia Rules"]. */
const partsOf = (outline) =>
    outline
        .split("\n")
        .slice(1)
        .map((l) => l.replace(/^[\s├└─│]+/, ""))
        .map((l) => {
            const m = l.match(/^(\S+)(?: \((.*)\))?$/);
            return m ? [m[1], m[2] || ""] : [l, ""];
        });

/** The Preview tab with a starter: the starter's components, drawn. */
function ComposedPreview({ layout }) {
    const t = useDashTokens();
    const box = {
        border: HAIR,
        borderRadius: 8,
        minHeight: 120,
    };
    return (
        <div
            className={t.well}
            style={col({
                gap: 16,
                padding: 24,
                borderRadius: 12,
                border: HAIR,
                minHeight: 420,
            })}
        >
            {partsOf(layout.outline).map(([kind, arg], i) => {
                if (kind === "SubHeading2")
                    return (
                        <span key={i} className={`text-xl ${t.text}`}>
                            {arg || "Section title"}
                        </span>
                    );
                if (kind === "SubHeading3")
                    return (
                        <span key={i} className={`text-lg ${t.muted}`}>
                            {arg}
                        </span>
                    );
                if (kind === "SearchInput")
                    return (
                        <SearchInput
                            key={i}
                            ariaLabel="Filter"
                            placeholder="Filter…"
                            value=""
                            onChange={() => {}}
                        />
                    );
                if (kind === "InputText")
                    return (
                        <InputText
                            key={i}
                            ariaLabel={i === 2 ? "Name" : "Notes"}
                            placeholder={i === 2 ? "Name" : "Notes"}
                            value=""
                            onChange={() => {}}
                        />
                    );
                if (kind === "Button")
                    return (
                        <div key={i}>
                            <Button2 size="sm" title={arg || "Submit"} />
                        </div>
                    );
                if (kind === "Heading2")
                    return (
                        <span
                            key={i}
                            className={`text-3xl font-semibold ${t.text}`}
                        >
                            0
                        </span>
                    );
                if (kind === "Paragraph")
                    return (
                        <span key={i} className={`text-sm ${t.muted}`}>
                            Label
                        </span>
                    );
                if (kind === "[")
                    return (
                        <div key={i} style={row({ gap: 12 })}>
                            <div style={{ ...box, flex: 1 }} />
                            <div style={{ ...box, flex: 1 }} />
                        </div>
                    );
                return <div key={i} style={box} aria-label={kind} />;
            })}
        </div>
    );
}

/** A tab other than Preview, as the builder shows it for a new widget. */
function OtherTab({ tab, layout }) {
    const t = useDashTokens();
    if (tab === "code")
        return (
            <div style={row({ flex: 1, minHeight: 0, alignItems: "stretch" })}>
                <div
                    style={col({
                        width: 200,
                        gap: 4,
                        padding: 12,
                        borderRight: HAIR,
                    })}
                >
                    <SectionLabel text="Files" />
                    <span className={`text-sm ${t.text}`} style={mono}>
                        ComposedWidget.js
                    </span>
                    <span className={`text-sm ${t.muted}`} style={mono}>
                        ComposedWidget.dash.js
                    </span>
                </div>
                <pre
                    className={`text-xs ${t.muted}`}
                    style={{ ...mono, margin: 0, padding: 16, flex: 1 }}
                >
                    {`import React from "react";
import { Panel, SubHeading2, EmptyState } from "@trops/dash-react";

export default function ComposedWidget() {
    return (
        <Panel>
            <div className="flex flex-col gap-4 h-full overflow-y-auto">
                <SubHeading2 title="${
                    layout ? partsOf(layout.outline)[0][1] : "Composed"
                }" />
                …
            </div>
        </Panel>
    );
}`}
                </pre>
            </div>
        );
    if (tab === "configure")
        return (
            <div style={col({ gap: 20, padding: 20 })}>
                <SubHeading3 title="Widget Info" padding={false} />
                {["Display Name", "Workspace", "Author"].map((f) => (
                    <div key={f} style={col({ gap: 6 })}>
                        <span className={`text-sm ${t.text}`}>{f}</span>
                        <InputText ariaLabel={f} value="" onChange={() => {}} />
                    </div>
                ))}
                {[
                    [
                        "Providers",
                        "No providers configured. Add one if your widget connects to an external service.",
                    ],
                    [
                        "Events (Published)",
                        "No events. Add events your widget publishes for other widgets to listen to.",
                    ],
                    [
                        "Event Handlers (Subscribed)",
                        "No handlers. Add handlers to listen for events from other widgets.",
                    ],
                    [
                        "Scheduled Tasks",
                        "No scheduled tasks. Add named handlers the framework can run on a schedule.",
                    ],
                ].map(([h, e]) => (
                    <div key={h} style={col({ gap: 6 })}>
                        <div style={row({ justifyContent: "space-between" })}>
                            <SubHeading3 title={h} padding={false} />
                            <Button3 size="sm" title="Add" />
                        </div>
                        <Caption>{e}</Caption>
                    </div>
                ))}
            </div>
        );
    if (tab === "logs")
        return (
            <div style={col({ flex: 1 })}>
                <div
                    style={row({
                        gap: 12,
                        padding: "8px 16px",
                        borderBottom: HAIR,
                    })}
                >
                    <span className={`text-xs ${t.muted}`}>0 events</span>
                    <span style={{ flex: 1 }} />
                    <Checkbox label="Errors only" onChange={() => {}} />
                    <Button3 size="sm" title="Clear" />
                </div>
                <div
                    style={col({
                        flex: 1,
                        gap: 6,
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 48,
                    })}
                >
                    <span className={`text-sm ${t.text}`}>No logs yet</span>
                    <Caption>
                        Interact with the preview to see its logs here.
                    </Caption>
                </div>
            </div>
        );
    return (
        <div style={col({ gap: 12, padding: 20 })}>
            <span className={`text-sm font-semibold ${t.text}`}>
                Scoring ComposedWidget
            </span>
            <Caption>
                The scorecard runs over the widget code in the editor. Fix what
                fails in the Code tab.
            </Caption>
            <span className={`text-sm ${t.text}`}>All 8 style checks pass</span>
            <Caption>8 pass · 0 fail · 12 n/a</Caption>
            {[
                "Title uses SubHeading2 (or Heading2/Heading3 for numeric display) — never raw Heading.",
                "Root container uses flex flex-col gap-4 h-full overflow-y-auto (or an equivalent visible-spacing equivalent).",
            ].map((c) => (
                <span key={c} className={`text-sm ${t.muted}`}>
                    ✓ {c}
                </span>
            ))}
        </div>
    );
}

/**
 * The Widget Builder, Build by hand (WidgetBuilderModal + QuickStartPane):
 * Preview · Code · Configure · Logs · Style checks on the left; Widget
 * name and the kind → starter layouts → Composition on the right. A
 * starter adds Save as draft, Open in editor and the install footer
 * (Category, Install widget).
 */
export function WidgetBuilderBlank({ onAskAi, onMade }) {
    const t = useDashTokens();
    const [tab, setTab] = useState("preview");
    const [kind, setKind] = useState(null);
    const [layout, setLayout] = useState(null);
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const intent = INTENTS.find((i) => i.id === kind);
    const label = (txt) => <span className={`text-sm ${t.text}`}>{txt}</span>;
    const display = name.trim();
    return (
        <div style={row({ flex: 1, minHeight: 0, alignItems: "stretch" })}>
            {/* Left: the tabs and what they show. */}
            <div style={col({ flex: 1, minWidth: 0, minHeight: 0 })}>
                <div
                    style={row({
                        gap: 4,
                        padding: "6px 12px",
                        flexWrap: "wrap",
                        borderBottom: HAIR,
                    })}
                >
                    <Tabs3 value={tab} onValueChange={setTab}>
                        <Tabs3.List>
                            {TABS.map(([v, txt, icon]) => (
                                <Tabs3.Trigger key={v} value={v}>
                                    <span style={row({ gap: 6 })}>
                                        <FontAwesomeIcon
                                            icon={icon}
                                            className="h-3 w-3"
                                        />
                                        {txt}
                                    </span>
                                </Tabs3.Trigger>
                            ))}
                        </Tabs3.List>
                    </Tabs3>
                    <span style={{ flex: 1 }} />
                    {layout ? (
                        <>
                            <span
                                className={`text-xs whitespace-nowrap ${t.text}`}
                            >
                                Unsaved changes
                            </span>
                            <Button3 size="sm" title="Save as draft" />
                            <Button3
                                size="sm"
                                title={
                                    <span style={row({ gap: 6 })}>
                                        <FontAwesomeIcon
                                            icon={faArrowUpRightFromSquare}
                                            className="h-3 w-3"
                                        />
                                        Open in editor
                                    </span>
                                }
                            />
                        </>
                    ) : null}
                </div>
                <div
                    style={col({
                        flex: 1,
                        minHeight: 0,
                        overflow: "auto",
                        padding: tab === "preview" ? 24 : 0,
                    })}
                >
                    {tab !== "preview" ? (
                        <OtherTab tab={tab} layout={layout} />
                    ) : layout ? (
                        <ComposedPreview layout={layout} />
                    ) : (
                        <div
                            style={col({
                                flex: 1,
                                gap: 16,
                                alignItems: "center",
                                justifyContent: "center",
                            })}
                        >
                            <span
                                className={t.well}
                                style={{
                                    width: 64,
                                    height: 64,
                                    borderRadius: 12,
                                    border: HAIR,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <FontAwesomeIcon
                                    icon={faWrench}
                                    className={`h-6 w-6 ${t.text}`}
                                />
                            </span>
                            <span
                                className={`text-sm ${t.text}`}
                                style={{ maxWidth: 380, textAlign: "center" }}
                            >
                                Pick a kind of widget on the right — it shows
                                here as you build it.
                            </span>
                        </div>
                    )}
                </div>
                {layout ? (
                    <div
                        style={row({
                            gap: 12,
                            padding: "12px 24px",
                            borderTop: HAIR,
                        })}
                    >
                        <span className={`text-xs ${t.muted}`}>
                            {display
                                ? `Goes into your widgets as ${display}`
                                : "Name the widget on the right to install it"}
                        </span>
                        <span style={{ flex: 1 }} />
                        <div style={{ width: 170 }}>
                            <SelectInput
                                ariaLabel="Category"
                                value={category}
                                onChange={setCategory}
                                options={[
                                    { value: "", label: "Category" },
                                    ...CATEGORIES.map((c) => ({
                                        value: c,
                                        label: c,
                                    })),
                                ]}
                            />
                        </div>
                        <Button
                            size="sm"
                            title="Install widget"
                            disabled={!display || !category}
                            onClick={() => onMade(display)}
                        />
                    </div>
                ) : null}
            </div>
            {/* Right: name, then kind → starter layouts → Composition. */}
            <div
                style={col({
                    width: 380,
                    flex: "none",
                    minHeight: 0,
                    borderLeft: HAIR,
                })}
            >
                <div style={col({ gap: 6, padding: 12, borderBottom: HAIR })}>
                    {label("Widget name")}
                    <InputText
                        ariaLabel="Widget name"
                        placeholder="Name it, e.g. OrderLookup"
                        value={name}
                        onChange={setName}
                    />
                </div>
                <div
                    style={col({
                        flex: 1,
                        minHeight: 0,
                        overflow: "auto",
                        gap: 12,
                        padding: 16,
                    })}
                >
                    {layout ? (
                        <>
                            <span className={`text-sm font-semibold ${t.text}`}>
                                Composition
                            </span>
                            <div
                                className={t.well}
                                style={col({
                                    gap: 8,
                                    padding: 12,
                                    borderRadius: 8,
                                })}
                            >
                                {[
                                    "Panel",
                                    ...partsOf(layout.outline).map((p) => p[0]),
                                ].map((c, i) => (
                                    <div
                                        key={i}
                                        style={row({
                                            gap: 8,
                                            padding: "10px 12px",
                                            marginLeft: i ? 16 : 0,
                                            borderLeft: i
                                                ? "3px solid var(--hairline-strong)"
                                                : "none",
                                            border: i ? undefined : HAIR,
                                            borderRadius: 4,
                                        })}
                                    >
                                        <span
                                            className={`text-sm ${t.text}`}
                                            style={{ ...mono, flex: 1 }}
                                        >
                                            {c === "[" ? "Card | Card" : c}
                                        </span>
                                        <Button3
                                            size="sm"
                                            title="+"
                                            ariaLabel="Add column to the right"
                                        />
                                        <Button3
                                            size="sm"
                                            title="✕"
                                            ariaLabel={
                                                i
                                                    ? "Remove cell"
                                                    : "Remove container (and everything inside)"
                                            }
                                        />
                                    </div>
                                ))}
                                <div style={{ textAlign: "center" }}>
                                    <Button3 size="sm" title="+ Add row" />
                                </div>
                            </div>
                        </>
                    ) : intent ? (
                        <>
                            <div
                                style={row({
                                    gap: 8,
                                    alignItems: "flex-start",
                                })}
                            >
                                <div style={col({ gap: 4, flex: 1 })}>
                                    <span
                                        className={`text-lg font-semibold ${t.text}`}
                                        style={row({ gap: 8 })}
                                    >
                                        <FontAwesomeIcon
                                            icon={intent.icon}
                                            className="h-4 w-4"
                                        />
                                        {intent.label} widget
                                    </span>
                                    <span className={`text-sm ${t.muted}`}>
                                        {intent.tagline}
                                    </span>
                                </div>
                                <Button3
                                    size="sm"
                                    title={
                                        <span style={row({ gap: 6 })}>
                                            <FontAwesomeIcon
                                                icon={faArrowLeft}
                                                className="h-3 w-3"
                                            />
                                            Change
                                        </span>
                                    }
                                    onClick={() => setKind(null)}
                                />
                            </div>
                            <span className={`text-sm font-semibold ${t.text}`}>
                                Starter layouts
                            </span>
                            {LAYOUTS.filter((l) =>
                                l.intents.includes(kind)
                            ).map((l) => (
                                <button
                                    key={l.label}
                                    type="button"
                                    className={`text-left border ${t.hairline}`}
                                    style={col({
                                        gap: 8,
                                        padding: 12,
                                        borderRadius: 8,
                                        background: "transparent",
                                        cursor: "pointer",
                                    })}
                                    onClick={() => setLayout(l)}
                                >
                                    <span
                                        className={`text-sm font-semibold ${t.text}`}
                                    >
                                        {l.label}
                                    </span>
                                    <span className={`text-sm ${t.muted}`}>
                                        {l.description}
                                    </span>
                                    <pre
                                        className={`text-xs ${t.muted}`}
                                        style={{
                                            ...mono,
                                            margin: 0,
                                            paddingTop: 8,
                                            borderTop: HAIR,
                                        }}
                                    >
                                        {l.outline}
                                    </pre>
                                </button>
                            ))}
                        </>
                    ) : (
                        <>
                            <span className={`text-lg font-semibold ${t.text}`}>
                                What kind of widget do you want?
                            </span>
                            <span className={`text-sm ${t.muted}`}>
                                Pick one to see starter layouts for it.
                            </span>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: 12,
                                }}
                            >
                                {INTENTS.map((i) => (
                                    <SelectableCard
                                        key={i.id}
                                        align="start"
                                        className="h-full"
                                        icon={
                                            <FontAwesomeIcon
                                                icon={i.icon}
                                                className="h-4 w-4"
                                            />
                                        }
                                        label={i.label}
                                        description={i.tagline}
                                        onSelect={() => setKind(i.id)}
                                    />
                                ))}
                            </div>
                            <div style={{ borderTop: HAIR, paddingTop: 16 }}>
                                <Button2
                                    size="sm"
                                    className="w-full"
                                    title="Or start blank — pick a single component"
                                    onClick={() =>
                                        setLayout(
                                            LAYOUTS.find(
                                                (l) =>
                                                    l.label ===
                                                    "Two-column split"
                                            )
                                        )
                                    }
                                />
                            </div>
                            <div style={{ textAlign: "center" }}>
                                <Button3
                                    size="sm"
                                    title={
                                        <span style={row({ gap: 6 })}>
                                            Rather describe it? Ask the Dash
                                            team
                                            <FontAwesomeIcon
                                                icon={faArrowRight}
                                                className="h-3 w-3"
                                            />
                                        </span>
                                    }
                                    onClick={onAskAi}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ───────────────────────── New theme ───────────────────────── */

// Tailwind 500s, for the swatches.
const HEX = {
    red: "#ef4444",
    orange: "#f97316",
    amber: "#f59e0b",
    yellow: "#eab308",
    lime: "#84cc16",
    green: "#22c55e",
    emerald: "#10b981",
    teal: "#14b8a6",
    cyan: "#06b6d4",
    sky: "#0ea5e9",
    blue: "#3b82f6",
    indigo: "#6366f1",
    violet: "#8b5cf6",
    purple: "#a855f7",
    fuchsia: "#d946ef",
    pink: "#ec4899",
    rose: "#f43f5e",
    slate: "#64748b",
    gray: "#6b7280",
    zinc: "#71717a",
    neutral: "#737373",
    stone: "#78716c",
};
// themeGenerator.getThemePresets: the six shown, then "More presets (17)".
const PRESETS = [
    ["Ocean Depth", "blue", "cyan", "teal", "slate"],
    ["Sunset Ember", "orange", "rose", "amber", "stone"],
    ["Forest Canopy", "green", "emerald", "lime", "gray"],
    ["Arctic Night", "slate", "sky", "indigo", "zinc"],
    ["Royal Amethyst", "purple", "violet", "fuchsia", "gray"],
    ["Warm Earth", "stone", "amber", "orange", "neutral"],
];
const PALETTE = [
    "red",
    "orange",
    "amber",
    "yellow",
    "lime",
    "green",
    "emerald",
    "teal",
    "cyan",
    "sky",
    "blue",
    "indigo",
    "violet",
    "purple",
    "fuchsia",
    "pink",
];
const STARTS = [
    ["preset", "A preset", "Ready-made colors", faSwatchbook],
    ["color", "One color", "Pick a color; Dash finds the rest", faDroplet],
    ["surprise", "Surprise me", "Random colors you can shuffle", faShuffle],
    ["website", "A website", "Use a site's colors", faGlobe],
];
// newThemeDraft.STRENGTH_HELP, verbatim.
const STRENGTH_HELP = {
    subtle: "A hint of color. Closest to plain dark and light.",
    balanced:
        "Backgrounds and cards take some color. Most themes look best here.",
    bold: "The most color. Cards still stand apart and text stays readable.",
};
const ROLES = [
    ["Main", "Buttons, links"],
    ["Second", "Tags, charts"],
    ["Highlight", "Badges, accents"],
    ["Greys", "Text, lines"],
];
const SHUFFLES = [
    ["teal", "rose", "amber"],
    ["indigo", "lime", "pink"],
    ["orange", "sky", "fuchsia"],
];

/** A numbered step of the New theme window. */
function Step({ n, title, children }) {
    const t = useDashTokens();
    return (
        <section
            aria-label={title}
            style={col({ gap: 12, padding: "16px 20px", borderBottom: HAIR })}
        >
            <span
                className={`text-base font-semibold ${t.text}`}
                style={row({ gap: 10 })}
            >
                <span
                    className={t.accent}
                    style={{
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        border: "1px solid currentColor",
                        fontSize: 11,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    {n}
                </span>
                {title}
            </span>
            {children}
        </section>
    );
}

const Swatch = ({ hex, size = 12, ring = false, onClick, label }) => (
    <button
        type="button"
        aria-label={label}
        onClick={onClick}
        style={{
            width: size,
            height: size,
            borderRadius: size > 16 ? 6 : 2,
            background: hex,
            border: ring ? "2px solid white" : "none",
            cursor: onClick ? "pointer" : "default",
            padding: 0,
        }}
    />
);

/** The preview's "Morning" dashboard, in the picked colors. */
// Text on a theme's main color: black or white, whichever reads (AA).
function onColor(hex) {
    const m = String(hex || "").replace("#", "");
    if (m.length !== 6) return "white";
    const lum = [0, 2, 4]
        .map((i) => parseInt(m.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const L = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
    return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? "black" : "white";
}

function ThemePreview({ colors, light }) {
    const [main, second, highlight] = colors;
    const bg = light ? "#ffffff" : "#0f1218";
    const card = light ? "#f4f5f7" : "#151922";
    const fg = light ? "#111827" : "#e5e7eb";
    const muted = light ? "#6b7280" : "#9ca3af";
    const line = light ? "#e5e7eb" : "#262b36";
    const chip = (txt, c) => (
        <span
            style={{
                fontSize: 12,
                padding: "2px 8px",
                borderRadius: 999,
                border: `1px solid ${c}`,
                color: c,
            }}
        >
            {txt}
        </span>
    );
    return (
        <div
            style={{
                background: bg,
                border: `1px solid ${line}`,
                borderRadius: 10,
                color: fg,
            }}
        >
            <div
                style={row({
                    padding: "12px 16px",
                    borderBottom: `1px solid ${line}`,
                    gap: 12,
                })}
            >
                <span style={{ fontWeight: 600, flex: 1 }}>Morning</span>
                <span style={{ fontSize: 13 }}>Edit</span>
                <span
                    style={{
                        fontSize: 13,
                        background: main,
                        color: onColor(main),
                        padding: "4px 10px",
                        borderRadius: 6,
                    }}
                >
                    Add widget
                </span>
            </div>
            <div style={col({ gap: 12, padding: 16 })}>
                <div style={row({ gap: 12, alignItems: "stretch" })}>
                    <div
                        style={col({
                            flex: 1,
                            gap: 10,
                            padding: 12,
                            background: card,
                            borderRadius: 8,
                            fontSize: 13,
                        })}
                    >
                        <span style={{ fontWeight: 600 }}>Today</span>
                        {[
                            ["9:30", "Team standup", "Work", second],
                            ["12:00", "Lunch with Sam", "Personal", second],
                            ["2:00", "Dentist", "Health", highlight],
                        ].map(([h, w, tag, c]) => (
                            <div key={h} style={row({ gap: 12 })}>
                                <span style={{ color: muted, width: 40 }}>
                                    {h}
                                </span>
                                <span style={{ flex: 1 }}>{w}</span>
                                {chip(tag, c)}
                            </div>
                        ))}
                    </div>
                    <div
                        style={col({
                            flex: 1,
                            gap: 8,
                            padding: 12,
                            background: card,
                            borderRadius: 8,
                            fontSize: 13,
                        })}
                    >
                        <span style={{ fontWeight: 600 }}>Inbox</span>
                        <span style={{ fontSize: 24, fontWeight: 600 }}>
                            12
                        </span>
                        <span style={{ color: muted }}>3 need a reply</span>
                        <div
                            style={{
                                height: 6,
                                borderRadius: 3,
                                background: line,
                            }}
                        >
                            <div
                                style={{
                                    width: "40%",
                                    height: 6,
                                    borderRadius: 3,
                                    background: main,
                                }}
                            />
                        </div>
                        <span style={{ color: main }}>Open inbox</span>
                    </div>
                </div>
                <div
                    style={row({
                        gap: 8,
                        padding: 12,
                        background: card,
                        borderRadius: 8,
                        fontSize: 13,
                    })}
                >
                    <span style={{ fontWeight: 600, flex: 1 }}>Buttons</span>
                    <span
                        style={{
                            background: main,
                            color: onColor(main),
                            padding: "4px 10px",
                            borderRadius: 6,
                        }}
                    >
                        Button
                    </span>
                    <span
                        style={{
                            border: `1px solid ${line}`,
                            padding: "4px 10px",
                            borderRadius: 6,
                        }}
                    >
                        Button 2
                    </span>
                    <span style={{ padding: "4px 10px" }}>Button 3</span>
                </div>
            </div>
        </div>
    );
}

/**
 * The New theme window (NewThemeModal), whole: 1 Name it, 2 Start from
 * (A preset, One color, Surprise me, A website), 3 that start's colors, 4 Strength; the live
 * preview on the right; Cancel and Create theme.
 *
 * Changed from today, approved by John (2026-12-14): Name it is step 1,
 * at the top, and starts empty (today it's step 4, below the scroll, and
 * a preset fills it in, so a theme could be made without being named).
 * Start from has no The registry card and no "Or describe it to the Dash
 * Lead": Create's own registry and Ask AI ways cover them, and both took
 * you off this screen (John, 2026-12-14).
 */
export function NewThemeBlank({ onCancel, onMade }) {
    const t = useDashTokens();
    const [start, setStart] = useState("preset");
    const [preset, setPreset] = useState(PRESETS[0]);
    const [one, setOne] = useState("violet");
    const [others, setOthers] = useState("contrasting");
    const [shuffle, setShuffle] = useState(0);
    const [site, setSite] = useState("");
    const [got, setGot] = useState(false);
    const [strength, setStrength] = useState("balanced");
    const [name, setName] = useState("");
    const [useNow, setUseNow] = useState(false);
    const [light, setLight] = useState(false);
    const pick = (id) => {
        setStart(id);
    };
    const ONE = {
        close: ["purple", "indigo"],
        contrasting: ["lime", "fuchsia"],
        threeway: ["teal", "amber"],
    };
    const names =
        start === "preset"
            ? preset.slice(1)
            : start === "color"
              ? [one, ...ONE[others], "zinc"]
              : start === "surprise"
                ? [...SHUFFLES[shuffle % SHUFFLES.length], "slate"]
                : got
                  ? ["indigo", "sky", "amber", "slate"]
                  : null;
    const colors = names ? names.map((n) => HEX[n]) : null;
    const roles = colors ? (
        <>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 8,
                }}
            >
                {ROLES.map(([r, sub], i) => (
                    <div
                        key={r}
                        className={`border ${t.hairline}`}
                        style={row({ gap: 10, padding: 8, borderRadius: 8 })}
                    >
                        <Swatch
                            hex={colors[i]}
                            size={28}
                            label={`Change ${r}`}
                        />
                        <div style={col({ minWidth: 0 })}>
                            <span className={`text-sm font-medium ${t.text}`}>
                                {r}
                            </span>
                            <span className={`text-xs truncate ${t.muted}`}>
                                {sub}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
            <Caption>Click a color to change it.</Caption>
        </>
    ) : null;
    const hint = !name.trim()
        ? "Give it a name to create it."
        : "Nothing is saved until you create it.";
    return (
        <div style={col({ flex: 1, minHeight: 0 })}>
            <div style={row({ flex: 1, minHeight: 0, alignItems: "stretch" })}>
                <div
                    style={col({
                        flex: 1,
                        minWidth: 0,
                        overflow: "auto",
                        borderRight: HAIR,
                    })}
                >
                    <Step n="1" title="Name it">
                        <InputText
                            ariaLabel="Theme name"
                            placeholder="Theme name"
                            value={name}
                            onChange={setName}
                        />
                        <Checkbox
                            label="Use it for the app now"
                            checked={useNow}
                            onChange={() => setUseNow(!useNow)}
                        />
                    </Step>
                    <Step n="2" title="Start from">
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(4, 1fr)",
                                gap: 8,
                            }}
                        >
                            {STARTS.map(([id, label, sub, icon]) => (
                                <SelectableCard
                                    key={id}
                                    align="start"
                                    className="h-full"
                                    icon={
                                        <FontAwesomeIcon
                                            icon={icon}
                                            className="h-3 w-3"
                                        />
                                    }
                                    label={label}
                                    description={sub}
                                    selected={start === id}
                                    onSelect={() => pick(id)}
                                />
                            ))}
                        </div>
                    </Step>
                    {start === "preset" ? (
                        <Step n="3" title="Pick a preset">
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(3, 1fr)",
                                    gap: 8,
                                }}
                            >
                                {PRESETS.map((p) => (
                                    <SelectableCard
                                        key={p[0]}
                                        align="start"
                                        icon={
                                            <span style={row({ gap: 3 })}>
                                                {p.slice(1, 4).map((c) => (
                                                    <span
                                                        key={c}
                                                        style={{
                                                            width: 12,
                                                            height: 12,
                                                            borderRadius: 2,
                                                            background: HEX[c],
                                                        }}
                                                    />
                                                ))}
                                            </span>
                                        }
                                        label={p[0]}
                                        selected={preset[0] === p[0]}
                                        onSelect={() => {
                                            setPreset(p);
                                        }}
                                    />
                                ))}
                            </div>
                            <div>
                                <Button3 size="sm" title="More presets (17)" />
                            </div>
                            {roles}
                        </Step>
                    ) : start === "color" ? (
                        <Step n="3" title="Pick a color">
                            <div style={row({ gap: 6, flexWrap: "wrap" })}>
                                {PALETTE.map((c) => (
                                    <Swatch
                                        key={c}
                                        hex={HEX[c]}
                                        size={24}
                                        ring={one === c}
                                        label={c}
                                        onClick={() => setOne(c)}
                                    />
                                ))}
                            </div>
                            <div style={row({ gap: 8 })}>
                                <span className={`text-sm ${t.muted}`}>
                                    Or paste a color
                                </span>
                                <div style={{ width: 128 }}>
                                    <InputText
                                        ariaLabel="Or paste a color"
                                        value={HEX[one].toUpperCase()}
                                        onChange={() => {}}
                                    />
                                </div>
                                <Button3 size="sm" title="Use" />
                            </div>
                            <div style={row({ gap: 12 })}>
                                <span className={`text-sm ${t.muted}`}>
                                    The other colors
                                </span>
                                <SegmentedControl
                                    options={[
                                        {
                                            value: "close",
                                            label: "Close to it",
                                        },
                                        {
                                            value: "contrasting",
                                            label: "Contrasting",
                                        },
                                        {
                                            value: "threeway",
                                            label: "Three-way",
                                        },
                                    ]}
                                    value={others}
                                    onChange={setOthers}
                                />
                            </div>
                            {roles}
                        </Step>
                    ) : start === "surprise" ? (
                        <Step n="3" title="Your colors">
                            <div style={row({ gap: 12 })}>
                                <Button2
                                    size="sm"
                                    title="↻ Shuffle again"
                                    onClick={() => setShuffle(shuffle + 1)}
                                />
                                <Caption>
                                    Greys stay grey; only your main, second and
                                    highlight colors change.
                                </Caption>
                            </div>
                            {roles}
                        </Step>
                    ) : (
                        <Step n="3" title="Colors from a website">
                            <div style={row({ gap: 8 })}>
                                <div style={{ flex: 1 }}>
                                    <InputText
                                        ariaLabel="Website address"
                                        placeholder="https://example.com"
                                        value={site}
                                        onChange={setSite}
                                    />
                                </div>
                                <Button2
                                    size="sm"
                                    title="Get colors"
                                    disabled={!site.trim()}
                                    onClick={() => setGot(true)}
                                />
                            </div>
                            <Caption>
                                {
                                    "Paste a website's address and Dash finds its colors."
                                }
                            </Caption>
                            {roles}
                        </Step>
                    )}
                    <Step n="4" title="Strength">
                        <div style={row({ gap: 12 })}>
                            <SegmentedControl
                                options={[
                                    { value: "subtle", label: "Subtle" },
                                    { value: "balanced", label: "Balanced" },
                                    { value: "bold", label: "Bold" },
                                ]}
                                value={strength}
                                onChange={setStrength}
                            />
                            <span className={`text-sm ${t.muted}`}>
                                {STRENGTH_HELP[strength]}
                            </span>
                        </div>
                    </Step>
                </div>
                <div
                    style={col({
                        width: 520,
                        flex: "none",
                        gap: 16,
                        padding: 20,
                        overflow: "auto",
                    })}
                >
                    <div style={row({ justifyContent: "space-between" })}>
                        <SectionLabel
                            text={`Preview · ${strength[0].toUpperCase()}${strength.slice(1)}`}
                        />
                        <SegmentedControl
                            options={["Dark", "Light"]}
                            value={light ? "Light" : "Dark"}
                            onChange={(v) => setLight(v === "Light")}
                        />
                    </div>
                    {colors ? (
                        <ThemePreview colors={colors} light={light} />
                    ) : (
                        <div
                            className={`text-sm ${t.muted}`}
                            style={{
                                padding: 48,
                                textAlign: "center",
                                border: HAIR,
                                borderRadius: 10,
                            }}
                        >
                            Pick colors and the preview shows here.
                        </div>
                    )}
                    <Caption>
                        Every dashboard and widget built from Dash components
                        takes these colors. Switch Dark / Light to check both.
                    </Caption>
                </div>
            </div>
            <div
                style={row({ gap: 12, padding: "12px 20px", borderTop: HAIR })}
            >
                <span className={`text-sm ${t.muted}`}>{hint}</span>
                <span style={{ flex: 1 }} />
                <Button3 size="sm" title="Cancel" onClick={onCancel} />
                <Button
                    size="sm"
                    title="Create theme"
                    disabled={!colors || !name.trim()}
                    onClick={() => onMade(name.trim())}
                />
            </div>
        </div>
    );
}

/* ───────────────────────── Write one (skill) ───────────────────────── */

const toSkillName = (v) =>
    String(v || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

/**
 * Settings › Skills' Write one form (the New skill detail), whole: the
 * name (Saved as …), When to use it, Instructions. Its Create is the
 * way screen's footer button; Discard is ← Back.
 */
export function SkillWriteOne({ draft, setDraft }) {
    const t = useDashTokens();
    const x = draft;
    const section = (title, help, child) => (
        <section
            aria-label={title}
            className={`border-t ${t.hairline}`}
            style={{ ...col({ gap: 8 }), paddingTop: 16 }}
        >
            <SubHeading3 title={title} padding={false} />
            <Caption>{help}</Caption>
            {child}
        </section>
    );
    return (
        <div style={col({ gap: 16 })}>
            <div style={row({ gap: 12 })}>
                <span
                    aria-hidden="true"
                    className={`border ${t.hairline} ${t.muted}`}
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                    }}
                >
                    <FontAwesomeIcon icon={faBook} className="h-4 w-4" />
                </span>
                <div style={{ ...col({ gap: 4 }), flex: 1, minWidth: 0 }}>
                    <SectionLabel text="New skill" />
                    <InputText
                        ariaLabel="Name"
                        placeholder="e.g. open-a-pull-request"
                        value={x.name}
                        onChange={(v) => setDraft({ ...x, name: v })}
                    />
                    <Caption>
                        Saved as {toSkillName(x.name) || "…"}: lowercase
                        letters, digits and hyphens.
                    </Caption>
                </div>
            </div>
            {section(
                "When to use it",
                "A bot sees only this line until a task needs the skill.",
                <InputText
                    ariaLabel="When to use it"
                    placeholder="When working on a Jira ticket end to end"
                    value={x.when}
                    onChange={(v) => setDraft({ ...x, when: v })}
                />
            )}
            {section(
                "Instructions",
                "What a bot reads when it loads this skill.",
                <TextArea
                    ariaLabel="Instructions"
                    rows={8}
                    placeholder="The steps, in Markdown. Team values like {repoUrl} are filled in when a bot loads it."
                    value={x.body}
                    onChange={(v) => setDraft({ ...x, body: v })}
                />
            )}
        </div>
    );
}

export { toSkillName };
