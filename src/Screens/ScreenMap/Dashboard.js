import React from "react";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { Field } from "../../Common/Composites/Field";
import { WidgetChrome } from "../../Common/WidgetChrome";
import { ActionMenu } from "../../Common/ActionMenu";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { Tabs3 } from "../../Common/Tabs";
import { InputText } from "../../Common/Input/InputText";
import { SelectInput } from "../../Common/Input/SelectInput";
import { SubHeading } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import {
    AppMenu,
    Changed,
    H,
    Icon,
    JobCounts,
    LEADS,
    TeamBar,
    WithDock,
    col,
    row,
} from "./Frame";

/**
 * Place 1 of the screen map: the dashboard, what you look at every day.
 * Its actions are Edit layout, ⚙ Dashboard settings, and on the team bar
 * Workflow and Jobs. Run, pause, stop, test, setup and + Add bot are gone
 * from here (they belong to the Workflow).
 */

const TICKETS = [
    { title: "DASH-251 · formatCount(-1200)", job: true },
    { title: "DASH-234 · formatBytes(1024)", state: "success", word: "Done" },
    { title: "DASH-263 · Style-check prompt", state: "neutral", word: "To do" },
    {
        title: "DASH-264 · Overnight memory soak",
        state: "neutral",
        word: "To do",
    },
];

const PRS = [
    { title: "fix/DASH-251-formatcount", state: "info", word: "Being written" },
    { title: "fix/DASH-234-formatbytes", state: "success", word: "Merged" },
    { title: "fix/DASH-265-ipc-audit", state: "success", word: "Merged" },
];

const RUNS = [30, 55, 40, 85, 65, 20, 10];

/** Today's widget menu: Settings, Events, Move or resize…, Pop out, Remove. */
export function WidgetMenu({ name, go }) {
    return (
        <ActionMenu
            label={`${name} widget menu`}
            items={[
                {
                    key: "settings",
                    label: "Settings",
                    onSelect: () => go({ widget: name }),
                },
                {
                    key: "events",
                    label: "Events",
                    onSelect: () => go({ widget: name, widgetTab: "events" }),
                },
                { key: "move", label: "Move or resize…", onSelect: () => {} },
                { key: "pop", label: "Pop out", onSelect: () => {} },
                {
                    key: "remove",
                    label: "Remove from dashboard",
                    danger: true,
                    onSelect: () => {},
                },
            ]}
        />
    );
}

function Bars() {
    const t = useDashTokens();
    return (
        <div
            aria-hidden="true"
            style={row({ alignItems: "flex-end", height: 96, paddingTop: 4 })}
        >
            {RUNS.map((h, i) => (
                <div
                    key={i}
                    className={`rounded-t ${t.accentSoft}`}
                    style={{ flex: 1, height: `${h}%` }}
                />
            ))}
        </div>
    );
}

/** Today's view-mode empty cell. */
export function EmptyCell({ height = 180, onAdd }) {
    return (
        <div
            style={row({
                height,
                justifyContent: "center",
                border: "1px dashed var(--hairline-strong)",
                borderRadius: 12,
            })}
        >
            <Button3 onClick={onAdd}>
                <Icon icon="plus" />
                Add something here
            </Button3>
        </div>
    );
}

export function TicketsBody({ s, go }) {
    const t = useDashTokens();
    const line = (i) => (i ? `rounded-none border-t ${t.hairline}` : "");
    return (
        <div style={{ margin: "0 -8px" }}>
            {TICKETS.map((tk, i) => (
                <ListRow
                    key={tk.title}
                    className={line(i)}
                    title={tk.title}
                    onClick={tk.job ? () => go({ job: 12 }) : null}
                    control={
                        tk.job ? (
                            <StatusBadge
                                dot={false}
                                state={s.planDone ? "info" : "warning"}
                            >
                                {s.planDone
                                    ? "Job #12 working"
                                    : "Job #12 needs you"}
                            </StatusBadge>
                        ) : (
                            <StatusBadge dot={false} state={tk.state}>
                                {tk.word}
                            </StatusBadge>
                        )
                    }
                />
            ))}
        </div>
    );
}

export function PrsBody() {
    const t = useDashTokens();
    const line = (i) => (i ? `rounded-none border-t ${t.hairline}` : "");
    return (
        <div style={{ margin: "0 -8px" }}>
            {PRS.map((pr, i) => (
                <ListRow
                    key={pr.title}
                    className={line(i)}
                    title={pr.title}
                    control={
                        <StatusBadge dot={false} state={pr.state}>
                            {pr.word}
                        </StatusBadge>
                    }
                />
            ))}
        </div>
    );
}

export function RunsBody() {
    return (
        <>
            <Bars />
            <Caption block className="mt-2">
                16 jobs · 13 done · 2 failed · 1 stopped
            </Caption>
        </>
    );
}

function CodeFactoryWidgets({ s, go }) {
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 16,
            }}
        >
            <WidgetChrome
                divider={false}
                title="Open tickets"
                actions={<WidgetMenu name="Open tickets" go={go} />}
            >
                <TicketsBody s={s} go={go} />
            </WidgetChrome>
            <WidgetChrome
                divider={false}
                title="Pull requests"
                actions={<WidgetMenu name="Pull requests" go={go} />}
            >
                <PrsBody />
            </WidgetChrome>
            <WidgetChrome
                divider={false}
                title="Runs this week"
                actions={<WidgetMenu name="Runs this week" go={go} />}
            >
                <RunsBody />
            </WidgetChrome>
            <div style={{ gridColumn: "1 / span 3", display: "grid" }}>
                <EmptyCell height={160} onAdd={() => go({ screen: "edit" })} />
            </div>
        </div>
    );
}

