import React, { useState } from "react";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { WidgetChrome } from "../../Common/WidgetChrome";
import { ActionMenu } from "../../Common/ActionMenu";
import { Tabs3 } from "../../Common/Tabs";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SelectInput } from "../../Common/Input/SelectInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { RadioGroup } from "../../Common/Input/RadioGroup";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { Changed, H, Icon, LEADS, WithDock, col, row } from "./Frame";
import { PrsBody, RunsBody, TicketsBody } from "./Dashboard";

/**
 * Place 2 of the screen map: the layout editor (the old editor, restored in
 * DASH-319). The dashboard's own title row turns into edit mode with Cancel
 * and Save; rows and columns are added only in the grid's gutters, whose
 * controls are readable icon buttons and a size menu; the side panel keeps
 * the widget library and the theme. The name and the other settings live in
 * Dashboard settings › General.
 */

const SIZES = [
    { value: "shrink", label: "Shrink to fit" },
    { value: "grow", label: "Grow" },
    { value: "1", label: "1×" },
    { value: "2", label: "2×" },
    { value: "3", label: "3×" },
];

function ColGutter({ n, size }) {
    return (
        <div style={row({ justifyContent: "center", gap: 8 })}>
            <ButtonIcon3
                icon="plus"
                size="sm"
                ariaLabel={`Add column before column ${n}`}
            />
            <SelectInput
                size="sm"
                ariaLabel={`Column ${n} size`}
                value={size}
                options={SIZES}
            />
            <ButtonIcon3
                icon="plus"
                size="sm"
                ariaLabel={`Add column after column ${n}`}
            />
            <ButtonIcon3
                icon="trash"
                size="sm"
                danger
                ariaLabel={`Delete column ${n}`}
            />
        </div>
    );
}

function RowGutter({ n, size }) {
    return (
        <div
            style={col({
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
            })}
        >
            <ButtonIcon3
                icon="plus"
                size="sm"
                ariaLabel={`Add row above row ${n}`}
            />
            <SelectInput
                size="sm"
                ariaLabel={`Row ${n} size`}
                value={size}
                options={SIZES}
            />
            <ButtonIcon3
                icon="plus"
                size="sm"
                ariaLabel={`Add row below row ${n}`}
            />
            <ButtonIcon3
                icon="trash"
                size="sm"
                danger
                ariaLabel={`Delete row ${n}`}
            />
        </div>
    );
}

const CARD_MENU = [
    ["edit", "Edit in panel"],
    ["move", "Move to another cell"],
    ["page", "Move to page ▸"],
    ["side", "Split side by side"],
    ["stack", "Split top and bottom"],
    ["remove", "Remove"],
];

function EditCell({ title, children }) {
    return (
        <WidgetChrome
            divider={false}
            title={
                <span style={row({ gap: 8 })}>
                    <Checkbox
                        checked={false}
                        onChange={() => {}}
                        ariaLabel={`Select ${title} for merge`}
                    />
                    {title}
                </span>
            }
            actions={
                <ActionMenu
                    label={`${title} options`}
                    icon="ellipsis-vertical"
                    items={CARD_MENU.map(([key, label]) => ({
                        key,
                        label,
                        danger: key === "remove",
                        onSelect: () => {},
                    }))}
                />
            }
        >
            {children}
        </WidgetChrome>
    );
}

/** An empty cell: Add widget, and Build with AI (76: Create, over the
 * editor, at Making a widget › Ask AI for this cell). */
function EmptyEditCell({ onBuild = null }) {
    return (
        <div
            style={col({
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                height: "100%",
                border: "1px dashed var(--hairline-strong)",
                borderRadius: 12,
            })}
        >
            <Button2>
                <Icon icon="plus" />
                Add widget
            </Button2>
            <Changed n="76">
                <Button3 onClick={onBuild}>
                    <Icon icon="wand-magic-sparkles" />
                    Build with AI
                </Button3>
            </Changed>
        </div>
    );
}

const LIBRARY = [
    [
        "Recently created",
        [
            ["Fs Probe 2 Text", "@ai-built/fsprobe2text"],
            ["Fs Probe 2 Read", "@ai-built/fsprobe2read"],
            ["Fs Probe 2 Film", "@ai-built/fsprobe2film"],
        ],
    ],
    [
        "Bots (built in)",
        [
            ["Bot activity", "@dash/bots"],
            ["Bot results", "@dash/bots"],
            ["Job run", "@dash/bots"],
        ],
    ],
];

