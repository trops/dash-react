import React, { useState } from "react";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { ConfirmationModal } from "../../Common/Composites/ConfirmationModal";
import { ChatAvatar } from "../../Common/Composites/Chat";
import { AlertBanner } from "../../Common/AlertBanner";
import { DropdownPanel } from "../../Common/DropdownPanel";
import { MenuItem2 } from "../../Common/MenuItem";
import { Modal } from "../../Common/Modal";
import { WidgetChrome } from "../../Common/WidgetChrome";
import { ProgressBar } from "../../Common/ProgressBar";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SelectInput } from "../../Common/Input/SelectInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { RadioGroup } from "../../Common/Input/RadioGroup";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { useStatusTokens } from "../../Hooks/useStatusTokens";
import { PROVIDERS } from "./AppProviders";
import { PrsBody, RunsBody, TicketsBody } from "./Dashboard";
import {
    CODE_TEAM,
    Changed,
    Icon,
    col,
    dashboardsFor,
    openBlocked,
    row,
} from "./Frame";

/**
 * Settings › Widgets: today's page (WidgetsPage: the Library board,
 * DASH-317; the package and widget details, DASH-300), redrawn as John
 * asked on 2026-12-11: one list of every widget in Dash, each with its
 * package under its name, filtered by the same filters as the Add panel
 * (WidgetSidebar). A page opens in place of the list (← Widgets goes back).
 * Nothing here is edited in place, so the window has no Save.
 *
 * 44: Browse registry has one back, named for where it goes (today: the
 *     page's ← Widgets and the registry's own ← Back, both on screen).
 * 45: Installing from a file or a folder is a worded Install menu (today:
 *     a ⋯ that holds only those two).
 * 46: Cancelling the file picker leaves you where you were, and Install
 *     another opens the picker again (today: both land on an old five-way
 *     chooser that repeats the header's buttons).
 * 47: A widget's row opens that widget; its package is a link in its
 *     header (today: the name opens the package).
 * 48: Update all and Clean up drafts always show, disabled when there's
 *     nothing to do (John's rule: controls never appear or vanish with
 *     data; today they show only when there are updates or drafts).
 * 49: The same rule on a package: a registry package always has Update
 *     ("Up to date", disabled, when there's none), and an installed
 *     package always has Checks ("Passed its checks." or what to fix).
 * 50: One list, by name, with the package as each row's subtitle, and the
 *     Add panel's filters: search, Show, Packages, Providers, Events,
 *     Handlers, "N of M widgets" and Clear (John, 2026-12-11).
 * 51: Gone (John, 2026-12-11): Add to <dashboard>, the Just built banner
 *     and the Built into Dash cards. This page is about Dash, not one
 *     dashboard.
 */

const ME = "jg"; // signed in to the registry
const PROVIDER_LABEL = { jira: "Jira", github: "GitHub", slack: "Slack" };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const wd = (key, title, more = {}) => ({
    key,
    title,
    desc: null,
    providers: [],
    settings: [],
    usedOn: [],
    events: [],
    handlers: [],
    ...more,
});

/** What's on this Mac (the map's dashboards use these). */
const PACKAGES = [
    {
        id: "@dash/bots",
        builtIn: true,
        // Today a package's About is its first widget's description.
        description:
            "One bot's latest result: status, when it ran and why, its answer, approvals waiting, and Run now.",
        widgets: [
            wd("JobRun", "Job run", {
                desc: "This dashboard's job, step by step, with Approve, Open and Stop.",
                usedOn: [["Code Factory (Dash widgets)", 1]],
            }),
            wd("TalkToBot", "Talk to a bot", {
                desc: "A conversation with this dashboard's lead, or a bot you pick.",
                settings: ["Bot"],
                usedOn: [["Code Factory (Dash widgets)", 1]],
            }),
            wd("BotActivity", "Bot activity", {
                desc: "This dashboard's latest bot runs and approvals waiting, newest first.",
                usedOn: [["Probe", 1]],
            }),
            wd("StartJob", "Start a job", {
                desc: "Start a job on this dashboard's team: what to do, and which bot starts it.",
            }),
            wd("Team", "Team", {
                desc: "This dashboard's bots and what each is doing.",
            }),
            wd("BotResults", "Bot results", {
                desc: "One bot's latest result: status, when it ran and why, its answer, approvals waiting, and Run now.",
                settings: ["Bot"],
                usedOn: [["Inbox summary", 1]],
            }),
            wd("RunsThisWeek", "Runs this week", {
                desc: "This dashboard's jobs this week: done, failed and stopped.",
                handlers: ["refresh"],
                usedOn: [["Code Factory", 1]],
            }),
        ],
    },
    {
        id: "@trops/jira",
        version: "2.1.0",
        description:
            "Jira on your dashboard: a filtered list of tickets, and one ticket in full.",
        widgets: [
            wd("OpenTickets", "Open tickets", {
                desc: "Tickets from a Jira filter, with where each stands.",
                providers: ["jira"],
                settings: ["Jira filter", "Show"],
                events: ["ticketSelected"],
                usedOn: [
                    ["Code Factory", 1],
                    ["Probe", 1],
                ],
            }),
            wd("TicketDetail", "Ticket detail", {
                desc: "One ticket in full: its summary, status and latest comments.",
                providers: ["jira"],
                settings: ["Ticket"],
                handlers: ["showTicket"],
            }),
        ],
    },
    {
        id: "@trops/github",
        version: "1.2.0",
        update: "1.3.0",
        description: "Pull requests from your GitHub repos, with their checks.",
        widgets: [
            wd("PullRequests", "Pull requests", {
                desc: "Open and recent pull requests, and where each stands.",
                providers: ["github"],
                settings: ["Repos"],
                events: ["prSelected"],
                handlers: ["showTicket"],
                usedOn: [["Code Factory", 1]],
            }),
        ],
    },
    {
        id: "@trops/slack",
        version: "1.0.4",
        description: "Slack channels on your dashboard.",
        widgets: [
            wd("ChannelDigest", "Channel digest", {
                desc: "The latest messages in a channel you pick.",
                providers: ["slack"],
                settings: ["Channel"],
            }),
        ],
    },
    {
        id: "@acme/sprint-charts",
        version: "0.4.0",
        fromFolder: true,
        developer: true,
        problems: [
            'It starts your bots directly (widgets/SprintBurndown.js). Widgets may only send events that you wire a bot to, under the bot\'s "Run on events".',
        ],
        description: "Sprint charts from Jira boards.",
        widgets: [
            wd("SprintBurndown", "Sprint burndown", {
                desc: "Points left in the sprint, day by day.",
                providers: ["jira"],
                settings: ["Board"],
            }),
        ],
    },
    {
        id: "@ai-built/releasechecklist",
        version: "1.0.0",
        mine: true,
        built: "built today at 9:41 AM",
        description:
            "What's left before a release: changelog, version, CI and notes.",
        widgets: [
            wd("ReleaseChecklist", "Release checklist", {
                desc: "What's left before a release, ticked off as it's done.",
            }),
        ],
    },
    ...[
        ["fsprobe2film", "Fs Probe 2 Film"],
        ["fsprobe2read", "Fs Probe 2 Read"],
        ["fsprobe2text", "Fs Probe 2 Text"],
    ].map(([id, title]) => ({
        id: `@ai-built/${id}`,
        version: "1.0.0",
        mine: true,
        built: "built Dec 9 at 4:12 PM",
        description: "Reads files in a folder you pick.",
        widgets: [wd(id, title, { settings: ["Folder"] })],
    })),
    {
        id: "draft:deploy-status",
        draft: true,
        description: null,
        widgets: [
            wd("DeployStatus", "Deploy status", {
                desc: "Where each environment's last deploy stands.",
            }),
        ],
    },
];