function NewDashboardGrid({ s, go }) {
    return s.summaryWidget ? (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 16,
            }}
        >
            <WidgetChrome
                divider={false}
                title="Unread email summary"
                actions={<WidgetMenu name="Unread email summary" go={go} />}
            >
                <Caption block>
                    Nothing yet. The summary shows here after the first job.
                </Caption>
            </WidgetChrome>
            <EmptyCell height={240} onAdd={() => go({ screen: "edit" })} />
        </div>
    ) : (
        <EmptyCell height={560} onAdd={() => go({ screen: "edit" })} />
    );
}

/** The dashboard in view mode, with the app menu and the lead's sidebar. */
export function DashboardScreen({ s, set, go }) {
    const lead = LEADS[s.dash];
    const isNew = s.dash === "Inbox summary";
    return (
        <WithDock lead={lead} s={s} set={set} go={go}>
            <div style={{ width: 212, flex: "none", height: H }}>
                <AppMenu current={s.dash} go={go} />
            </div>
            <main
                style={col({
                    position: "relative",
                    flex: "1 1 0",
                    minWidth: 0,
                    padding: "20px 24px",
                    gap: 16,
                    overflow: "hidden",
                })}
            >
                <div style={row({ justifyContent: "space-between" })}>
                    <div style={row({ gap: 12 })}>
                        <SubHeading padding={false} title={s.dash} />
                        <ButtonIcon3
                            icon="cog"
                            variant="outline"
                            ariaLabel="Dashboard settings"
                            onClick={() => go({ overlay: "dashSettings" })}
                        />
                    </div>
                    <div style={row({ gap: 12 })}>
                        <ButtonIcon3
                            icon="arrow-up-right-from-square"
                            ariaLabel="Pop out"
                        />
                        <Button3 onClick={() => go({ screen: "edit" })}>
                            <Icon icon="pen" />
                            Edit layout
                        </Button3>
                    </div>
                </div>
                <TeamBar
                    dash={s.dash}
                    go={go}
                    jobsLabel={
                        isNew ? null : <JobCounts planDone={s.planDone} />
                    }
                />
                {isNew ? (
                    <NewDashboardGrid s={s} go={go} />
                ) : (
                    <CodeFactoryWidgets s={s} go={go} />
                )}
            </main>
        </WithDock>
    );
}

/**
 * A widget's settings (Widget menu › Settings). Call 3: does the widget
 * itself say which bot's result it shows (A), or only Dashboard settings ›
 * Wiring (B)?
 */
export function WidgetSettings({ s, go, call3 = "A" }) {
    const name = s.widget || "Unread email summary";
    const [tab, setTab] = React.useState(s.widgetTab || "settings");
    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 6,
                background: "rgba(5, 6, 10, 0.4)",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "center",
                paddingTop: 48,
            }}
        >
            <div style={{ width: 720, height: 600 }}>
                <SettingsModal inline>
                    <SettingsModal.Title
                        padding="px-5 py-4"
                        title={name}
                        status="Bot results · @dash/bots"
                        onClose={() => go({ widget: null })}
                    />
                    <SettingsModal.Body padding="p-5">
                        <Tabs3 value={tab} onValueChange={setTab}>
                            <Tabs3.List>
                                <Tabs3.Trigger value="settings">
                                    Settings
                                </Tabs3.Trigger>
                                <Tabs3.Trigger value="events">
                                    Events
                                </Tabs3.Trigger>
                            </Tabs3.List>
                            <Tabs3.Content value="settings">
                                <div style={col({ gap: 16, paddingTop: 16 })}>
                                    <Field label="Title">
                                        <InputText
                                            ariaLabel="Title"
                                            value={name}
                                            onChange={() => {}}
                                        />
                                    </Field>
                                    {call3 === "A" ? (
                                        <Changed n="3A" block>
                                            <Field label="Shows">
                                                <SelectInput
                                                    ariaLabel="Shows"
                                                    value="sum"
                                                    onChange={() => {}}
                                                    options={[
                                                        {
                                                            value: "sum",
                                                            label: "Mail summarizer's summary",
                                                        },
                                                        {
                                                            value: "none",
                                                            label: "Nothing yet",
                                                        },
                                                    ]}
                                                />
                                            </Field>
                                        </Changed>
                                    ) : null}
                                    <div>
                                        <Button3 size="sm">
                                            Show raw settings
                                        </Button3>
                                    </div>
                                </div>
                            </Tabs3.Content>
                            <Tabs3.Content value="events">
                                <div style={col({ gap: 8, paddingTop: 16 })}>
                                    <Caption block>
                                        Listens to: Mail summarizer › Completed
                                    </Caption>
                                </div>
                            </Tabs3.Content>
                        </Tabs3>
                    </SettingsModal.Body>
                    <SettingsModal.Footer>
                        <Button2 onClick={() => go({ widget: null })}>
                            Discard
                        </Button2>
                        <Button onClick={() => go({ widget: null })}>
                            Save
                        </Button>
                    </SettingsModal.Footer>
                </SettingsModal>
            </div>
        </div>
    );
}