function AddTab() {
    const [src, setSrc] = useState("installed");
    return (
        <div style={col({ gap: 12, padding: 16 })}>
            <SegmentedControl
                size="sm"
                ariaLabel="Widgets from"
                value={src}
                onChange={setSrc}
                options={[
                    { value: "installed", label: "Installed" },
                    { value: "registry", label: "Registry" },
                ]}
            />
            <SearchInput
                placeholder="Search widgets..."
                ariaLabel="Search widgets"
            />
            {/* Today's Show filter (All widgets / Mine / Installed / Built in). */}
            <SelectInput
                size="sm"
                ariaLabel="Show"
                value="all"
                options={[
                    { value: "all", label: "All widgets" },
                    { value: "mine", label: "Mine" },
                    { value: "installed", label: "Installed" },
                    { value: "builtin", label: "Built in" },
                ]}
            />
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                }}
            >
                {[
                    ["All Packages", "Packages"],
                    ["All Providers", "Providers"],
                    ["Events: Any", "Events"],
                    ["Handlers: Any", "Handlers"],
                ].map(([label, aria]) => (
                    <SelectInput
                        key={aria}
                        size="sm"
                        ariaLabel={aria}
                        value="any"
                        options={[{ value: "any", label }]}
                    />
                ))}
            </div>
            <Caption>12 widgets</Caption>
            {LIBRARY.map(([group, items]) => (
                <div key={group} style={col({ gap: 4 })}>
                    <SectionLabel>{group}</SectionLabel>
                    {items.map(([name, pkg]) => (
                        <ListRow
                            key={name}
                            title={name}
                            meta={pkg}
                            onClick={() => {}}
                        />
                    ))}
                    <div>
                        <Button3
                            size="sm"
                            title={`Show ${group === "Bots (built in)" ? 3 : 2} more`}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

function ThemeTab() {
    const [theme, setTheme] = useState("default");
    return (
        <div style={col({ gap: 12, padding: 16 })}>
            <RadioGroup
                name="dashboard-theme"
                value={theme}
                onChange={setTheme}
                options={[
                    { value: "default", label: "Default 1 (the app's theme)" },
                    { value: "indigo", label: "Indigo" },
                    { value: "hex", label: "Hex" },
                ]}
            />
        </div>
    );
}

export function LayoutEditorScreen({ s, set, go, initialTab = "add" }) {
    const lead = LEADS[s.dash];
    const [tab, setTab] = useState(initialTab);
    return (
        <WithDock lead={lead} s={s} set={set} go={go}>
            <main
                style={col({
                    flex: "1 1 0",
                    minWidth: 0,
                    height: H,
                    padding: "20px 24px",
                    gap: 16,
                })}
            >
                <Changed n="19" block>
                    <div style={row({ justifyContent: "space-between" })}>
                        <div style={row({ gap: 12 })}>
                            <SubHeading padding={false} title={s.dash} />
                            <StatusBadge
                                dot={false}
                                state="info"
                                className="whitespace-nowrap"
                            >
                                Editing layout
                            </StatusBadge>
                        </div>
                        <div style={row({ gap: 12 })}>
                            <Button2 onClick={() => go({ screen: "dash" })}>
                                Cancel
                            </Button2>
                            <Button onClick={() => go({ screen: "dash" })}>
                                <Icon icon="check" />
                                Save
                            </Button>
                        </div>
                    </div>
                </Changed>
                <div style={row({ gap: 8 })}>
                    <Button3 size="sm">
                        <Icon icon="plus" />
                        Add page
                    </Button3>
                </div>
                <Changed n="21" block>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "88px minmax(0,1fr) minmax(0,1fr)",
                            gridTemplateRows: "40px 296px 296px",
                            gap: 12,
                        }}
                    >
                        <div />
                        <Changed n="20">
                            <ColGutter n={1} size="grow" />
                        </Changed>
                        <ColGutter n={2} size="grow" />
                        <RowGutter n={1} size="1" />
                        <EditCell title="Open tickets">
                            <TicketsBody s={s} go={() => {}} />
                        </EditCell>
                        <EditCell title="Pull requests">
                            <PrsBody />
                        </EditCell>
                        <RowGutter n={2} size="1" />
                        <EditCell title="Runs this week">
                            <RunsBody />
                        </EditCell>
                        <EmptyEditCell
                            onBuild={() =>
                                go({
                                    create: {
                                        making: "widget",
                                        from: "cell",
                                        way: "ai",
                                        cell: { row: 2, col: 2 },
                                    },
                                })
                            }
                        />
                    </div>
                </Changed>
            </main>
            <aside
                aria-label="Add to the dashboard"
                style={col({
                    width: 320,
                    flex: "none",
                    height: H,
                    borderLeft: "1px solid var(--hairline)",
                    background: "var(--raised)",
                })}
            >
                <Tabs3 value={tab} onValueChange={setTab}>
                    <Changed n="22" block>
                        <Tabs3.List>
                            <Tabs3.Trigger value="add">Add</Tabs3.Trigger>
                            <Tabs3.Trigger value="theme">Theme</Tabs3.Trigger>
                        </Tabs3.List>
                    </Changed>
                    <Tabs3.Content value="add">
                        <AddTab />
                    </Tabs3.Content>
                    <Tabs3.Content value="theme">
                        <ThemeTab />
                    </Tabs3.Content>
                </Tabs3>
            </aside>
        </WithDock>
    );
}