/** The Dash registry (Browse registry). */
const REGISTRY = [
    {
        id: "@trops/jira",
        name: "Jira",
        author: "trops",
        version: "2.1.0",
        tags: ["jira", "tickets"],
        repo: "https://github.com/trops/dash-widgets-jira",
        tools: { jira: ["jira_search", "jira_get_issue"] },
    },
    {
        id: "@trops/github",
        name: "GitHub",
        author: "trops",
        version: "1.3.0",
        tags: ["github", "code"],
        repo: "https://github.com/trops/dash-widgets-github",
        tools: { github: ["list_pull_requests", "get_pull_request_status"] },
    },
    {
        id: "@trops/slack",
        name: "Slack",
        author: "trops",
        version: "1.0.4",
        tags: ["slack", "chat"],
        tools: { slack: ["conversations_history"] },
    },
    {
        id: "@trops/google-calendar",
        name: "Google Calendar",
        author: "trops",
        version: "1.1.0",
        description: "Your calendar on a dashboard: today, and what's next.",
        tags: ["calendar", "google"],
        widgets: [
            ["Today", "Today's events, the next one first.", "google-calendar"],
            [
                "Next meeting",
                "Your next meeting and who's in it.",
                "google-calendar",
            ],
        ],
        tools: { "google-calendar": ["list_events", "get_event"] },
    },
    {
        id: "@trops/algolia",
        name: "Algolia",
        author: "trops",
        version: "2.0.1",
        description: "Search analytics from your Algolia indices.",
        tags: ["algolia", "search", "analytics"],
        widgets: [
            ["Top searches", "What people search for most.", "algolia"],
            ["No-result searches", "Searches that found nothing.", "algolia"],
            [
                "Search analytics",
                "Searches, clicks and conversions.",
                "algolia",
            ],
        ],
        tools: { algolia: ["getTopSearches", "getNoResultsRate"] },
    },
    {
        id: "@community/weather",
        name: "Weather",
        author: "community",
        version: "0.9.2",
        description: "The weather where you are.",
        tags: ["weather"],
        widgets: [
            ["Weather", "Today's weather and the next three days.", null],
        ],
    },
    {
        id: "@acme/kiosk-clock",
        name: "Kiosk clock",
        author: "acme",
        version: "1.0.0",
        description: "A full-screen clock for a wall display.",
        tags: ["clock"],
        widgets: [["Clock", "The time, large.", null]],
        appOrigin: "Dash Kiosk",
        missingApis: ["kiosk"],
    },
];

/** A file and a folder the map "picks" for Install. */
const FROM_FILE = {
    id: "@acme/countdown",
    version: "1.0.0",
    fromFile: true,
    description: "Days left until a date you pick.",
    widgets: [wd("Countdown", "Countdown", { settings: ["Date"] })],
};
const FROM_FOLDER = [
    {
        id: "@trops/kanban-lite",
        version: "0.2.0",
        fromFolder: true,
        description: "A small kanban board.",
        widgets: [wd("KanbanLite", "Kanban lite", { settings: ["Columns"] })],
    },
    {
        id: "@trops/notes",
        version: "0.1.3",
        fromFolder: true,
        description: "Notes on a dashboard.",
        widgets: [wd("Notes", "Notes")],
    },
];

/** View code: the package's first widget, as the code it runs. */
const codeFor = (w) => `import React from "react";
import { WidgetChrome } from "@trops/dash-react";

export function ${w.key}({ items = [] }) {
    return (
        <WidgetChrome title="${w.title}">
            {items.map((item) => (
                <Row key={item.id} item={item} />
            ))}
        </WidgetChrome>
    );
}`;

const isInstalled = (p) => !p.builtIn && !p.draft;
const hasFix = (p) => isInstalled(p) && !!(p.problems && p.problems.length);
const packageLabel = (p) =>
    p.draft ? `${p.widgets[0].title} (draft)` : p.id.replace(/^@[^/]+\//, "");
// A package is named by its id on this page ("@trops/jira", "@dash/bots"),
// as the Add panel's subtitles name it; a draft has no package yet.
const packageName = (p) => (p.draft ? packageLabel(p) : p.id);
const subtitleOf = (p) => (p.draft ? null : p.id);
/** The Add panel's Show filter: Mine / Installed / Built in. */
const sourceOf = (p) =>
    p.builtIn
        ? "builtin"
        : p.mine || p.draft || p.id.startsWith(`@${ME}/`)
          ? "mine"
          : "installed";
const NO_FILTERS = {
    q: "",
    show: "all",
    pkg: "all",
    prov: "all",
    ev: "all",
    hd: "all",
};
const neededTypes = (p) => [...new Set(p.widgets.flatMap((w) => w.providers))];
/** The app's provider for a type (today: the first one of that type). */
const providerFor = (type) =>
    PROVIDERS.find(
        (p) => p.kind === "mcp" && p.service.toLowerCase() === type
    ) || null;

/** A flat section of a detail: a thin line above, its title, its body. */
function Section({ title, help = null, action = null, children }) {
    const t = useDashTokens();
    return (
        <section
            aria-label={typeof title === "string" ? title : undefined}
            className={`border-t ${t.hairline}`}
            style={{ ...col({ gap: 12 }), paddingTop: 16, paddingBottom: 16 }}
        >
            <div style={col({ gap: 4 })}>
                <div style={row({ justifyContent: "space-between" })}>
                    <SubHeading3 title={title} padding={false} />
                    {action}
                </div>
                {help ? <Caption block>{help}</Caption> : null}
            </div>
            {children}
        </section>
    );
}

/** A row of a flat list: a name, a muted note, an action. */
function Line({ name, note = null, tone = null, action = null, first }) {
    const t = useDashTokens();
    return (
        <div
            className={`text-sm ${first ? "" : `border-t ${t.hairline}`}`}
            style={{ ...row({ gap: 12 }), paddingTop: 8, paddingBottom: 8 }}
        >
            <span className="flex-1 min-w-0 truncate">{name}</span>
            {note ? (
                tone ? (
                    <StatusBadge
                        dot={false}
                        size="xs"
                        state={tone === "warning" ? "warning" : "success"}
                    >
                        {note}
                    </StatusBadge>
                ) : (
                    <span className={`text-xs ${t.muted}`}>{note}</span>
                )
            ) : null}
            {action}
        </div>
    );
}

/** A worded menu button: its items say what's behind it. */
function MenuButton({ title, items, ariaLabel }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="relative">
            <Button2
                title={title}
                ariaLabel={ariaLabel}
                onClick={() => setOpen(!open)}
            />
            <DropdownPanel
                isOpen={open}
                onClose={() => setOpen(false)}
                position="absolute right-0 top-full mt-1"
                align="right"
                width="w-56"
            >
                {items.map(([label, onClick]) => (
                    <MenuItem2
                        key={label}
                        onClick={() => {
                            setOpen(false);
                            onClick();
                        }}
                    >
                        {label}
                    </MenuItem2>
                ))}
            </DropdownPanel>
        </div>
    );
}

/** A header's ⋯ (three or more actions, John's rule). */
function More({ items }) {
    const [open, setOpen] = useState(false);
    const status = useStatusTokens();
    return (
        <div className="relative">
            <ButtonIcon3
                icon="ellipsis"
                variant="outline"
                ariaLabel="More actions"
                tooltip="More actions"
                onClick={() => setOpen(!open)}
            />
            <DropdownPanel
                isOpen={open}
                onClose={() => setOpen(false)}
                position="absolute right-0 top-full mt-1"
                align="right"
                width="w-56"
            >
                {items.map((item, i) => (
                    <React.Fragment key={item.label}>
                        {item.danger && i > 0 ? (
                            <DropdownPanel.Divider />
                        ) : null}
                        <MenuItem2
                            onClick={() => {
                                setOpen(false);
                                item.onClick();
                            }}
                        >
                            <span
                                className={item.danger ? status.error.icon : ""}
                                style={row({ gap: 8 })}
                            >
                                <Icon icon={item.icon} />
                                {item.label}
                            </span>
                        </MenuItem2>
                    </React.Fragment>
                ))}
            </DropdownPanel>
        </div>
    );
}

/** One or two secondary actions as icon buttons; three or more in ⋯. */
function HeaderActions({ items }) {
    if (!items.length) return null;
    if (items.length >= 3) return <More items={items} />;
    return items.map((b) => (
        <ButtonIcon3
            key={b.label}
            icon={b.icon}
            variant="outline"
            ariaLabel={b.label}
            tooltip={b.label}
            danger={!!b.danger}
            onClick={b.onClick}
        />
    ));
}

/** A package's mark (an outlined box) or a widget's (accent square). */
function Mark({ widget = false }) {
    const t = useDashTokens();
    return (
        <span
            aria-hidden="true"
            className={`rounded-lg ${widget ? `${t.accentSoft} ${t.accent}` : `border ${t.hairline}`}`}
            style={{
                ...row({ justifyContent: "center" }),
                width: 40,
                height: 40,
                flexShrink: 0,
            }}
        >
            <Icon icon={widget ? "cube" : "box"} />
        </span>
    );
}

