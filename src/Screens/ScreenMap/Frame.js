import React, { createContext, useContext, useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faAnglesLeft,
    faArrowDown,
    faArrowLeft,
    faArrowUp,
    faArrowUpRightFromSquare,
    faBarsStaggered,
    faBook,
    faBox,
    faCube,
    faCode,
    faFolderOpen,
    faUpload,
    faCircleCheck,
    faTriangleExclamation,
    faCheck,
    faChevronDown,
    faChevronRight,
    faCircle,
    faClock,
    faCog,
    faCopy,
    faDiagramProject,
    faDiamond,
    faEllipsis,
    faEllipsisVertical,
    faFlask,
    faFolder,
    faKey,
    faLink,
    faMagnifyingGlass,
    faMinus,
    faPause,
    faPen,
    faPlay,
    faPlug,
    faPlus,
    faStop,
    faTrash,
    faWandMagicSparkles,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Sidebar } from "../../Common/Composites/Sidebar";
import { PanelHeader } from "../../Common/Composites/PanelHeader";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import {
    ChatAvatar,
    ChatComposer,
    ChatMessage,
} from "../../Common/Composites/Chat";
import { Tooltip } from "../../Common/Composites/Tooltip";
import { EmptyState } from "../../Common/Composites/EmptyState";
import { Panel } from "../../Common/Panel";
import { Card } from "../../Common/Card";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { Paragraph2 } from "../../Common/Text/Paragraph";
import { Tag3 } from "../../Common/Tag";
import { useDashTokens } from "../../Hooks/useDashTokens";

// The package index registers every icon; screen stories that import files
// directly register the ones they use.
library.add(
    faAnglesLeft,
    faArrowDown,
    faArrowLeft,
    faArrowUp,
    faArrowUpRightFromSquare,
    faBarsStaggered,
    faBook,
    faBox,
    faCube,
    faCode,
    faFolderOpen,
    faUpload,
    faCircleCheck,
    faTriangleExclamation,
    faCheck,
    faChevronDown,
    faChevronRight,
    faCircle,
    faClock,
    faCog,
    faCopy,
    faDiagramProject,
    faDiamond,
    faEllipsis,
    faEllipsisVertical,
    faFlask,
    faFolder,
    faKey,
    faLink,
    faMagnifyingGlass,
    faMinus,
    faPause,
    faPen,
    faPlay,
    faPlug,
    faPlus,
    faStop,
    faTrash,
    faWandMagicSparkles,
    faXmark
);

/**
 * The screen map's shared frame (DASH-326): the app menu, the team lead's
 * sidebar and panel, the team bar, and the marks that show what moved.
 * Composed only from dash-react components; plain divs lay things out, and
 * every gap and padding is one of the design guide's six steps (4–24px).
 */

export const W = 1440;
export const H = 900;

export const row = (extra = {}) => ({
    display: "flex",
    alignItems: "center",
    gap: 8,
    ...extra,
});
export const col = (extra = {}) => ({
    display: "flex",
    flexDirection: "column",
    ...extra,
});

export const Icon = ({ icon }) => (
    <FontAwesomeIcon icon={icon} className="h-3 w-3" />
);

// ---- Marks: what the map changes -------------------------------------------

/** On in a story: each change the map makes gets a red outline and its number. */
export const MarksContext = createContext(true);