/** A window of its own: title, body, buttons. */
function Dialog({ title, sub = null, onClose, footer, children }) {
    const t = useDashTokens();
    return (
        <Modal
            isOpen
            setIsOpen={(open) => {
                if (!open) onClose();
            }}
            width="w-full max-w-xl"
            height="h-auto"
        >
            <div
                className={`dr-modal-surface flex flex-col rounded-lg overflow-clip border ${t.hairline} ${t.surface} ${t.text}`}
            >
                <div
                    className={`border-b ${t.hairline}`}
                    style={{ ...col({ gap: 4 }), padding: 16 }}
                >
                    <span className="text-lg font-semibold">{title}</span>
                    {sub ? <Caption block>{sub}</Caption> : null}
                </div>
                <div
                    style={{
                        ...col({ gap: 16 }),
                        padding: 20,
                        maxHeight: 520,
                        overflowY: "auto",
                    }}
                >
                    {children}
                </div>
                <div
                    className={`border-t ${t.hairline}`}
                    style={{
                        ...row({ justifyContent: "flex-end", gap: 8 }),
                        padding: "12px 20px",
                    }}
                >
                    {footer}
                </div>
            </div>
        </Modal>
    );
}

/** Rows with a status word, for the previews. */
function Lines({ items }) {
    const t = useDashTokens();
    return (
        <div style={{ margin: "0 -8px" }}>
            {items.map(([title, word, state], i) => (
                <ListRow
                    key={title}
                    className={i ? `rounded-none border-t ${t.hairline}` : ""}
                    title={title}
                    control={
                        word ? (
                            <StatusBadge dot={false} state={state}>
                                {word}
                            </StatusBadge>
                        ) : null
                    }
                />
            ))}
        </div>
    );
}

function ChecklistBody() {
    const [done, setDone] = useState(["Changelog written", "Version bumped"]);
    return (
        <div style={col({ gap: 8 })}>
            {[
                "Changelog written",
                "Version bumped",
                "CI green",
                "Release notes posted",
            ].map((item) => (
                <Checkbox
                    key={item}
                    label={item}
                    checked={done.includes(item)}
                    onChange={(on) =>
                        setDone(
                            on
                                ? [...done, item]
                                : done.filter((x) => x !== item)
                        )
                    }
                />
            ))}
        </div>
    );
}

/** What each widget shows in its Preview. */
const BODIES = {
    JobRun: () => (
        <Lines
            items={[
                ["Triage · DASH-251", "Done", "success"],
                ["Planner · the plan", "Needs you", "warning"],
                ["Coder · the fix", "Waiting", "neutral"],
            ]}
        />
    ),
    TalkToBot: () => (
        <div style={row({ gap: 12 })}>
            <ChatAvatar size="md">CL</ChatAvatar>
            <Caption>
                Code Factory lead · ask it anything about this team.
            </Caption>
        </div>
    ),
    BotActivity: () => (
        <Lines
            items={[
                ["Coder · fix/DASH-251", "Running", "info"],
                ["Reviewer · PR #1124", "Needs you", "warning"],
                ["Triage · DASH-263", "Done", "success"],
            ]}
        />
    ),
    StartJob: () => (
        <Caption block>
            What to do, and which bot starts it. Starts with the Code Factory
            lead.
        </Caption>
    ),
    Team: () => (
        <div style={col({ gap: 8 })}>
            {CODE_TEAM.slice(0, 4).map((b) => (
                <div key={b.name} style={row({ gap: 8 })}>
                    <ChatAvatar>{b.initials}</ChatAvatar>
                    <span className="text-sm flex-1 min-w-0 truncate">
                        {b.name}
                    </span>
                    <Caption>{b.role}</Caption>
                </div>
            ))}
        </div>
    ),
    BotResults: () => (
        <Lines items={[["Mail summarizer · ran at 8:00", "Done", "success"]]} />
    ),
    RunsThisWeek: () => <RunsBody />,
    OpenTickets: () => <TicketsBody s={{ planDone: false }} go={() => {}} />,
    TicketDetail: () => (
        <Lines
            items={[["DASH-251 · formatCount(-1200)", "In progress", "info"]]}
        />
    ),
    PullRequests: () => <PrsBody />,
    ChannelDigest: () => (
        <Lines items={[["#dash · Coder opened fix/DASH-251", null]]} />
    ),
    SprintBurndown: () => (
        <div style={col({ gap: 8 })}>
            <ProgressBar value={60} size="sm" />
            <Caption block>12 of 20 points done · 4 days left</Caption>
        </div>
    ),
    ReleaseChecklist: () => <ChecklistBody />,
    fsprobe2film: () => <Caption block>film.mp4 · 2.4 MB</Caption>,
    fsprobe2read: () => (
        <Caption block>Read 3 files in Documents/Probe</Caption>
    ),
    fsprobe2text: () => <Caption block>probe.txt · 12 lines</Caption>,
    DeployStatus: () => (
        <Lines
            items={[
                ["production", "Deployed", "success"],
                ["staging", "Deploying", "info"],
            ]}
        />
    ),
    Countdown: () => <Caption block>12 days left</Caption>,
    KanbanLite: () => <Caption block>To do 3 · Doing 1 · Done 5</Caption>,
    Notes: () => <Caption block>No notes yet.</Caption>,
};

/** Today's live preview: a server widget starts its server first. */
function Preview({ widget, onSetUp }) {
    const [running, setRunning] = useState(false);
    const body = (BODIES[widget.key] || (() => null))();
    const chrome = (
        <WidgetChrome divider={false} title={widget.title}>
            {body}
        </WidgetChrome>
    );
    if (!widget.providers.length) return chrome;
    const missing = widget.providers.find((type) => !providerFor(type));
    if (missing) {
        return (
            <div style={col({ gap: 8 })}>
                <Caption block>
                    {`Needs a ${missing} provider to show live data.`}
                </Caption>
                <div>
                    <Button2
                        size="sm"
                        title="Set up"
                        onClick={() => onSetUp(missing)}
                    />
                </div>
            </div>
        );
    }
    const names = widget.providers.map((type) => providerFor(type).name);
    if (!running) {
        return (
            <div style={col({ gap: 8 })}>
                <Caption block>
                    {`This preview starts your ${widget.providers.join(", ")} server and calls the real service. Uses ${names.join(", ")}.`}
                </Caption>
                <div>
                    <Button2
                        size="sm"
                        title="Start preview"
                        onClick={() => setRunning(true)}
                    />
                </div>
            </div>
        );
    }
    return (
        <div style={col({ gap: 8 })}>
            {chrome}
            <div style={row({ gap: 8 })}>
                <Caption>{`Running with ${names.join(", ")}.`}</Caption>
                <Button3 size="sm" title="Reload" onClick={() => {}} />
                <Button3
                    size="sm"
                    title="Stop"
                    onClick={() => setRunning(false)}
                />
            </div>
        </div>
    );
}