export function Changed({
    n,
    block = false,
    inside = false,
    beside = false,
    children,
}) {
    const on = useContext(MarksContext);
    if (!on) return children;
    return (
        <span
            data-change={n}
            style={{
                position: "relative",
                display: block ? "block" : "inline-flex",
                outline: "2px solid var(--red)",
                outlineOffset: 4,
                borderRadius: 8,
            }}
        >
            {children}
            <span
                aria-hidden="true"
                style={{
                    position: "absolute",
                    top: inside || beside ? 4 : -12,
                    right: inside ? 4 : beside ? -32 : -12,
                    zIndex: 3,
                    minWidth: 20,
                    height: 20,
                    padding: "0 4px",
                    borderRadius: 999,
                    background: "var(--red)",
                    color: "var(--bg)",
                    fontSize: 11,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {n}
            </span>
        </span>
    );
}

// ---- Data -------------------------------------------------------------------

export const LEADS = {
    "Code Factory": { name: "Code Factory lead", initials: "CL" },
    "Inbox summary": { name: "Inbox summary lead", initials: "IL" },
};

/** The dashboards this mockup draws in full; the others are only listed. */
export const DRAWN = ["Code Factory", "Inbox summary"];

/** Why a team's Open is greyed out, or null when it can open. */
export const openBlocked = (team) =>
    team === "Dash team"
        ? "Part of Dash itself; it has no dashboard to open"
        : DRAWN.includes(team)
          ? null
          : "Not drawn in this mockup";

export const CODE_TEAM = [
    { initials: "CL", name: "Code Factory lead", role: "Lead" },
    { initials: "Tr", name: "Triage", role: "Step 1" },
    { initials: "Pl", name: "Planner", role: "Step 3" },
    { initials: "Co", name: "Coder", role: "Step 5" },
    { initials: "Re", name: "Reviewer", role: "Step 7" },
    { initials: "PR", name: "Plan Reviewer", role: "Not in the workflow" },
    { initials: "Te", name: "Tester", role: "Not in the workflow" },
];

export const dashboardsFor = (current) => [
    { name: "Code Factory", badge: "3" },
    { name: "Probe", badge: "1" },
    { name: "Algolia merchandising" },
    { name: "Code Factory (Dash widgets)" },
    ...(current === "Inbox summary" ? [{ name: "Inbox summary" }] : []),
];

// ---- The app menu (left) ------------------------------------------------------

function Dot({ active }) {
    const t = useDashTokens();
    return (
        <FontAwesomeIcon
            icon="circle"
            className={`h-2 w-2 ${active ? t.accent : t.muted}`}
        />
    );
}

export function AppMenu({ current, go }) {
    return (
        <Sidebar width="w-full">
            <Sidebar.Header>
                <div
                    style={row({
                        justifyContent: "space-between",
                        padding: "8px 8px 12px",
                    })}
                >
                    <SubHeading3
                        padding={false}
                        title="Dash"
                        className="font-bold"
                    />
                    {/* 64: + opens the Create window on its
                        first screen: "What should we make?" */}
                    <Changed n="64">
                        <ButtonIcon3
                            icon="plus"
                            variant="outline"
                            ariaLabel="Make something"
                            tooltip="Make something: a dashboard, widget, bot, theme or skill"
                            onClick={() =>
                                go({
                                    create: { making: null, from: "rail" },
                                })
                            }
                        />
                    </Changed>
                </div>
                <SearchInput
                    placeholder="Search dashboards"
                    ariaLabel="Search dashboards"
                />
            </Sidebar.Header>
            <Sidebar.Content className="px-3 pt-0">
                <Sidebar.Group label="Dashboards">
                    {dashboardsFor(current).map((d) => (
                        <Sidebar.Item
                            key={d.name}
                            icon={<Dot active={d.name === current} />}
                            active={d.name === current}
                            onClick={() => go({ dash: d.name, screen: "dash" })}
                            badge={
                                d.badge ? (
                                    <StatusBadge
                                        dot={false}
                                        state="warning"
                                        size="xs"
                                    >
                                        {d.badge}
                                    </StatusBadge>
                                ) : null
                            }
                        >
                            {d.name}
                        </Sidebar.Item>
                    ))}
                    {/* 65: opens the Create window on Making: a dashboard. */}
                    <Changed n="65" block>
                        <Sidebar.Item
                            icon={<FontAwesomeIcon icon="plus" />}
                            onClick={() =>
                                go({
                                    create: {
                                        making: "dashboard",
                                        from: "newdash",
                                    },
                                })
                            }
                        >
                            New dashboard
                        </Sidebar.Item>
                    </Changed>
                </Sidebar.Group>
            </Sidebar.Content>
            <Sidebar.Footer border={false}>
                <Changed n="S" block>
                    <Sidebar.Item
                        icon={<FontAwesomeIcon icon="cog" />}
                        onClick={() => go({ overlay: "appSettings" })}
                    >
                        Settings
                    </Sidebar.Item>
                </Changed>
                <div
                    style={row({
                        justifyContent: "space-between",
                        paddingTop: 8,
                    })}
                >
                    <Button3 ariaLabel="Account: Account" size="sm">
                        <ChatAvatar size="md" color="slate">
                            JG
                        </ChatAvatar>
                        Account
                    </Button3>
                    <ButtonIcon3
                        icon="angles-left"
                        ariaLabel="Collapse sidebar"
                    />
                </div>
            </Sidebar.Footer>
        </Sidebar>
    );
}

// ---- The team lead's sidebar and panel (right) ------------------------------

/** The thin right sidebar on every screen: the lead's icon, unread count. */
export function LeadDock({ lead, open, unread, onToggle }) {
    return (
        <Changed n="L" block inside>
            <div
                aria-label="Team lead"
                style={col({
                    width: 48,
                    height: H,
                    flex: "none",
                    alignItems: "center",
                    gap: 8,
                    paddingTop: 12,
                    background: "var(--raised)",
                    borderLeft: "1px solid var(--hairline)",
                })}
            >
                <Tooltip content={lead.name}>
                    <span style={{ position: "relative", display: "block" }}>
                        <Button3
                            ariaLabel={
                                open
                                    ? `Close ${lead.name}`
                                    : `Open ${lead.name}`
                            }
                            padding="p-0"
                            onClick={onToggle}
                        >
                            <span
                                style={{
                                    display: "flex",
                                    borderRadius: 999,
                                    boxShadow: open
                                        ? "0 0 0 2px var(--raised), 0 0 0 4px var(--accent)"
                                        : undefined,
                                }}
                            >
                                <ChatAvatar size="md">
                                    {lead.initials}
                                </ChatAvatar>
                            </span>
                        </Button3>
                        {unread > 0 && !open ? (
                            <span
                                style={{
                                    position: "absolute",
                                    top: -4,
                                    right: -8,
                                }}
                            >
                                <StatusBadge
                                    dot={false}
                                    state="warning"
                                    size="xs"
                                >
                                    {String(unread)}
                                </StatusBadge>
                            </span>
                        ) : null}
                    </span>
                </Tooltip>
            </div>
        </Changed>
    );
}

const STARTERS = [
    "Is anything waiting on me?",
    "What did my bots do today?",
    "What's running right now?",
];

function LeadChat({ lead, s, set, go }) {
    if (lead.name !== "Code Factory lead") {
        return (
            <div style={col({ gap: 8 })}>
                <ChatMessage avatar={false}>
                    {
                        "Hi, I'm this dashboard's lead. Tell me what the team should do, or build its workflow and I'll run it."
                    }
                </ChatMessage>
            </div>
        );
    }
    return (
        <div style={col({ gap: 8 })}>
            <ChatMessage avatar={false}>
                {
                    "Morning. DASH-251 came in overnight. Triage sized it and Planner wrote a plan. It needs your OK."
                }
            </ChatMessage>
            {s.planDone ? (
                <ChatMessage role="note">
                    Plan approved · Coder has started on #12
                </ChatMessage>
            ) : (
                <Card className="dr-chat-answer" padding="px-3 py-3">
                    <div style={col({ gap: 8 })}>
                        <div style={row()}>
                            <StatusBadge dot={false} state="warning">
                                Plan
                            </StatusBadge>
                            <Caption>Planner · Job #12</Caption>
                        </div>
                        <Paragraph2
                            padding={false}
                            text="Fix negative numbers in formatCount (3 steps)"
                        />
                        <div style={row()}>
                            <Button
                                size="sm"
                                onClick={() => set({ planDone: true })}
                            >
                                Approve
                            </Button>
                            <Button2 size="sm" onClick={() => go({ job: 12 })}>
                                Open plan
                            </Button2>
                        </div>
                    </div>
                </Card>
            )}
            <ChatMessage role="you">{"What's left on DASH-264?"}</ChatMessage>
            <ChatMessage avatar={false}>
                Nothing started yet. Want me to queue it after #12, or run it
                tonight?
            </ChatMessage>
            <div style={row()}>
                <Button2 size="sm">Queue after #12</Button2>
                <Button2 size="sm">Tonight</Button2>
            </div>
        </div>
    );
}

export function InboxView({ s, set, go }) {
    return (
        <div style={col({ gap: 8 })}>
            {s.folderClash ? (
                <Changed n="W3" block>
                    <Card
                        className="dr-chat-answer"
                        padding="px-3 py-3"
                        title="Code Factory · Job #14 wants to start"
                        actions={
                            <StatusBadge dot={false} state="warning">
                                Same folder
                            </StatusBadge>
                        }
                    >
                        <Paragraph2
                            padding={false}
                            text="Probe's job #4 is working in ~/Code/dash right now."
                        />
                        <div style={row({ marginTop: 8 })}>
                            <Button
                                size="sm"
                                onClick={() => set({ folderClash: false })}
                            >
                                Wait for it
                            </Button>
                            <Button2
                                size="sm"
                                onClick={() => set({ folderClash: false })}
                            >
                                Start anyway
                            </Button2>
                        </div>
                    </Card>
                </Changed>
            ) : null}
            {s.planDone ? (
                <StatusBadge dot={false} state="success">
                    Plan approved · Job #12 continues
                </StatusBadge>
            ) : (
                <Card
                    className="dr-chat-answer"
                    padding="px-3 py-3"
                    title="Planner · Job #12 · Code Factory"
                    actions={
                        <StatusBadge dot={false} state="warning">
                            Plan
                        </StatusBadge>
                    }
                >
                    <Paragraph2
                        padding={false}
                        text="Fix negative numbers in formatCount (3 steps)"
                    />
                    <div style={row({ marginTop: 8 })}>
                        <Button
                            size="sm"
                            onClick={() => set({ planDone: true })}
                        >
                            Approve
                        </Button>
                        <Button2 size="sm" onClick={() => go({ job: 12 })}>
                            Open plan
                        </Button2>
                    </div>
                </Card>
            )}
            <Card
                variant="outline"
                title="Probe lead · Probe"
                actions={
                    <StatusBadge dot={false} state="warning">
                        Question
                    </StatusBadge>
                }
            >
                <Paragraph2
                    padding={false}
                    text="Which branch should the probe run against?"
                />
                <div style={row({ marginTop: 8 })}>
                    <Button2 size="sm">Answer here</Button2>
                    <Button3 size="sm">Go to Probe</Button3>
                </div>
            </Card>
        </div>
    );
}

export const JOBS = [
    {
        n: 12,
        title: "DASH-251 · formatCount(-1200)",
        state: "warning",
        word: "Needs you · Planner",
        group: "running",
    },
    {
        n: 13,
        title: "Self-test with DASH-234",
        state: "info",
        word: "Coder · step 5 of 9",
        group: "running",
    },
    {
        n: 11,
        title: "DASH-251 · formatCount(-1200)",
        state: "success",
        word: "Done · 30 s",
        group: "done",
    },
    {
        n: 10,
        title: "DASH-247 · formatCount(999999)",
        state: "error",
        word: "Failed at Coder",
        group: "failed",
        retry: true,
    },
    {
        n: 9,
        title: "DASH-246 · README links",
        state: "neutral",
        word: "Stopped by you",
        group: "stopped",
    },
];

export function JobRows({ jobs, go, selected = null }) {
    return (
        <Card variant="outline" padding="p-2">
            {jobs.map((j) => (
                <ListRow
                    key={j.n}
                    title={`Job #${j.n} · ${j.title}`}
                    chosen={selected === j.n}
                    onClick={() => go({ job: j.n })}
                    control={
                        <StatusBadge dot={false} state={j.state}>
                            {j.word}
                        </StatusBadge>
                    }
                    trailing={
                        j.retry ? <Button2 size="sm">Retry</Button2> : null
                    }
                />
            ))}
        </Card>
    );
}

/**
 * The lead's panel: Lead · Inbox · Running · History, the same four tabs in
 * every state. A tab with nothing in it shows an empty state; it never goes
 * away. A job picked in Running or History opens on the Jobs screen.
 */
export function LeadPanel({ lead, s, set, go }) {
    const hasJobs = lead.initials === "CL";
    const [draft, setDraft] = useState("");
    const options = [
        { value: "chat", label: "Lead" },
        {
            value: "inbox",
            label: (
                <span style={row({ gap: 4 })}>
                    Inbox
                    {s.planDone ? null : <Tag3 text="2" />}
                </span>
            ),
        },
        { value: "running", label: "Running" },
        { value: "history", label: "History" },
    ];
    const tab = options.some((o) => o.value === s.tab) ? s.tab : "chat";
    return (
        <aside
            aria-label={lead.name}
            style={{ width: 400, flex: "none", height: H }}
        >
            <Panel padding={false} spacing="p-0">
                <div style={col({ height: "100%" })}>
                    <PanelHeader
                        title={
                            <Changed n="L2" beside>
                                <span style={row({ gap: 8 })}>
                                    <ChatAvatar size="md">
                                        {lead.initials}
                                    </ChatAvatar>
                                    {lead.name}
                                </span>
                            </Changed>
                        }
                        actions={
                            <ButtonIcon3
                                icon="xmark"
                                ariaLabel={`Close ${lead.name}`}
                                onClick={() => go({ lead: false })}
                            />
                        }
                    />
                    <div style={{ padding: "4px 16px 0" }}>
                        <SegmentedControl
                            block
                            size="md"
                            ariaLabel={`${lead.name} views`}
                            className="w-full"
                            value={tab}
                            onChange={(v) => set({ tab: v })}
                            options={options}
                        />
                    </div>
                    <div
                        style={col({
                            flex: 1,
                            minHeight: 0,
                            overflow: "auto",
                            padding: "12px 16px",
                        })}
                    >
                        {tab === "chat" ? (
                            <LeadChat lead={lead} s={s} set={set} go={go} />
                        ) : null}
                        {tab === "inbox" ? (
                            <InboxView s={s} set={set} go={go} />
                        ) : null}
                        {tab === "running" ? (
                            hasJobs ? (
                                <JobRows
                                    jobs={JOBS.filter(
                                        (j) => j.group === "running"
                                    )}
                                    go={go}
                                />
                            ) : (
                                <EmptyState
                                    title="Nothing running"
                                    description="A job shows here while it runs."
                                />
                            )
                        ) : null}
                        {tab === "history" ? (
                            <div style={col({ gap: 8 })}>
                                <SegmentedControl
                                    size="sm"
                                    ariaLabel="Show"
                                    value="all"
                                    onChange={() => {}}
                                    options={[
                                        { value: "all", label: "All" },
                                        {
                                            value: "done",
                                            label: `Done ${hasJobs ? 1 : 0}`,
                                        },
                                        {
                                            value: "failed",
                                            label: `Failed ${hasJobs ? 1 : 0}`,
                                        },
                                        {
                                            value: "stopped",
                                            label: `Stopped ${hasJobs ? 1 : 0}`,
                                        },
                                        { value: "tests", label: "Tests" },
                                    ]}
                                />
                                {hasJobs ? (
                                    <JobRows
                                        jobs={JOBS.filter(
                                            (j) => j.group !== "running"
                                        )}
                                        go={go}
                                    />
                                ) : (
                                    <EmptyState
                                        title="No jobs yet"
                                        description="Finished jobs show here."
                                    />
                                )}
                            </div>
                        ) : null}
                    </div>
                    <ChatComposer
                        value={draft}
                        onChange={setDraft}
                        onSend={() => setDraft("")}
                        placeholder={`Message ${lead.name}`}
                        rows={1}
                        hint={null}
                        above={
                            <div style={row({ flexWrap: "wrap", gap: 8 })}>
                                {STARTERS.map((q) => (
                                    <Button2
                                        size="xs"
                                        shape="pill"
                                        key={q}
                                        onClick={() => set({ tab: "chat" })}
                                    >
                                        {q}
                                    </Button2>
                                ))}
                            </div>
                        }
                    />
                </div>
            </Panel>
        </aside>
    );
}

// ---- The team bar on a dashboard -------------------------------------------

export function TeamBar({ dash, go, jobsLabel }) {
    const isNew = dash === "Inbox summary";
    const lead = LEADS[dash];
    const faces = isNew
        ? [lead.initials]
        : CODE_TEAM.slice(0, 5)
              .map((b) => b.initials)
              .concat(["+2"]);
    return (
        <Card variant="outline" padding="px-4 py-3">
            <div
                style={row({
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 12,
                })}
            >
                <div style={row({ gap: 12 })}>
                    <div style={row({ gap: 4 })}>
                        {faces.map((a) => (
                            <ChatAvatar
                                key={a}
                                variant="soft"
                                className="h-[30px] w-[30px] rounded-full text-xs"
                            >
                                {a}
                            </ChatAvatar>
                        ))}
                    </div>
                    <div style={col()}>
                        <SubHeading3
                            padding={false}
                            title={
                                isNew
                                    ? "Inbox summary team · just its lead"
                                    : "Code Factory team · 7 bots"
                            }
                        />
                        <Caption>
                            {isNew
                                ? "No workflow yet"
                                : "Fix DASH bugs · next run weekdays 09:00"}
                        </Caption>
                    </div>
                    <StatusBadge
                        dot={false}
                        state={isNew ? "neutral" : "success"}
                    >
                        {isNew ? "Off" : "On"}
                    </StatusBadge>
                </div>
                <div style={row({ gap: 12 })}>
                    <Changed n="1">
                        <Button2 onClick={() => go({ screen: "workflow" })}>
                            <Icon icon="bars-staggered" />
                            Workflow
                        </Button2>
                    </Changed>
                    <Changed n="2">
                        <Button2 onClick={() => go({ jobs: true })}>
                            <Icon icon="clock" />
                            Jobs
                            {jobsLabel}
                        </Button2>
                    </Changed>
                </div>
            </div>
        </Card>
    );
}

/** Running / needs-you counts on the Jobs button. */
export function JobCounts({ planDone }) {
    return (
        <span style={row({ gap: 4, marginLeft: 4 })}>
            <StatusBadge dot={false} state="info" size="xs">
                1 running
            </StatusBadge>
            {planDone ? null : (
                <StatusBadge dot={false} state="warning" size="xs">
                    1 needs you
                </StatusBadge>
            )}
        </span>
    );
}

/** A full-window screen with the lead's sidebar at its right edge. */
export function WithDock({ lead, s, set, go, children }) {
    return (
        <>
            {children}
            {s.lead ? <LeadPanel lead={lead} s={s} set={set} go={go} /> : null}
            <LeadDock
                lead={lead}
                open={!!s.lead}
                unread={lead.initials !== "CL" ? 0 : s.planDone ? 1 : 2}
                onToggle={() => go({ lead: !s.lead })}
            />
        </>
    );
}

export function BackTo({ name, go }) {
    return (
        <Button3
            ariaLabel={`Back to ${name}`}
            onClick={() => go({ screen: "dash", jobs: false })}
        >
            <Icon icon="arrow-left" />
            {name}
        </Button3>
    );
}