export function useWidgetsPage({ s, go, onOpenProvider, onSetUpProvider }) {
    const t = useDashTokens();
    const dashNames = dashboardsFor(s.dash).map((d) => d.name);
    const [pkgs, setPkgs] = useState(PACKAGES);
    const [view, setView] = useState((s && s.widgetsView) || { mode: "list" });
    const [status, setStatus] = useState(null);
    const [ask, setAsk] = useState(null);
    const [dialog, setDialog] = useState(null);
    const [published, setPublished] = useState({});
    const [regQuery, setRegQuery] = useState("");
    const [showAll, setShowAll] = useState(false);
    const [filters, setFilters] = useState(NO_FILTERS);
    const [result, setResult] = useState(null);

    const usage = (w) => w.usedOn.filter(([d]) => dashNames.includes(d));
    const go2 = (v) => {
        setView(v);
        setStatus(null);
    };
    const toList = () => go2({ mode: "list" });
    const openPackage = (p) => go2({ mode: "package", id: p.id });
    const openWidget = (p, w) => go2({ mode: "widget", id: p.id, key: w.key });
    const removePackage = (p) => {
        setPkgs(pkgs.filter((x) => x.id !== p.id));
        toList();
    };
    const askRemove = (p, w = null) => {
        if (p.draft) {
            const used = p.widgets.flatMap(usage);
            setAsk({
                title: "Delete draft?",
                message: `This permanently deletes the draft and its files.${
                    used.length
                        ? ` It's used on ${plural(used.length, "dashboard")} (${used
                              .map(([d]) => d)
                              .join(", ")}), which will show it as missing.`
                        : ""
                }`,
                confirmLabel: "Delete",
                onConfirm: () => {
                    setAsk(null);
                    removePackage(p);
                },
            });
            return;
        }
        const n = p.widgets.length;
        const usedOn = [...new Set(p.widgets.flatMap(usage).map(([d]) => d))];
        const where = (x) => {
            const u = usage(x);
            return u.length ? ` · on ${u.map(([d]) => d).join(", ")}` : "";
        };
        setAsk({
            title: `Uninstall ${packageLabel(p)}?`,
            confirmLabel: "Uninstall",
            intro:
                n === 1
                    ? usedOn.length
                        ? `It's used on ${usedOn.join(", ")}.`
                        : "It isn't on any dashboard."
                    : w
                      ? `${w.title} comes with ${plural(n - 1, "other widget")} in the ${packageLabel(p)} package. Uninstalling removes all ${n}:`
                      : `This removes its ${n} widgets:`,
            items: n === 1 ? [] : p.widgets.map((x) => `${x.title}${where(x)}`),
            note: p.fromFolder
                ? `Dash removes its copy. Your folder stays where it is.${
                      usedOn.length
                          ? ` ${n === 1 ? "Its cells" : "Their cells"} will show "Widget Not Found" until you load it again.`
                          : ""
                  }`
                : p.mine
                  ? "This can't be undone: it isn't in the registry."
                  : usedOn.length
                    ? `On ${usedOn.length === 1 ? "that dashboard" : `those ${usedOn.length} dashboards`}, ${n === 1 ? "its cell will show" : "the cells will show"} "Widget Not Found" until you reinstall it from the registry.`
                    : "",
            onConfirm: () => {
                setAsk(null);
                removePackage(p);
            },
        });
    };
    const installPackages = (list, message, details = null) => {
        const fresh = list.filter((p) => !pkgs.some((x) => x.id === p.id));
        setPkgs([...pkgs, ...fresh]);
        setDialog({
            kind: "progress",
            folder: !!details,
            // A replaced package installs again; a folder's load.
            rows: list.map((p) => [
                p.id,
                details
                    ? pkgs.some((x) => x.id === p.id)
                        ? "Already installed"
                        : "Loaded"
                    : "Installed",
            ]),
        });
        return { message, details };
    };
    // The map "picks" countdown.zip; one that's installed asks first (today).
    const installFile = () => {
        const run = () => {
            setResult({
                ...installPackages(
                    [FROM_FILE],
                    `Installed as ${FROM_FILE.id}.`
                ),
                kind: "file",
            });
            go2({ mode: "result" });
        };
        if (!pkgs.some((p) => p.id === FROM_FILE.id)) return run();
        setAsk({
            title: "Replace the installed package?",
            message: `${FROM_FILE.id} is already installed. Replace it with the one in this file? Its widgets on your dashboards will use the new code.`,
            confirmLabel: "Replace it",
            variant: "default",
            onConfirm: () => {
                setAsk(null);
                run();
            },
        });
    };
    const installFolder = () => {
        setResult({
            ...installPackages(
                FROM_FOLDER,
                `Loaded ${FROM_FOLDER.length} widgets from folder: ${FROM_FOLDER.map((p) => p.id).join(", ")}.`,
                FROM_FOLDER.map((p) => p.widgets[0].title)
            ),
            kind: "folder",
        });
        go2({ mode: "result" });
    };

    // Every widget in Dash, by name (50), filtered as the Add panel filters.
    const rows = pkgs
        .flatMap((p) => p.widgets.map((w) => ({ p, w })))
        .sort((a, b) => a.w.title.localeCompare(b.w.title));
    const f = filters;
    const setF = (patch) => setFilters({ ...f, ...patch });
    const filtering = JSON.stringify(f) !== JSON.stringify(NO_FILTERS);
    const shown = rows.filter(({ p, w }) => {
        const q = f.q.trim().toLowerCase();
        const words = [w.title, w.key, w.desc].filter(Boolean).join(" ");
        if (q && !words.toLowerCase().includes(q)) return false;
        if (f.show !== "all" && sourceOf(p) !== f.show) return false;
        if (f.pkg !== "all" && (p.draft ? "Other" : p.id) !== f.pkg)
            return false;
        if (f.prov === "none" && w.providers.length) return false;
        if (!["all", "none"].includes(f.prov) && !w.providers.includes(f.prov))
            return false;
        if (f.ev !== "all" && w.events.length > 0 !== (f.ev === "yes"))
            return false;
        if (f.hd !== "all" && w.handlers.length > 0 !== (f.hd === "yes"))
            return false;
        return true;
    });
    const pkgOptions = [
        ...new Set(rows.map(({ p }) => (p.draft ? "Other" : p.id))),
    ].sort();
    const provOptions = [
        ...new Set(rows.flatMap(({ w }) => w.providers)),
    ].sort();
    const updates = pkgs.filter((p) => isInstalled(p) && p.update);
    const drafts = pkgs.filter((p) => p.draft);
    const metaFor = (w) => {
        const u = usage(w);
        const where = u.length
            ? `on ${u.map(([d]) => d).join(", ")}`
            : "not on a dashboard";
        const prov = w.providers.map((x) => PROVIDER_LABEL[x] || x).join(", ");
        return prov ? `${prov} · ${where}` : where;
    };

    const statusBanner = status ? (
        <AlertBanner
            variant="info"
            size="compact"
            animate={false}
            message={status}
        />
    ) : null;

    /* ---- the page ---- */
    const select = (key, label, options) => (
        <SelectInput
            size="sm"
            ariaLabel={label}
            value={f[key]}
            onChange={(v) => setF({ [key]: v })}
            options={options}
        />
    );
    const listBody = (
        <div style={col({ gap: 16 })}>
            <div style={row({ justifyContent: "space-between" })}>
                <SubHeading as="h1" title="Widgets" padding={false} />
                <div style={row({ gap: 8 })}>
                    <Changed n="45">
                        <MenuButton
                            title="Install"
                            ariaLabel="Install a widget from a file or a folder"
                            items={[
                                ["From a .zip file…", installFile],
                                ["From a folder…", installFolder],
                            ]}
                        />
                    </Changed>
                    <MenuButton
                        title="Build a widget"
                        items={[
                            [
                                "Make with AI",
                                () =>
                                    setStatus(
                                        "Dash Lead opens in Create to plan a widget with you."
                                    ),
                            ],
                            [
                                "Build it by hand",
                                () =>
                                    setStatus(
                                        "The Widget Builder opens: pick a layout and parts yourself. No AI."
                                    ),
                            ],
                        ]}
                    />
                    <Button2
                        title="Browse registry"
                        onClick={() => go2({ mode: "registry" })}
                    />
                </div>
            </div>
            {statusBanner}
            <Changed n="50" block>
                <div style={col({ gap: 8 })}>
                    <SearchInput
                        value={f.q}
                        onChange={(v) =>
                            setF({ q: v && v.target ? v.target.value : v })
                        }
                        placeholder="Search widgets..."
                        ariaLabel="Search widgets"
                    />
                    <div
                        role="group"
                        aria-label="Filters"
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                            gap: 8,
                        }}
                    >
                        {select("show", "Show", [
                            { value: "all", label: "All widgets" },
                            { value: "mine", label: "Mine" },
                            { value: "installed", label: "Installed" },
                            { value: "builtin", label: "Built in" },
                        ])}
                        {select("pkg", "Packages", [
                            { value: "all", label: "All Packages" },
                            ...pkgOptions.map((x) => ({ value: x, label: x })),
                        ])}
                        {select("prov", "Providers", [
                            { value: "all", label: "All Providers" },
                            { value: "none", label: "No Providers" },
                            ...provOptions.map((x) => ({ value: x, label: x })),
                        ])}
                        {select("ev", "Events", [
                            { value: "all", label: "Events: Any" },
                            { value: "yes", label: "Has Events" },
                            { value: "no", label: "No Events" },
                        ])}
                        {select("hd", "Handlers", [
                            { value: "all", label: "Handlers: Any" },
                            { value: "yes", label: "Has Handlers" },
                            { value: "no", label: "No Handlers" },
                        ])}
                    </div>
                </div>
            </Changed>
            <div style={col({ gap: 8 })}>
                <div style={row({ justifyContent: "space-between" })}>
                    <span style={row({ gap: 8 })}>
                        <Caption>
                            {filtering
                                ? `${shown.length} of ${rows.length} widgets`
                                : `${rows.length} widgets`}
                        </Caption>
                        <Button3
                            size="sm"
                            title="Clear"
                            disabled={!filtering}
                            tooltip={
                                filtering ? undefined : "No filters to clear"
                            }
                            onClick={() => setFilters(NO_FILTERS)}
                        />
                    </span>
                    <Changed n="48">
                        <span style={row({ gap: 8 })}>
                            <Button3
                                size="sm"
                                title={
                                    updates.length
                                        ? `${plural(updates.length, "update")} · Update all`
                                        : "Update all"
                                }
                                disabled={!updates.length}
                                tooltip={
                                    updates.length
                                        ? undefined
                                        : "Every package is up to date"
                                }
                                onClick={() =>
                                    setDialog({
                                        kind: "updateAll",
                                        picked: updates.map((p) => p.id),
                                        done: false,
                                    })
                                }
                            />
                            <Button3
                                size="sm"
                                title={
                                    drafts.length
                                        ? `Clean up ${plural(drafts.length, "draft")}`
                                        : "Clean up drafts"
                                }
                                disabled={!drafts.length}
                                tooltip={
                                    drafts.length
                                        ? undefined
                                        : "No drafts to clean up"
                                }
                                onClick={() =>
                                    setAsk({
                                        title: "Clean up drafts?",
                                        message: `This permanently deletes ${plural(
                                            drafts.length,
                                            "in-progress widget"
                                        )} and their files: ${drafts
                                            .map((d) => d.widgets[0].title)
                                            .join(
                                                ", "
                                            )}. This can't be undone.`,
                                        confirmLabel: `Delete ${plural(drafts.length, "draft")}`,
                                        onConfirm: () => {
                                            setAsk(null);
                                            setPkgs(
                                                pkgs.filter((x) => !x.draft)
                                            );
                                        },
                                    })
                                }
                            />
                        </span>
                    </Changed>
                </div>
                <div role="list" aria-label="Widgets">
                    {shown.map(({ p, w }, i) => {
                        const item = (
                            <ListRow
                                key={`${p.id}:${w.key}`}
                                className={`rounded-none ${i ? `border-t ${t.hairline}` : ""}`}
                                title={w.title}
                                meta={subtitleOf(p)}
                                onClick={() => openWidget(p, w)}
                                control={
                                    <span style={row({ gap: 12 })}>
                                        <Caption>{metaFor(w)}</Caption>
                                        {hasFix(p) ? (
                                            <StatusBadge
                                                dot={false}
                                                size="xs"
                                                state="warning"
                                            >
                                                Fix
                                            </StatusBadge>
                                        ) : p.update ? (
                                            <StatusBadge
                                                dot={false}
                                                size="xs"
                                                state="info"
                                            >
                                                Update
                                            </StatusBadge>
                                        ) : p.draft ? (
                                            <StatusBadge
                                                dot={false}
                                                size="xs"
                                                state="neutral"
                                            >
                                                Draft
                                            </StatusBadge>
                                        ) : null}
                                    </span>
                                }
                            />
                        );
                        return i === 0 ? (
                            <Changed key={`${p.id}:${w.key}`} n="47" block>
                                {item}
                            </Changed>
                        ) : (
                            item
                        );
                    })}
                    {!shown.length ? (
                        <div
                            style={{
                                ...col({ gap: 8, alignItems: "center" }),
                                padding: 24,
                            }}
                        >
                            <Caption>No widgets match</Caption>
                            <Button3
                                size="sm"
                                title="Clear filters"
                                onClick={() => setFilters(NO_FILTERS)}
                            />
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );

    /* ---- one package ---- */
    const packageBody = (p) => {
        const first = p.widgets[0];
        const own = p.mine && !p.builtIn;
        const pub = published[p.id] || null;
        const source = p.builtIn
            ? "built-in"
            : p.draft
              ? "draft"
              : own
                ? pub
                    ? "yours · published"
                    : "yours · not published"
                : p.fromFolder
                  ? "from a folder"
                  : "installed";
        const kicker = [
            "Package",
            p.version ? `v${p.version}` : null,
            source,
            p.built || null,
        ]
            .filter(Boolean)
            .join(" · ");
        // A package from the registry always has Update (49).
        const fromRegistry =
            isInstalled(p) && !p.mine && !p.fromFolder && !p.fromFile;
        const todo = [
            fromRegistry
                ? {
                      label: p.update ? `Update to v${p.update}` : "Up to date",
                      icon: "arrow-up",
                      disabled: !p.update,
                      tooltip: p.update
                          ? undefined
                          : "No newer version in the registry",
                      mark: true,
                      onClick: () => {
                          setPkgs(
                              pkgs.map((x) =>
                                  x.id === p.id
                                      ? {
                                            ...x,
                                            version: x.update,
                                            update: null,
                                        }
                                      : x
                              )
                          );
                          setStatus(`Updated ${p.id} to v${p.update}.`);
                      },
                  }
                : null,
            p.draft
                ? {
                      label: "Resume",
                      icon: "play",
                      onClick: () =>
                          setStatus(
                              `The Widget Builder opens where you left ${first.title}.`
                          ),
                  }
                : null,
            own
                ? {
                      label: pub ? "Publish new version…" : "Publish…",
                      icon: "upload",
                      onClick: () =>
                          setDialog({
                              kind: "publish",
                              id: p.id,
                              bump: pub ? "patch" : "none",
                              visibility: "public",
                              remix: null,
                              done: false,
                          }),
                  }
                : null,
        ].filter(Boolean);
        const main = todo[0] || null;
        const more = [
            isInstalled(p)
                ? {
                      label: "View code",
                      icon: "code",
                      onClick: () => setDialog({ kind: "code", id: p.id }),
                  }
                : null,
            p.builtIn
                ? null
                : {
                      label: "Open in Finder",
                      icon: "folder-open",
                      onClick: () =>
                          setStatus("Finder opens the package's folder."),
                  },
            ...todo.slice(1),
            p.builtIn
                ? null
                : {
                      label: p.draft ? "Delete package…" : "Uninstall package…",
                      icon: "trash",
                      danger: true,
                      onClick: () => askRemove(p),
                  },
        ].filter(Boolean);
        const types = neededTypes(p);
        return (
            <div style={col({ gap: 0 })}>
                <div style={{ ...row({ gap: 12 }), paddingBottom: 16 }}>
                    <Mark />
                    <div style={col({ gap: 4, flex: 1, minWidth: 0 })}>
                        <SectionLabel text={kicker} />
                        <SubHeading
                            as="span"
                            title={packageName(p)}
                            padding={false}
                            className={isInstalled(p) ? "font-mono" : ""}
                        />
                    </div>
                    {main ? (
                        main.mark ? (
                            <Changed n="49">
                                <Button
                                    size="sm"
                                    title={main.label}
                                    disabled={!!main.disabled}
                                    tooltip={main.tooltip}
                                    onClick={main.onClick}
                                />
                            </Changed>
                        ) : (
                            <Button
                                size="sm"
                                title={main.label}
                                onClick={main.onClick}
                            />
                        )
                    ) : null}
                    <HeaderActions items={more} />
                </div>
                {statusBanner ? (
                    <div style={{ paddingBottom: 12 }}>{statusBanner}</div>
                ) : null}
                {isInstalled(p) ? (
                    <Changed n="49" block>
                        <Section
                            title="Checks"
                            help={
                                hasFix(p)
                                    ? "Didn't pass its checks. It still works, but these need fixing:"
                                    : null
                            }
                        >
                            {hasFix(p) ? (
                                <>
                                    <div style={col({ gap: 4 })}>
                                        {p.problems.map((x) => (
                                            <span
                                                key={x}
                                                className="text-sm whitespace-pre-wrap"
                                            >
                                                {x}
                                            </span>
                                        ))}
                                    </div>
                                    <div>
                                        <Button2
                                            size="sm"
                                            title="Fix with AI"
                                            onClick={() =>
                                                setStatus(
                                                    `Dash Lead opens to fix ${first.title} with you: it didn't pass its checks.`
                                                )
                                            }
                                        />
                                    </div>
                                </>
                            ) : (
                                <span className="text-sm">
                                    Passed its checks.
                                </span>
                            )}
                        </Section>
                    </Changed>
                ) : null}
                <Section title="About">
                    <span className="text-sm">
                        {p.description || (
                            <span className={t.muted}>No description.</span>
                        )}
                    </span>
                    {p.developer ? (
                        <Caption block>
                            Runs the code its developer packaged — Dash checked
                            the source that came with it.
                        </Caption>
                    ) : null}
                    {own ? (
                        <Caption block>
                            {pub
                                ? `Published v${pub} · installed v${p.version}`
                                : "Not published yet"}
                        </Caption>
                    ) : null}
                </Section>
                <Section title="Widgets in it">
                    <div>
                        {p.widgets.map((w, i) => (
                            <Line
                                key={w.key}
                                first={!i}
                                name={w.title}
                                note={
                                    usage(w).length
                                        ? `On ${usage(w).length}`
                                        : "Not used"
                                }
                                action={
                                    <Button3
                                        size="sm"
                                        title="Open"
                                        ariaLabel={`Open ${w.title}`}
                                        onClick={() => openWidget(p, w)}
                                    />
                                }
                            />
                        ))}
                    </div>
                </Section>
                <Section title="Needs providers">
                    {types.length ? (
                        <div>
                            {types.map((type, i) => {
                                const found = providerFor(type);
                                return (
                                    <Line
                                        key={type}
                                        first={!i}
                                        name={type}
                                        note={
                                            found ? found.status : "Not set up"
                                        }
                                        tone={found ? "success" : "warning"}
                                        action={
                                            found ? (
                                                <Button3
                                                    size="sm"
                                                    title="Open"
                                                    ariaLabel={`Open ${found.name}`}
                                                    onClick={() =>
                                                        onOpenProvider(
                                                            found.name
                                                        )
                                                    }
                                                />
                                            ) : (
                                                <Button3
                                                    size="sm"
                                                    title="Set up"
                                                    ariaLabel={`Set up ${type}`}
                                                    onClick={() =>
                                                        onSetUpProvider(
                                                            PROVIDER_LABEL[type]
                                                        )
                                                    }
                                                />
                                            )
                                        }
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <Caption block>None</Caption>
                    )}
                </Section>
                {p.builtIn ? null : (
                    <Section
                        title="Permissions"
                        action={
                            <Button3
                                size="sm"
                                title="Manage in Permissions & approvals"
                                disabled
                                tooltip="Not drawn in this mockup"
                            />
                        }
                    >
                        <span className="text-sm">
                            {types.length
                                ? `Reaches ${types.join(", ")} through ${
                                      types.length === 1
                                          ? "its provider"
                                          : "its providers"
                                  }. What its widgets may use there is set in Permissions & approvals.`
                                : "It doesn't use any providers."}
                        </span>
                    </Section>
                )}
            </div>
        );
    };

    /* ---- one widget ---- */
    const widgetBody = (p, w) => {
        const used = usage(w);
        const changeable = isInstalled(p);
        const fromLink = (
            <button
                type="button"
                onClick={() => openPackage(p)}
                aria-label={`Open the ${packageName(p)} package`}
                className="underline hover:underline"
            >
                {packageName(p)}
            </button>
        );
        return (
            <div style={col({ gap: 0 })}>
                <div style={{ ...row({ gap: 12 }), paddingBottom: 16 }}>
                    <Mark widget />
                    <div style={col({ gap: 4, flex: 1, minWidth: 0 })}>
                        <span
                            className={`text-xs font-semibold ${t.muted}`}
                            style={row({ gap: 4 })}
                        >
                            Widget · from
                            <Changed n="47">{fromLink}</Changed>
                        </span>
                        <SubHeading as="span" title={w.title} padding={false} />
                    </div>
                    {changeable ? (
                        <HeaderActions
                            items={[
                                {
                                    label: "Change with AI",
                                    icon: "wand-magic-sparkles",
                                    onClick: () =>
                                        setStatus(
                                            `Dash Lead opens to change ${w.title} with you.`
                                        ),
                                },
                                {
                                    label: "Edit the code yourself",
                                    icon: "code",
                                    onClick: () =>
                                        setStatus(
                                            `The Widget Builder opens with ${w.title}'s code.`
                                        ),
                                },
                            ]}
                        />
                    ) : null}
                </div>
                {w.desc ? (
                    <p
                        className={`text-sm ${t.muted}`}
                        style={{ paddingBottom: 16 }}
                    >
                        {w.desc}
                    </p>
                ) : null}
                {statusBanner ? (
                    <div style={{ paddingBottom: 12 }}>{statusBanner}</div>
                ) : null}
                <Section title="Preview">
                    <Preview
                        key={`${p.id}|${w.key}`}
                        widget={w}
                        onSetUp={(type) =>
                            onSetUpProvider(PROVIDER_LABEL[type])
                        }
                    />
                </Section>
                <Section title="Used on">
                    {used.length ? (
                        <div>
                            {used.map(([d, count], i) => (
                                <Line
                                    key={d}
                                    first={!i}
                                    name={d}
                                    note={
                                        count > 1 ? plural(count, "time") : null
                                    }
                                    action={
                                        <Button3
                                            size="sm"
                                            title="Open"
                                            ariaLabel={`Open ${d}`}
                                            disabled={!!openBlocked(d)}
                                            tooltip={
                                                openBlocked(d) || undefined
                                            }
                                            onClick={() =>
                                                go({
                                                    overlay: null,
                                                    dash: d,
                                                    screen: "dash",
                                                })
                                            }
                                        />
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <Caption block>Not on a dashboard yet.</Caption>
                    )}
                </Section>
                <Section
                    title="Settings it takes"
                    help="Set per dashboard, in that dashboard's settings."
                >
                    <span className="text-sm">
                        {w.settings.length ? w.settings.join(", ") : "None"}
                    </span>
                </Section>
            </div>
        );
    };

    /* ---- Browse registry ---- */
    const installedIds = pkgs.map((p) => p.id);
    const regWidgets = (r) =>
        r.widgets ||
        (pkgs.find((p) => p.id === r.id) || { widgets: [] }).widgets.map(
            (w) => [w.title, w.desc, w.providers[0] || null]
        );
    const registryBody = () => {
        const q = regQuery.trim().toLowerCase();
        const list = REGISTRY.filter(
            (r) =>
                (showAll || !r.missingApis) &&
                (!q || `${r.name} ${r.id}`.toLowerCase().includes(q))
        );
        return (
            <div style={col({ gap: 12 })}>
                <SearchInput
                    value={regQuery}
                    onChange={setRegQuery}
                    placeholder="Search packages..."
                    ariaLabel="Search packages"
                />
                <Checkbox
                    label="Show all packages"
                    checked={showAll}
                    onChange={(on) => setShowAll(!!on)}
                />
                <div role="list" aria-label="Registry packages">
                    {list.map((r, i) => {
                        const got = installedIds.includes(r.id);
                        return (
                            <ListRow
                                key={r.id}
                                className={`rounded-none ${i ? `border-t ${t.hairline}` : ""}`}
                                icon={
                                    r.missingApis
                                        ? "triangle-exclamation"
                                        : "cube"
                                }
                                title={r.name}
                                onClick={() =>
                                    go2({ mode: "registryPkg", id: r.id })
                                }
                                control={
                                    <span style={row({ gap: 12 })}>
                                        {got ? (
                                            <StatusBadge
                                                dot={false}
                                                size="xs"
                                                state="success"
                                            >
                                                Installed
                                            </StatusBadge>
                                        ) : null}
                                        <Caption>
                                            {plural(
                                                regWidgets(r).length,
                                                "widget"
                                            )}
                                        </Caption>
                                    </span>
                                }
                            />
                        );
                    })}
                    {!list.length ? (
                        <Caption block>No packages match your search.</Caption>
                    ) : null}
                </div>
            </div>
        );
    };
    const registryPkgBody = (r) => {
        const got = installedIds.includes(r.id);
        const local = pkgs.find((p) => p.id === r.id);
        const description = r.description || (local && local.description);
        const install = () => {
            const widgets = regWidgets(r).map(([title, desc, type]) =>
                wd(title.replace(/\W/g, ""), title, {
                    desc,
                    providers: type ? [type] : [],
                })
            );
            installPackages(
                [
                    {
                        id: r.id,
                        version: r.version,
                        description,
                        widgets,
                    },
                ],
                null
            );
        };
        return (
            <div style={col({ gap: 16 })}>
                <div style={row({ gap: 12 })}>
                    <Icon icon="cube" />
                    <div style={col({ gap: 4, flex: 1, minWidth: 0 })}>
                        <span style={row({ gap: 8 })}>
                            <SubHeading3 title={r.name} padding={false} />
                            {got ? (
                                <StatusBadge
                                    dot={false}
                                    size="xs"
                                    state="success"
                                >
                                    Installed
                                </StatusBadge>
                            ) : null}
                        </span>
                        <Caption>{`by ${r.author} · v${r.version}`}</Caption>
                    </div>
                </div>
                {description ? (
                    <span className="text-sm">{description}</span>
                ) : null}
                <Caption block>{r.tags.join(" · ")}</Caption>
                <div style={col({ gap: 8 })}>
                    <SectionLabel text="Included widgets" />
                    {regWidgets(r).map(([title, desc, type]) => (
                        <div
                            key={title}
                            className={`rounded-lg border ${t.hairline}`}
                            style={{ ...col({ gap: 4 }), padding: 8 }}
                        >
                            <span className="text-sm font-medium">{title}</span>
                            {desc ? <Caption block>{desc}</Caption> : null}
                            {type ? (
                                <span>
                                    <StatusBadge
                                        dot={false}
                                        size="xs"
                                        state="info"
                                    >
                                        {`${type} *`}
                                    </StatusBadge>
                                </span>
                            ) : null}
                        </div>
                    ))}
                </div>
                {r.tools ? (
                    <div style={col({ gap: 8 })}>
                        <SectionLabel text="Required tools" />
                        {Object.entries(r.tools).map(([server, tools]) => (
                            <div key={server} style={col({ gap: 4 })}>
                                <span className="text-xs font-mono">
                                    {server}
                                </span>
                                <Caption block>{tools.join(", ")}</Caption>
                            </div>
                        ))}
                    </div>
                ) : null}
                {r.appOrigin ? (
                    <Caption block>{`Built for ${r.appOrigin}`}</Caption>
                ) : null}
                {r.missingApis ? (
                    <AlertBanner
                        variant="warning"
                        size="compact"
                        animate={false}
                        message={`Incompatible — requires ${r.missingApis.join(", ")} API`}
                    />
                ) : null}
                {r.repo ? (
                    <div style={col({ gap: 4 })}>
                        <SectionLabel text="Repository" />
                        <button
                            type="button"
                            className="text-sm text-left underline"
                            style={{ wordBreak: "break-all" }}
                            onClick={() =>
                                setStatus(`Your browser opens ${r.repo}.`)
                            }
                        >
                            {r.repo}
                        </button>
                    </div>
                ) : null}
                {statusBanner}
                <div
                    className={`border-t ${t.hairline}`}
                    style={{
                        ...row({ justifyContent: "flex-end" }),
                        paddingTop: 12,
                    }}
                >
                    <Button
                        title={got ? "Installed" : "Install Package"}
                        disabled={got || !!r.missingApis}
                        onClick={install}
                    />
                </div>
            </div>
        );
    };

    /* ---- what an install did ---- */
    const resultBody = result ? (
        <div style={col({ gap: 12 })}>
            <span className="text-sm" style={row({ gap: 8 })}>
                <Icon icon="circle-check" />
                {result.message}
            </span>
            {result.details ? (
                <div style={{ ...col({ gap: 4 }), paddingLeft: 24 }}>
                    {result.details.map((d) => (
                        <Caption key={d} block>
                            {d}
                        </Caption>
                    ))}
                </div>
            ) : null}
            <div>
                <Changed n="46">
                    <Button3
                        size="sm"
                        title="Install another"
                        onClick={() =>
                            setStatus(
                                `Your Mac's ${result.kind} picker opens again. Cancel it and you stay here.`
                            )
                        }
                    />
                </Changed>
            </div>
            {statusBanner}
        </div>
    ) : null;

    /* ---- which view ---- */
    const current = pkgs.find((p) => p.id === view.id) || null;
    const currentWidget =
        current && view.key
            ? current.widgets.find((w) => w.key === view.key) || null
            : null;
    const back = (label, onClick, mark = false) => {
        const b = <Button3 size="sm" title={`← ${label}`} onClick={onClick} />;
        return <div>{mark ? <Changed n="44">{b}</Changed> : b}</div>;
    };
    let body = listBody;
    if (view.mode === "widget" && currentWidget) {
        body = (
            <div style={col({ gap: 12 })}>
                {back("Widgets", toList)}
                {widgetBody(current, currentWidget)}
            </div>
        );
    } else if (view.mode === "package" && current) {
        body = (
            <div style={col({ gap: 12 })}>
                {back("Widgets", toList)}
                {packageBody(current)}
            </div>
        );
    } else if (view.mode === "registry") {
        body = (
            <div style={col({ gap: 12 })}>
                {back("Widgets", toList, true)}
                {registryBody()}
            </div>
        );
    } else if (view.mode === "registryPkg") {
        const r = REGISTRY.find((x) => x.id === view.id);
        body = (
            <div style={col({ gap: 12 })}>
                {back("Browse registry", () => go2({ mode: "registry" }), true)}
                {registryPkgBody(r)}
            </div>
        );
    } else if (view.mode === "result" && result) {
        body = (
            <div style={col({ gap: 12 })}>
                {back("Widgets", toList)}
                {resultBody}
            </div>
        );
    }

    /* ---- windows ---- */
    let windowEl = null;
    if (dialog && dialog.kind === "progress") {
        const done = dialog.rows.filter(([, x]) => x !== "Failed").length;
        windowEl = (
            <Dialog
                title={dialog.folder ? "Loaded" : "Installation Complete"}
                sub={`${dialog.folder ? "Loaded" : "Installed"} ${done} of ${dialog.rows.length}`}
                onClose={() => setDialog(null)}
                footer={<Button title="Done" onClick={() => setDialog(null)} />}
            >
                {dialog.rows.map(([id, word]) => (
                    <div
                        key={id}
                        className={`rounded-lg border ${t.hairline}`}
                        style={{
                            ...row({ justifyContent: "space-between" }),
                            padding: 8,
                        }}
                    >
                        <span className="text-sm font-mono">{id}</span>
                        <StatusBadge dot={false} size="xs" state="success">
                            {word}
                        </StatusBadge>
                    </div>
                ))}
            </Dialog>
        );
    } else if (dialog && dialog.kind === "updateAll") {
        const list = pkgs.filter((p) => p.update || dialog.done);
        const shown = dialog.done ? dialog.ran : list;
        const picked = dialog.picked;
        const set = (patch) => setDialog({ ...dialog, ...patch });
        const run = () => {
            const ran = pkgs.filter((p) => picked.includes(p.id));
            setPkgs(
                pkgs.map((x) =>
                    picked.includes(x.id)
                        ? { ...x, version: x.update, update: null }
                        : x
                )
            );
            set({
                done: true,
                ran: ran.map((p) => ({ ...p, from: p.version })),
            });
        };
        windowEl = (
            <Dialog
                title="Update widget packages"
                sub={`${plural(shown.length, "package")} ${
                    shown.length === 1 ? "has" : "have"
                } updates available. Deselect anything you want to skip. Updates run sequentially — you can keep using other parts of the app.`}
                onClose={() => setDialog(null)}
                footer={
                    <>
                        {dialog.done ? (
                            <Caption>{`Run complete: ${picked.length} succeeded, 0 failed.`}</Caption>
                        ) : null}
                        <Button2
                            title={dialog.done ? "Close" : "Cancel"}
                            onClick={() => setDialog(null)}
                        />
                        {dialog.done ? null : (
                            <Button
                                title={`Update ${plural(picked.length, "package")}`}
                                disabled={!picked.length}
                                onClick={run}
                            />
                        )}
                    </>
                }
            >
                <div style={row({ justifyContent: "space-between" })}>
                    <Caption>{`Selected ${picked.length} of ${shown.length}`}</Caption>
                    <span style={row({ gap: 8 })}>
                        <Button3
                            size="sm"
                            title="Select all"
                            disabled={
                                dialog.done || picked.length === shown.length
                            }
                            onClick={() =>
                                set({ picked: shown.map((p) => p.id) })
                            }
                        />
                        <Button3
                            size="sm"
                            title="Deselect all"
                            disabled={dialog.done || !picked.length}
                            onClick={() => set({ picked: [] })}
                        />
                    </span>
                </div>
                {shown.map((p) => (
                    <div
                        key={p.id}
                        style={row({ gap: 12, alignItems: "flex-start" })}
                    >
                        <Checkbox
                            label=""
                            ariaLabel={p.id}
                            checked={picked.includes(p.id)}
                            disabled={dialog.done}
                            onChange={(on) =>
                                set({
                                    picked: on
                                        ? [...picked, p.id]
                                        : picked.filter((x) => x !== p.id),
                                })
                            }
                        />
                        <div style={col({ gap: 4, flex: 1, minWidth: 0 })}>
                            <div
                                style={row({ justifyContent: "space-between" })}
                            >
                                <span className="text-sm font-medium">
                                    {p.id}
                                </span>
                                <span className="text-xs font-mono">
                                    {dialog.done
                                        ? `${p.from} → ${p.update}`
                                        : `${p.version} → ${p.update}`}
                                </span>
                            </div>
                            <Caption block>
                                {`Includes: ${p.widgets.map((w) => w.title).join(", ")}`}
                            </Caption>
                            {dialog.done && picked.includes(p.id) ? (
                                <span>
                                    <StatusBadge
                                        dot={false}
                                        size="xs"
                                        state="success"
                                    >
                                        Updated
                                    </StatusBadge>
                                </span>
                            ) : null}
                        </div>
                    </div>
                ))}
            </Dialog>
        );
    } else if (dialog && dialog.kind === "publish") {
        const p = pkgs.find((x) => x.id === dialog.id);
        const name = p.id.replace(/^@[^/]+\//, "");
        const bumped = (() => {
            const [a, b, c] = p.version.split(".").map(Number);
            if (dialog.bump === "major") return `${a + 1}.0.0`;
            if (dialog.bump === "minor") return `${a}.${b + 1}.0`;
            if (dialog.bump === "patch") return `${a}.${b}.${c + 1}`;
            return p.version;
        })();
        const set = (patch) => setDialog({ ...dialog, ...patch });
        const remix =
            dialog.remix === null
                ? dialog.visibility !== "private"
                : dialog.remix;
        const facts = [
            ["Local", p.id],
            ["Publishing as", `@${ME}/${name} v${bumped}`],
            ["Current", `v${p.version}`],
            ["Signing as", "a41f09c27e3b…"],
        ];
        windowEl = (
            <Dialog
                title={`Publish ${p.id}`}
                onClose={() => setDialog(null)}
                footer={
                    <>
                        <Button2
                            title={dialog.done ? "Close" : "Cancel"}
                            onClick={() => setDialog(null)}
                        />
                        {dialog.done ? null : (
                            <Button
                                title="Publish"
                                onClick={() => {
                                    setPublished({
                                        ...published,
                                        [p.id]: bumped,
                                    });
                                    setPkgs(
                                        pkgs.map((x) =>
                                            x.id === p.id
                                                ? { ...x, version: bumped }
                                                : x
                                        )
                                    );
                                    set({ done: true, version: bumped });
                                }}
                            />
                        )}
                    </>
                }
            >
                {dialog.done ? (
                    <div style={col({ gap: 8 })}>
                        <span className="text-sm" style={row({ gap: 8 })}>
                            <Icon icon="circle-check" />
                            {`Published v${dialog.version}`}
                        </span>
                        <div>
                            <Button3
                                size="sm"
                                title="Registry Package"
                                onClick={() =>
                                    set({
                                        note: `Your browser opens @${ME}/${name} on the Dash registry.`,
                                    })
                                }
                            />
                        </div>
                        {dialog.note ? (
                            <Caption block>{dialog.note}</Caption>
                        ) : null}
                    </div>
                ) : (
                    <>
                        <div
                            className="text-sm"
                            style={{
                                display: "grid",
                                gridTemplateColumns: "112px minmax(0,1fr)",
                                gap: 8,
                            }}
                        >
                            {facts.map(([k, v]) => (
                                <React.Fragment key={k}>
                                    <span className={t.muted}>{k}</span>
                                    <span className="text-xs font-mono">
                                        {v}
                                    </span>
                                </React.Fragment>
                            ))}
                        </div>
                        <div style={col({ gap: 8 })}>
                            <SectionLabel
                                text={`Widgets in this package (${p.widgets.length})`}
                            />
                            {p.widgets.map((w) => (
                                <div key={w.key} style={col({ gap: 4 })}>
                                    <span className="text-sm font-medium">
                                        {w.title}
                                    </span>
                                    {w.desc ? (
                                        <Caption block>{w.desc}</Caption>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                        <div style={col({ gap: 8 })}>
                            <SectionLabel text="Version bump" />
                            <SelectInput
                                ariaLabel="Version bump"
                                value={dialog.bump}
                                onChange={(v) => set({ bump: v })}
                                options={[
                                    {
                                        value: "none",
                                        label: "Keep current version",
                                    },
                                    {
                                        value: "patch",
                                        label: "Patch (bug fix)",
                                    },
                                    {
                                        value: "minor",
                                        label: "Minor (new feature)",
                                    },
                                    {
                                        value: "major",
                                        label: "Major (breaking change)",
                                    },
                                ]}
                            />
                        </div>
                        <div style={col({ gap: 8 })}>
                            <SectionLabel text="Visibility" />
                            <RadioGroup
                                name="publish-visibility"
                                value={dialog.visibility}
                                onChange={(v) => set({ visibility: v })}
                                options={[
                                    {
                                        value: "public",
                                        label: (
                                            <span style={col({ gap: 4 })}>
                                                <span className="text-sm font-medium">
                                                    Public
                                                </span>
                                                <Caption>
                                                    Anyone can find and install
                                                    this widget.
                                                </Caption>
                                            </span>
                                        ),
                                    },
                                    {
                                        value: "private",
                                        label: (
                                            <span style={col({ gap: 4 })}>
                                                <span className="text-sm font-medium">
                                                    Private
                                                </span>
                                                <Caption>
                                                    Only you and users you grant
                                                    access to can install.
                                                </Caption>
                                            </span>
                                        ),
                                    },
                                ]}
                            />
                        </div>
                        <div style={col({ gap: 4 })}>
                            <Checkbox
                                label="Allow remixes"
                                checked={remix}
                                onChange={(on) => set({ remix: !!on })}
                            />
                            <Caption block>
                                {`Others can publish their own version, credited to you.${
                                    dialog.visibility === "private"
                                        ? " Off by default for private packages, so the people you share it with can't republish it."
                                        : ""
                                }`}
                            </Caption>
                        </div>
                    </>
                )}
            </Dialog>
        );
    } else if (dialog && dialog.kind === "code") {
        const p = pkgs.find((x) => x.id === dialog.id);
        windowEl = (
            <Dialog
                title={`${packageLabel(p)} code · v${p.version}`}
                onClose={() => setDialog(null)}
                footer={
                    <>
                        <Button3
                            title={dialog.copied ? "Copied" : "Copy"}
                            onClick={() =>
                                setDialog({ ...dialog, copied: true })
                            }
                        />
                        <Button2
                            title="Close"
                            onClick={() => setDialog(null)}
                        />
                    </>
                }
            >
                <Caption block>{`widgets/${p.widgets[0].key}.js`}</Caption>
                <pre
                    className={`text-xs font-mono rounded-lg border ${t.hairline}`}
                    style={{ padding: 12, whiteSpace: "pre-wrap", margin: 0 }}
                >
                    {codeFor(p.widgets[0])}
                </pre>
            </Dialog>
        );
    }

    const modals = (
        <>
            {ask ? (
                <ConfirmationModal
                    isOpen
                    setIsOpen={() => setAsk(null)}
                    title={ask.title}
                    message={ask.message || null}
                    confirmLabel={ask.confirmLabel}
                    variant={ask.variant || "danger"}
                    onConfirm={ask.onConfirm}
                    onCancel={() => setAsk(null)}
                >
                    {ask.intro ? (
                        <div
                            className={`text-sm ${t.text}`}
                            style={col({ gap: 8 })}
                        >
                            <span>{ask.intro}</span>
                            {ask.items.length ? (
                                <ul
                                    style={{
                                        paddingLeft: 16,
                                        listStyle: "disc",
                                    }}
                                >
                                    {ask.items.map((x) => (
                                        <li key={x}>{x}</li>
                                    ))}
                                </ul>
                            ) : null}
                            {ask.note ? (
                                <span className={t.muted}>{ask.note}</span>
                            ) : null}
                        </div>
                    ) : null}
                </ConfirmationModal>
            ) : null}
            {windowEl}
        </>
    );

    return {
        body,
        footer: null,
        modals,
        guard: (fn) => fn(),
        reset: () => {
            toList();
            setResult(null);
        },
    };
}
