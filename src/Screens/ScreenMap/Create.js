import React, { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faCircleCheck,
    faCloudArrowDown,
    faCompress,
    faFileImport,
    faPalette,
    faPeopleGroup,
    faPuzzlePiece,
    faRobot,
    faSquarePlus,
    faTableCellsLarge,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { SelectableCard } from "../../Common/Composites/SelectableCard";
import { ChatComposer, ChatMessage } from "../../Common/Composites/Chat";
import { ConfirmationModal } from "../../Common/Composites/ConfirmationModal";
import { Card } from "../../Common/Card";
import { Button, Button2, Button3 } from "../../Common/Button";
import { SearchInput } from "../../Common/Input/SearchInput";
import { InputText } from "../../Common/Input/InputText";
import { Caption } from "../../Common/Text/Caption";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { ALL_BOTS, NewBotForm, Overlay, REGISTRY } from "./Bots";
import { Changed, LEADS, col, row } from "./Frame";
import { CheckMaking } from "./AppChecks";
import { FROM_FILE, FROM_FOLDER } from "./AppWidgets";
import {
    NewThemeBlank,
    SkillWriteOne,
    WidgetBuilderBlank,
    toSkillName,
} from "./CreateBlanks";

library.add(
    faCircleCheck,
    faCloudArrowDown,
    faCompress,
    faFileImport,
    faPalette,
    faPeopleGroup,
    faPuzzlePiece,
    faRobot,
    faSquarePlus,
    faTableCellsLarge
);

/**
 * Create: its own focused window (John, 2026-12-14), the one place to make
 * anything. A title ("Create", then "Making a bot"…) and ✕; no lead tabs,
 * Pause all, lead picker or Recents. The middle is kinds → ways → each
 * way's screen, built from the lead workspace's parts (LeadStart, MakeWays,
 * wayScreens); Outputs (WorkspaceSide) is on the right while Ask AI makes
 * something. The Dash Lead makes things, so it isn't named. The lead
 * workspace itself is unchanged.
 *
 * Every way opens inside the window, at full size: a blank bot is the
 * whole New bot form (NewBotForm); the widget file install is the install
 * window's steps; a blank widget, theme or skill is today's Widget
 * Builder, New theme window or Write one form, whole (CreateBlanks).
 *
 * Marks: 64 the rail's + and the five kinds, 65 New dashboard, 66 a step's
 * + Make a new bot, 67 Settings' New bot, 68 Add bots' + Make a new bot,
 * 69 widget, theme and skill's ways, 76 an empty cell's Build with AI.
 *
 * `s.create`: { making: null | a kind, from: "rail" | "step" | "team" |
 * "settings" | "newdash" | "cell", step, way, where, next, prefill, made,
 * cell: { row, col } }.
 */

// Step 1: what to make (John, 2026-12-14): equal cards, nothing else. A
// check is the sixth (84, DASH-350).
// Lines from workspaceStart.MAKE_KINDS; today's sixth, "A change", is left
// out pending John.
const KINDS = [
    {
        kind: "dashboard",
        title: "Dashboard",
        hint: "Widgets and bots together on one screen",
        icon: "table-cells-large",
    },
    {
        kind: "bot",
        title: "Bot",
        hint: "Works on its own: on a schedule, an event or a click",
        icon: "robot",
    },
    {
        kind: "widget",
        title: "Widget",
        hint: "One tile that shows or does one thing",
        icon: "puzzle-piece",
    },
    {
        kind: "theme",
        title: "Theme",
        hint: "Colors for the app or one dashboard",
        icon: "palette",
    },
    {
        kind: "skill",
        title: "Skill",
        hint: "Know-how your bots load only when they need it",
        icon: "wand-magic-sparkles",
    },
    // 84 (DASH-350): a check, kept in Settings › Workflow checks.
    {
        kind: "check",
        title: "Check",
        hint: "Makes sure a step's work is right before the job goes on",
        icon: "circle-check",
    },
];

// Each kind's Ask AI start (workspaceStart.MAKING). A check's start is
// its own describe step (AppChecks.CheckMaking), so it has no starters here.
const MAKING = {
    check: {
        what: "a check",
        title: "What should the check make sure of?",
        text: "",
        starters: [],
    },
    dashboard: {
        what: "a dashboard",
        title: "What should the dashboard show?",
        text: "Describe it in your own words. The Dash team plans it with you — its widgets, bots and layout — and nothing is made until you say yes.",
        starters: [
            "My smart home",
            "My day: calendar, email and weather",
            "My AWS costs",
            "Sales at a glance",
        ],
    },
    bot: {
        what: "a bot",
        title: "What should the bot do?",
        text: "Describe it in your own words — what it watches, when it runs, what it tells you. The Dash team plans it with you; it's saved paused until you turn it on.",
        starters: [
            "Sum up my email each morning",
            "Tell me when a stock moves 5%",
            "Check my AWS bill every day",
            "Remind me of tomorrow's meetings",
        ],
    },
    widget: {
        what: "a widget",
        title: "What should the widget do?",
        text: "Describe it in your own words. The Dash team plans it with you and builds it; it lands on the Widgets page, ready to add to any dashboard.",
        starters: [
            "Show my calendar for today",
            "Track a stock price",
            "A to-do list",
            "Show my AWS bill",
        ],
    },
    theme: {
        what: "a theme",
        title: "What should the theme look like?",
        text: "Describe it in your own words — colors, a mood, a brand. The Dash team plans it with you and shows how it looks, dark and light; nothing is saved until you say yes.",
        starters: [
            "Warm autumn colors, dark",
            "Calm ocean blues",
            "High contrast black and yellow",
            "Soft pastels",
        ],
    },
    skill: {
        what: "a skill",
        title: "What should the skill teach your bots?",
        text: "Describe the work in your own words — or name bots whose instructions repeat the same steps. The Dash team plans the skill with you: its instructions, which bots get it, and what leaves their instructions. Nothing is saved until you say yes.",
        starters: [
            "How to open a pull request",
            "How my bots should hand work to me",
            "How to work a Jira ticket",
        ],
    },
};

// Step 2: a kind's ways, today's layout (workspaceStart.WAYS for a bot and
// a dashboard). Widget, theme and skill get the same layout (mark 69); a
// way Dash has no screen for is drawn disabled, never invented.
const NONE = "Not in Dash today";
const WAYS = {
    dashboard: {
        ai: "Describe it in your own words. The Dash team plans it with you — widgets, bots, what to connect — and nothing is made until you say yes.",
        registry: [
            "A dashboard from the registry",
            "Install a ready-made one and its bots, then adjust it",
        ],
        copy: [
            "Copy one of your dashboards",
            "Start from what you have and change it",
        ],
        blank: ["A blank dashboard", "Start empty and add widgets yourself"],
        file: ["A dashboard file", "Import one someone shared with you"],
    },
    bot: {
        ai: "Describe it in your own words. The Dash team asks what it needs, plans it with you, and sets it up — nothing is made until you say yes.",
        registry: [
            "A bot from the registry",
            "Install a ready-made bot or team, then adjust it",
        ],
        copy: [
            "Copy one of your bots",
            "Start from one you have. The copy is its own bot — changing one never changes the other",
        ],
        blank: ["A blank bot", "Fill in the bot form yourself"],
        file: ["A bot file", "Import a bot or team someone shared with you"],
    },
    widget: {
        ai: "Describe it in your own words. The Dash team plans it with you and builds it; you see it running before it's installed.",
        registry: [
            "A widget from the registry",
            "Install a widget package, then add it to any dashboard",
        ],
        copy: ["Copy one of your widgets", NONE],
        blank: ["A blank widget", "Build it by hand in the Widget Builder"],
        file: [
            "A widget file",
            "Install a package from a .zip file or a folder",
        ],
    },
    theme: {
        ai: "Describe it in your own words — colors, a mood, a brand. You see it dark and light before anything is saved.",
        registry: ["A theme from the registry", "Install a shared theme"],
        copy: ["Copy one of your themes", "Duplicate one and change it"],
        blank: ["A blank theme", "A preset, one color, or a website's colors"],
        file: ["A theme file", NONE],
    },
    skill: {
        ai: "Describe the work in your own words. The Dash team writes the skill with you and says which bots get it.",
        registry: ["A skill from the registry", NONE],
        copy: ["Copy one of your skills", NONE],
        blank: [
            "A blank skill",
            "Write when to use it and the know-how yourself",
        ],
        file: ["A skill folder", "Import a skill folder from your Mac"],
    },
};
const WAY_ICONS = {
    registry: "cloud-arrow-down",
    copy: "copy",
    blank: "square-plus",
    file: "file-import",
};

/** A kind's ways: { title, ai, from: [{ way, title, sub, icon, none }] }. */
const waysFor = (kind) => ({
    title: `How do you want to make the ${kind}?`,
    ai: WAYS[kind].ai,
    from: ["registry", "copy", "blank", "file"].map((way) => {
        const [title, sub] = WAYS[kind][way];
        return { way, title, sub, icon: WAY_ICONS[way], none: sub === NONE };
    }),
});

const DASH_LEAD = {
    key: "dash",
    name: "Dash Lead",
    initials: "DL",
    line: "Dash team · 4 bots",
};

/** A bot's target (wayScreens' GoesOn): a page's New may say where. */
function targetFor(s, c) {
    if (c.from === "step" || c.from === "team") return { name: s.dash };
    if (c.where) return c.where;
    return null;
}

/** What is being made, and where (workspaceStart.makingStart). The title
 * says the first part, so only the where shows, beside the title. */
function makingText(s, c) {
    const m = MAKING[c.making];
    if (c.making !== "bot") return m.what;
    const t = targetFor(s, c);
    if (t && t.none) return "a bot — on no dashboard";
    if (t) return `a bot — for the ${t.name} dashboard`;
    if (c.from === "settings") return "a bot — from the Bots page";
    return m.what;
}

// What each way lists, in the modal (mock data). Dashboard's registry
// list is the model: the list, Use this / Install on each, Ask AI instead.
const REG = {
    dashboard: [
        ["Smart home", "Lights, heating and cameras", "@registry/smart-home"],
        ["My day", "Calendar, email and weather", "@registry/my-day"],
        ["AWS costs", "Spend by service, with alerts", "@registry/aws-costs"],
    ],
    bot: REGISTRY.map((r) => [r.name, r.desc, r.where]),
    widget: [
        ["Weather", "Today and the week ahead", "@registry/weather · v1.4"],
        [
            "Stock ticker",
            "Prices for the symbols you pick",
            "@registry/stocks · v2.1",
        ],
        ["Calendar", "Today's meetings", "@registry/calendar · v0.8"],
    ],
    theme: [
        ["Autumn", "Warm oranges, dark", "@registry/autumn"],
        ["Ocean", "Calm blues", "@registry/ocean"],
        ["Mono", "High contrast black and yellow", "@registry/mono"],
    ],
};
/**
 * A registry item's details, before you install it (John, 2026-12-14):
 * a bot package carries no model (John, 2026-12-14): it runs on your
 * default for new bots, and the package brings only its effort (the
 * bot's answer style: Brief, Normal or Thorough). Engine change: DASH-348.
 * today's registry pages' sections (RegistryDashboardDetail,
 * RegistryPackageDetail, DiscoverThemesDetail, Add bots' BotChoice).
 */
const REG_DETAIL = {
    "Smart home": {
        by: "dash",
        version: "1.3.0",
        tags: ["home", "iot"],
        sections: [
            ["Includes theme", ["Night mode"]],
            [
                "Required widgets",
                [
                    ["Lights", "Will install"],
                    ["Thermostat", "Will install"],
                    ["Camera feed", "Installed"],
                ],
            ],
            ["Required providers", ["Home Assistant"]],
            ["Event wiring", ["Motion on Camera feed → Lights turn on"]],
            ["Bots (1)", ["Night watch — tells you when a door is left open"]],
        ],
    },
    "My day": {
        by: "dash",
        version: "2.0.1",
        tags: ["productivity"],
        sections: [
            ["Includes theme", ["Morning"]],
            [
                "Required widgets",
                [
                    ["Calendar", "Will install"],
                    ["Inbox", "Will install"],
                    ["Weather", "Installed"],
                ],
            ],
            ["Required providers", ["Google Calendar", "Gmail"]],
            ["Bots (1)", ["Day planner — a short plan for your day at 07:30"]],
        ],
    },
    "AWS costs": {
        by: "cloudtools",
        version: "0.9.2",
        tags: ["aws", "cost"],
        sections: [
            [
                "Required widgets",
                [
                    ["Spend by service", "Will install"],
                    ["Budget alerts", "Will install"],
                ],
            ],
            ["Required providers", ["AWS"]],
            ["Required tools", ["aws-cost-explorer (read only)"]],
            ["Bots (1)", ["Cost watcher — flags spend over your budget"]],
        ],
    },
    "Inbox digest": {
        by: "dash",
        version: "1.2",
        tags: ["email"],
        sections: [
            ["Skills", ["Summarize email"]],
            ["Tools and permissions", ["Gmail: read only"]],
            [
                "Model",
                [
                    [
                        "Claude Sonnet, via Claude Code",
                        "Your default for new bots",
                    ],
                ],
            ],
            ["Effort", [["Thorough", "From the package"]]],
        ],
    },
    "PR describer": {
        by: "devtools",
        version: "0.9",
        tags: ["github", "code"],
        sections: [
            ["Skills", ["Read a diff"]],
            [
                "Tools and permissions",
                ["GitHub: read pull requests, edit descriptions"],
            ],
            [
                "Model",
                [
                    [
                        "Claude Sonnet, via Claude Code",
                        "Your default for new bots",
                    ],
                ],
            ],
            ["Effort", [["Normal", "From the package"]]],
        ],
    },
    "Changelog writer": {
        by: "devtools",
        version: "2.0",
        tags: ["github", "release"],
        sections: [
            ["Skills", ["Release notes"]],
            ["Tools and permissions", ["GitHub: read only"]],
            [
                "Model",
                [
                    [
                        "Claude Sonnet, via Claude Code",
                        "Your default for new bots",
                    ],
                ],
            ],
            ["Effort", [["Brief", "From the package"]]],
        ],
    },
    Weather: {
        by: "dash",
        version: "1.4",
        tags: ["weather"],
        sections: [
            ["Widgets in this package", ["Weather today", "Week ahead"]],
            ["Required providers", ["OpenWeather"]],
        ],
    },
    "Stock ticker": {
        by: "markets",
        version: "2.1",
        tags: ["finance"],
        sections: [
            ["Widgets in this package", ["Ticker", "Watchlist"]],
            ["Required providers", ["Alpha Vantage"]],
        ],
    },
    Calendar: {
        by: "dash",
        version: "0.8",
        tags: ["calendar"],
        sections: [
            ["Widgets in this package", ["Today's meetings"]],
            ["Required providers", ["Google Calendar"]],
        ],
    },
    Autumn: {
        by: "dash",
        version: "1.0",
        tags: ["dark"],
        swatches: [
            ["Main", "#ea580c"],
            ["Second", "#f59e0b"],
            ["Highlight", "#78350f"],
            ["Greys", "#78716c"],
        ],
        sections: [["Modes", ["Dark"]]],
    },
    Ocean: {
        by: "dash",
        version: "1.1",
        tags: ["light", "dark"],
        swatches: [
            ["Main", "#2563eb"],
            ["Second", "#14b8a6"],
            ["Highlight", "#475569"],
            ["Greys", "#64748b"],
        ],
        sections: [["Modes", ["Light and dark"]]],
    },
    Mono: {
        by: "contrast",
        version: "0.4",
        tags: ["high contrast"],
        swatches: [
            ["Main", "#111111"],
            ["Second", "#facc15"],
            ["Highlight", "#ffffff"],
            ["Greys", "#737373"],
        ],
        sections: [["Modes", ["Dark"]]],
    },
};

/**
 * What a registry item or a chosen file brings, section by section (today's
 * registry pages). A theme's Colors are swatches, not words.
 */
function Sections({ sections, swatches = null }) {
    const t = useDashTokens();
    return (
        <>
            {swatches ? (
                <div style={col({ gap: 6 })}>
                    <span className={`text-xs font-semibold ${t.muted}`}>
                        Colors
                    </span>
                    <Card variant="outline" padding="p-3">
                        <div style={row({ gap: 16, flexWrap: "wrap" })}>
                            {swatches.map(([name, hex]) => (
                                <div
                                    key={name}
                                    style={col({
                                        gap: 6,
                                        alignItems: "center",
                                    })}
                                >
                                    <span
                                        style={{
                                            width: 56,
                                            height: 40,
                                            borderRadius: 8,
                                            background: hex,
                                            border: "1px solid var(--hairline)",
                                        }}
                                    />
                                    <span className={`text-xs ${t.muted}`}>
                                        {name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            ) : null}
            {sections.map(([label, lines]) => (
                <div key={label} style={col({ gap: 6 })}>
                    <span className={`text-xs font-semibold ${t.muted}`}>
                        {label}
                    </span>
                    <Card variant="outline" padding="p-2">
                        {lines.map((l) =>
                            Array.isArray(l) ? (
                                <ListRow
                                    key={l[0]}
                                    title={l[0]}
                                    meta={l[2]}
                                    control={
                                        <span className={`text-xs ${t.muted}`}>
                                            {l[1]}
                                        </span>
                                    }
                                />
                            ) : (
                                <ListRow key={l} title={l} />
                            )
                        )}
                    </Card>
                </div>
            ))}
        </>
    );
}

/** One registry item: who made it, what it is, what installing brings. */
function RegistryDetail({ desc, pkg, d }) {
    const t = useDashTokens();
    return (
        <div style={col({ gap: 16 })}>
            <span className={`text-sm ${t.muted}`}>
                {`by ${d.by} · v${d.version} · ${pkg.split(" · ")[0]}`}
            </span>
            <span className={`text-sm ${t.text}`}>{desc}</span>
            <div style={row({ gap: 6, flexWrap: "wrap" })}>
                {d.tags.map((x) => (
                    <StatusBadge key={x} dot={false} size="xs">
                        {x}
                    </StatusBadge>
                ))}
            </div>
            <Sections sections={d.sections} swatches={d.swatches} />
            <div>
                <Button3
                    size="sm"
                    ariaLabel="View in registry"
                    tooltip="Opens its page in the registry, in your browser"
                >
                    <FontAwesomeIcon
                        icon="arrow-up-right-from-square"
                        className="h-3 w-3"
                    />
                    View in registry
                </Button3>
            </div>
        </div>
    );
}

const MINE = {
    dashboard: [
        {
            label: "",
            items: [
                ...["Code Factory", "Probe", "Algolia merchandising"].map(
                    (n) => {
                        // Its lead and every bot on it, as its detail lists.
                        const k = ALL_BOTS.filter((b) =>
                            b.teams.some((tm) => tm.team === n)
                        ).length;
                        return [n, `${k} bot${k === 1 ? "" : "s"}`];
                    }
                ),
            ],
        },
    ],
    theme: [
        {
            label: "",
            items: [
                ["Indigo", "The app's theme"],
                ["Halloween", "Made 2 days ago"],
                ["Code Factory blue", "On Code Factory"],
            ],
        },
    ],
};
/**
 * What one of yours holds, before you copy it (John, 2026-12-14: "there
 * has to be a detail section showing the user what it is they are going
 * to get"). Same sections as a registry item's; a theme's colors are
 * swatches. A bot's come from its own settings (ALL_BOTS).
 */
const MINE_DETAIL = {
    "Code Factory": {
        line: "Fixes DASH bugs from Jira and opens the PRs",
        sections: [
            ["Theme", ["Code Factory blue"]],
            [
                "Widgets (5)",
                [
                    "Job run",
                    "Start a job",
                    "Talk to a bot",
                    "Team",
                    "Bot results",
                ],
            ],
            ["Workflows", ["Fix DASH bugs — 6 steps, weekdays at 09:00"]],
            ["Providers it uses", ["GitHub", "Jira"]],
        ],
    },
    Probe: {
        line: "Tries things out in ~/Code/dash",
        sections: [
            ["Theme", ["Indigo"]],
            ["Widgets (3)", ["Job run", "Start a job", "Bot results"]],
            ["Providers it uses", ["Filesystem"]],
        ],
    },
    "Algolia merchandising": {
        line: "Weekly checks on the product index",
        sections: [
            ["Theme", ["Indigo"]],
            [
                "Widgets (4)",
                ["Algolia rules list", "Job run", "Bot results", "Team"],
            ],
            ["Workflows", ["Weekly merch — 3 steps, Mondays at 08:00"]],
            ["Providers it uses", ["Algolia"]],
        ],
    },
    Indigo: {
        line: "The app's theme",
        swatches: [
            ["Main", "#6366f1"],
            ["Second", "#8b5cf6"],
            ["Highlight", "#06b6d4"],
            ["Greys", "#64748b"],
        ],
        sections: [
            ["Strength", ["Balanced"]],
            ["Used by", ["The app", "Probe", "Algolia merchandising"]],
        ],
    },
    Halloween: {
        line: "Made 2 days ago",
        swatches: [
            ["Main", "#f97316"],
            ["Second", "#a855f7"],
            ["Highlight", "#84cc16"],
            ["Greys", "#78716c"],
        ],
        sections: [
            ["Strength", ["Bold"]],
            ["Used by", ["Nothing yet"]],
        ],
    },
    "Code Factory blue": {
        line: "On Code Factory",
        swatches: [
            ["Main", "#3b82f6"],
            ["Second", "#0ea5e9"],
            ["Highlight", "#f59e0b"],
            ["Greys", "#64748b"],
        ],
        sections: [
            ["Strength", ["Subtle"]],
            ["Used by", ["Code Factory"]],
        ],
    },
};
/** A bot's detail, from its own settings. The copy is on no dashboard. */
const botDetail = (b) => ({
    line: b.line,
    sections: [
        ["Skills", [b.skills]],
        ["Tools and permissions", [b.tools]],
        ["Model", [[b.model, "Copied from this bot"]]],
        ["Spending cap", [b.cap]],
        [
            "Works on now",
            b.teams.length
                ? b.teams.map((x) => [x.team, x.place])
                : ["No dashboard"],
        ],
    ],
});
/** A theme's swatches, small, at the start of its row. */
function RowSwatches({ swatches }) {
    return (
        <span style={row({ gap: 3 })} aria-hidden="true">
            {swatches.map(([n, hex]) => (
                <span
                    key={n}
                    style={{
                        width: 14,
                        height: 14,
                        borderRadius: 3,
                        background: hex,
                        border: "1px solid var(--hairline)",
                    }}
                />
            ))}
        </span>
    );
}
const FILES = {
    dashboard: [
        "A dashboard file someone shared with you.",
        "my-day.dash.json",
    ],
    bot: [
        "A bot or team file someone shared with you.",
        "inbox-digest.dash-bot.json",
    ],
    widget: [
        "A widget package: a .zip file or a folder.",
        "weather-widget.zip",
    ],
    skill: [
        "A skill folder: its SKILL.md and anything it uses.",
        "pr-descriptions/",
    ],
};
// What a chosen file brings, shown before Import (John, 2026-12-14: see
// what you're getting, as with the registry).
const FILE_CONTENTS = {
    dashboard: [
        ["Includes theme", ["Morning"]],
        [
            "Required widgets",
            [
                ["Calendar", "Will install"],
                ["Inbox", "Will install"],
                ["Weather", "Installed"],
            ],
        ],
        ["Required providers", ["Google Calendar", "Gmail"]],
        ["Bots (1)", ["Day planner — a short plan for your day at 07:30"]],
    ],
    bot: [
        ["Bots (1)", ["Inbox digest — summarizes your unread mail"]],
        ["Skills", ["Summarize email"]],
        ["Tools and permissions", ["Gmail: read only"]],
        [
            "Model",
            [["Claude Sonnet, via Claude Code", "Your default for new bots"]],
        ],
        ["Effort", [["Thorough", "From the file"]]],
    ],
    skill: [
        ["When to use it", ["Opening a pull request"]],
        ["Files", ["SKILL.md", "template.md"]],
    ],
};

// A blank thing is that kind's whole form or builder, never a cut-down
// copy: the New bot form (NewBotForm), the Widget Builder and New theme
// windows and the Skills page's Write one (CreateBlanks).
const BLANK = {
    dashboard: { title: "A blank dashboard" },
    bot: { title: "A blank bot" },
    widget: {
        title: "A blank widget",
    },
    theme: {
        title: "A blank theme",
    },
    skill: {
        title: "A blank skill",
    },
};
const DONE_TEXT = {
    dashboard: "Its lead is ready. Done opens it.",
    bot: "Added 1 paused bot. Turn it on when you're ready.",
    widget: "It's on the Widgets page, ready to add to any dashboard.",
    theme: "It's with your themes; pick it in Settings or a dashboard's General.",
    skill: "It's in Settings › Skills; give it to a team from there.",
};

/** An Or start from / way card (MakeWays.WayCard). */
function WayCard({ way, onPick, disabled = false }) {
    return (
        <SelectableCard
            align="start"
            className="h-full"
            icon={<FontAwesomeIcon icon={way.icon} className="h-4 w-4" />}
            label={way.title}
            description={way.sub}
            disabled={disabled}
            onSelect={onPick}
        />
    );
}

/** "Goes on: Code Factory · Change" (MakeWays.GoesOn). */
function GoesOn({ target, onChange }) {
    const t = useDashTokens();
    if (!target) return null;
    return (
        <span className={`text-sm ${t.muted}`} style={row({ gap: 8 })}>
            Goes on:
            <span className={`font-semibold ${t.text}`}>
                {target.none ? "No dashboard" : target.name}
            </span>
            <Button3 size="sm" title="Change" onClick={onChange} />
        </span>
    );
}

/**
 * Every Create screen's content: one centred column, 720px at most, with
 * equal room either side (John, 2026-12-14). The New bot form is the one
 * exception: it stays full width.
 */
const COLUMN = { width: "100%", maxWidth: 720, margin: "0 auto" };

/**
 * Every Create screen's scrolling body: the same padding, content from the
 * top, and a scrollbar gutter on both edges so a long list never moves the
 * column off the footer's centre (John, 2026-12-14).
 */
/** A row under the body (the Reply box): the body's side room and gutter. */
const EDGE = {
    flexShrink: 0,
    padding: "0 24px",
    overflow: "hidden",
    scrollbarGutter: "stable both-edges",
};

const BODY = col({
    flex: 1,
    minHeight: 0,
    overflow: "auto",
    padding: 24,
    scrollbarGutter: "stable both-edges",
});

/** One way on its own (MakeWays.WayScreen): ← Back, title, Ask AI instead. */
function WayScreen({ title, onBack, onAskAi, goesOn, footer, children }) {
    const t = useDashTokens();
    return (
        <>
            <div style={BODY}>
                <div style={col({ gap: 16, ...COLUMN })}>
                    {onBack ? (
                        <div>
                            <Button3
                                size="sm"
                                title="← Back"
                                onClick={onBack}
                            />
                        </div>
                    ) : null}
                    <span className={`text-2xl font-semibold ${t.text}`}>
                        {title}
                    </span>
                    {goesOn}
                    {children}
                </div>
            </div>
            <div
                style={{
                    ...EDGE,
                    padding: "12px 24px",
                    borderTop: "1px solid var(--hairline)",
                }}
            >
                <div style={row({ gap: 12, ...COLUMN })}>
                    {onAskAi ? (
                        <>
                            <span className={`text-sm ${t.muted}`}>
                                Rather describe it?
                            </span>
                            <Button3
                                size="sm"
                                title="Ask AI instead"
                                onClick={onAskAi}
                            />
                        </>
                    ) : null}
                    <span style={{ flex: 1 }} />
                    {footer}
                </div>
            </div>
        </>
    );
}

/** The conversation's middle: the start, a making's ways, or one way. */
function Middle({ s, c, set, go, contact, draft, setDraft }) {
    const t = useDashTokens();
    const [leaving, setLeaving] = useState(false);
    const making = c.making ? MAKING[c.making] : null;
    const target = targetFor(s, c);
    const goesOn =
        c.making === "bot" ? (
            <GoesOn
                target={target}
                onChange={() =>
                    set({ way: "where", back: c.way, pending: null })
                }
            />
        ) : null;
    const back = () => {
        set(c.way ? { way: null, detail: null } : { making: null, way: null });
    };
    const askAi = () => set({ way: "ai" });
    const [file, setFile] = useState(null);
    const [dashName, setDashName] = useState("");
    const [skill, setSkill] = useState({ name: "", when: "", body: "" });
    // Every way opens here, in the modal (John, 2026-12-14): nothing leaves
    // it until the thing is made and Done closes it.
    // Pick first, where second (John, 2026-12-14): a bot whose dashboard
    // isn't known asks where after the pick, before the final step.
    const thenWhere = (label, patch) =>
        c.making === "bot" && !target
            ? set({ way: "where", back: c.way, pending: { label, patch } })
            : set(patch);
    const made = (what, installed = false, label = null) =>
        label
            ? thenWhere(label, { way: "done", made: what, installed })
            : set({ way: "done", made: what, installed });
    const pickWay = (w) => {
        if (w === "ai") return set({ way: "ai" });
        // A bot: where it goes first, unless the door said.
        return set({ way: w });
    };
    const finish = () => {
        if (c.making === "dashboard")
            return go({ create: null, dash: "Inbox summary", screen: "dash" });
        if (
            c.making === "bot" &&
            c.from === "step" &&
            s.dash === "Inbox summary"
        )
            return go({ create: null, summaryBot: true, sel: c.step });
        return go({ create: null });
    };
    const kindName = c.making;
    // 85 (DASH-350): a check is described, read, then saved; no ways.
    if (c.making === "check")
        return (
            <CheckMaking
                s={s}
                c={c}
                set={set}
                draft={draft}
                setDraft={setDraft}
                ui={{ BODY, EDGE, COLUMN }}
                onBack={back}
                finish={() =>
                    c.from === "step"
                        ? go({
                              create: null,
                              checkLanded: c.made,
                              sel: c.step,
                          })
                        : go({ create: null })
                }
            />
        );
    const listOf = (rows) => (
        <Card variant="outline" padding="p-2">
            {rows}
        </Card>
    );

    // One way, on its own screen, in the modal.
    if (making && c.way && c.way !== "ai") {
        if (c.way === "where") {
            const rows = [
                ...["Code Factory", "Probe", "Algolia merchandising"].map(
                    (n) => {
                        // Its lead and every bot on it, as its detail lists.
                        const k = ALL_BOTS.filter((b) =>
                            b.teams.some((tm) => tm.team === n)
                        ).length;
                        return [n, `${k} bot${k === 1 ? "" : "s"}`];
                    }
                ),
                ["Inbox summary", "No bots yet"],
            ];
            const choose = (p) =>
                set(
                    c.pending
                        ? { ...c.pending.patch, where: p, pending: null }
                        : { where: p, way: c.back || null }
                );
            return (
                <WayScreen
                    title="Where should the bot go?"
                    onBack={() => set({ way: c.back || null, pending: null })}
                    onAskAi={askAi}
                >
                    <span className={`text-sm ${t.muted}`}>
                        On a dashboard it joins that dashboard&apos;s team and
                        can show its results there. On no dashboard it still
                        runs — you find it on the Bots page.
                    </span>
                    {listOf(
                        [
                            ...rows.map(([n, meta]) => [n, meta, { name: n }]),
                            [
                                "No dashboard",
                                "Runs on its own; find it on the Bots page",
                                { none: true },
                            ],
                        ].map(([n, meta, p]) => (
                            <ListRow
                                key={n}
                                title={n}
                                meta={meta}
                                control={
                                    <Button2
                                        size="sm"
                                        title="Choose"
                                        ariaLabel={`Choose ${n}`}
                                        onClick={() => choose(p)}
                                    />
                                }
                            />
                        ))
                    )}
                    <span className={`text-xs ${t.muted}`}>
                        A bot never makes a new dashboard. To make one with bots
                        on it, make a dashboard.
                    </span>
                </WayScreen>
            );
        }
        if (c.way === "done") {
            return (
                <WayScreen
                    title={`${c.made} is ${c.installed ? "installed" : "made"}`}
                    // It's made: only Done (John, 2026-12-14).
                    onBack={null}
                    onAskAi={null}
                    footer={<Button size="sm" title="Done" onClick={finish} />}
                >
                    <span className={`text-sm ${t.text}`}>
                        {DONE_TEXT[kindName]}
                    </span>
                </WayScreen>
            );
        }
        const way = waysFor(kindName).from.find((x) => x.way === c.way);
        if (c.way === "registry") {
            const act = (n) => made(n, true, "Install");
            const actTitle = "Install";
            const item =
                c.detail && REG[kindName].find((r) => r[0] === c.detail);
            if (item) {
                const [n, desc, pkg] = item;
                const d = REG_DETAIL[n];
                return (
                    <WayScreen
                        title={n}
                        onBack={() => set({ detail: null })}
                        onAskAi={askAi}
                        goesOn={goesOn}
                        footer={
                            <Button
                                size="sm"
                                title={actTitle}
                                ariaLabel={`Install ${n}`}
                                onClick={() => act(n)}
                            />
                        }
                    >
                        <RegistryDetail desc={desc} pkg={pkg} d={d} />
                    </WayScreen>
                );
            }
            return (
                <WayScreen
                    title={way.title}
                    onBack={back}
                    onAskAi={askAi}
                    goesOn={goesOn}
                >
                    <SearchInput
                        placeholder="Search the registry"
                        ariaLabel="Search the registry"
                    />
                    {listOf(
                        REG[kindName].map(([n, desc, pkg]) => (
                            <ListRow
                                key={n}
                                title={n}
                                meta={`${desc} · ${pkg}`}
                                icon={
                                    REG_DETAIL[n] && REG_DETAIL[n].swatches ? (
                                        <RowSwatches
                                            swatches={REG_DETAIL[n].swatches}
                                        />
                                    ) : undefined
                                }
                                // The row opens what it is (John, 2026-12-14).
                                onClick={() => set({ detail: n })}
                                control={
                                    <Button2
                                        size="sm"
                                        title={actTitle}
                                        ariaLabel={`Install ${n}`}
                                        onClick={() => act(n)}
                                    />
                                }
                            />
                        ))
                    )}
                </WayScreen>
            );
        }
        if (c.way === "copy") {
            const bot = kindName === "bot";
            const copyIt = (n) =>
                bot
                    ? thenWhere("Copy and open the form", {
                          way: "blank",
                          prefill: `${n} copy`,
                      })
                    : made(`${n} copy`);
            if (c.detail) {
                const b = bot && ALL_BOTS.find((x) => x.name === c.detail);
                const own = MINE_DETAIL[c.detail];
                // A dashboard's bots: its lead and every bot on it.
                const onIt = ALL_BOTS.filter((x) =>
                    x.teams.some((tm) => tm.team === c.detail)
                ).map((x) => [
                    x.name,
                    x.teams.find((tm) => tm.team === c.detail).place,
                ]);
                const d = b
                    ? botDetail(b)
                    : kindName === "dashboard"
                      ? {
                            ...own,
                            sections: [
                                ...own.sections.slice(0, 2),
                                [`Bots (${onIt.length})`, onIt],
                                ...own.sections.slice(2),
                            ],
                        }
                      : own;
                return (
                    <WayScreen
                        title={c.detail}
                        onBack={() => set({ detail: null })}
                        onAskAi={askAi}
                        goesOn={goesOn}
                        footer={
                            <Button
                                size="sm"
                                title="Copy"
                                ariaLabel={`Copy ${c.detail}`}
                                onClick={() => copyIt(c.detail)}
                            />
                        }
                    >
                        <div style={col({ gap: 16 })}>
                            <span className={`text-sm ${t.text}`}>
                                {d.line}
                            </span>
                            <span className={`text-sm ${t.muted}`}>
                                {bot
                                    ? "The copy gets all of this. It's its own bot, on no dashboard until you put it on one."
                                    : `The copy gets all of this. It's its own ${kindName}; changing one never changes the other.`}
                            </span>
                            <Sections
                                sections={d.sections}
                                swatches={d.swatches}
                            />
                        </div>
                    </WayScreen>
                );
            }
            const groups = bot
                ? [
                      ...new Set(
                          ALL_BOTS.filter((b) => !b.builtIn && !b.lead).map(
                              (b) =>
                                  b.teams.length
                                      ? b.teams[0].team
                                      : "On no dashboard"
                          )
                      ),
                  ].map((label) => ({
                      label,
                      items: ALL_BOTS.filter(
                          (b) =>
                              !b.builtIn &&
                              !b.lead &&
                              (b.teams.length
                                  ? b.teams[0].team === label
                                  : label === "On no dashboard")
                      ).map((b) => [b.name, b.line]),
                  }))
                : MINE[kindName];
            return (
                <WayScreen
                    title={way.title}
                    onBack={back}
                    onAskAi={askAi}
                    goesOn={goesOn}
                >
                    <span className={`text-sm ${t.muted}`}>
                        {bot
                            ? "Open one to see what's in it. The copy is its own bot — changing one never changes the other — and you can change anything before it's saved."
                            : `Open one to see what's in it. The copy is its own ${kindName}; changing one never changes the other.`}
                    </span>
                    <SearchInput
                        placeholder={`Search your ${kindName}s`}
                        ariaLabel={`Search your ${kindName}s`}
                    />
                    {listOf(
                        groups.map((g) => (
                            <div key={g.label || "all"} style={col({ gap: 4 })}>
                                {g.label ? (
                                    <span
                                        className={`px-2 pt-2 text-xs ${t.muted}`}
                                    >
                                        {g.label}
                                    </span>
                                ) : null}
                                {g.items.map(([n, meta]) => (
                                    <ListRow
                                        key={n}
                                        title={n}
                                        meta={meta}
                                        icon={
                                            MINE_DETAIL[n] &&
                                            MINE_DETAIL[n].swatches ? (
                                                <RowSwatches
                                                    swatches={
                                                        MINE_DETAIL[n].swatches
                                                    }
                                                />
                                            ) : undefined
                                        }
                                        // The row opens what it holds.
                                        onClick={() => set({ detail: n })}
                                        control={
                                            <Button2
                                                size="sm"
                                                title="Copy"
                                                ariaLabel={`Copy ${n}`}
                                                onClick={() => copyIt(n)}
                                            />
                                        }
                                    />
                                ))}
                            </div>
                        ))
                    )}
                    {bot ? (
                        <span className={`text-xs ${t.muted}`}>
                            Leads and the Dash team aren&apos;t listed — each
                            dashboard has its own lead.
                        </span>
                    ) : null}
                </WayScreen>
            );
        }
        if (c.way === "file" && kindName === "widget") {
            // Today's install window, its steps here: the Install menu's
            // two ways, then Installation Complete (or Loaded), Done.
            const fromFolder = file === "folder";
            const rows = file
                ? fromFolder
                    ? FROM_FOLDER.map((p) => [p.id, "Loaded"])
                    : [[FROM_FILE.id, "Installed"]]
                : [];
            return (
                <WayScreen
                    title={
                        !file
                            ? way.title
                            : fromFolder
                              ? "Loaded"
                              : "Installation Complete"
                    }
                    onBack={back}
                    onAskAi={askAi}
                    footer={
                        file ? (
                            <Button size="sm" title="Done" onClick={finish} />
                        ) : null
                    }
                >
                    {!file ? (
                        <>
                            <span className={`text-sm ${t.muted}`}>
                                A widget package: a .zip file or a folder.
                            </span>
                            <div style={row({ gap: 8 })}>
                                <Button2
                                    size="sm"
                                    title="From a .zip file…"
                                    onClick={() => setFile("zip")}
                                />
                                <Button2
                                    size="sm"
                                    title="From a folder…"
                                    onClick={() => setFile("folder")}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <Caption block>
                                {`${fromFolder ? "Loaded" : "Installed"} ${rows.length} of ${rows.length}`}
                            </Caption>
                            {rows.map(([id, word]) => (
                                <div
                                    key={id}
                                    className={`rounded-lg border ${t.hairline}`}
                                    style={{
                                        ...row({
                                            justifyContent: "space-between",
                                        }),
                                        padding: 8,
                                    }}
                                >
                                    <span className="text-sm font-mono">
                                        {id}
                                    </span>
                                    <StatusBadge
                                        dot={false}
                                        size="xs"
                                        state="success"
                                    >
                                        {word}
                                    </StatusBadge>
                                </div>
                            ))}
                        </>
                    )}
                </WayScreen>
            );
        }
        if (c.way === "file") {
            const [what, sample] = FILES[kindName];
            return (
                <WayScreen
                    title={way.title}
                    onBack={back}
                    onAskAi={askAi}
                    goesOn={goesOn}
                    footer={
                        <Button
                            size="sm"
                            title="Import"
                            disabled={!file}
                            onClick={() =>
                                made(
                                    file.replace(/[./].*$/, ""),
                                    true,
                                    "Import"
                                )
                            }
                        />
                    }
                >
                    <span className={`text-sm ${t.muted}`}>{what}</span>
                    {file ? (
                        <>
                            {listOf(
                                <ListRow
                                    title={file}
                                    meta="Checked: ready to import"
                                    control={
                                        <Button3
                                            size="sm"
                                            title="Choose another…"
                                            onClick={() => setFile(sample)}
                                        />
                                    }
                                />
                            )}
                            <Sections sections={FILE_CONTENTS[kindName]} />
                        </>
                    ) : (
                        <div>
                            <Button2
                                size="sm"
                                title={
                                    kindName === "skill"
                                        ? "Choose a folder…"
                                        : "Choose a file…"
                                }
                                onClick={() => setFile(sample)}
                            />
                        </div>
                    )}
                </WayScreen>
            );
        }
        if (c.way === "blank") {
            // A blank dashboard opens in Edit, as today: made, then Done
            // opens it in the layout editor.
            // A blank dashboard: name it first, then it's made and Done
            // opens it in the layout editor (John, 2026-12-14).
            if (kindName === "dashboard")
                return (
                    <WayScreen
                        title={way.title}
                        onBack={back}
                        onAskAi={askAi}
                        footer={
                            <Button
                                size="sm"
                                title="Create dashboard"
                                disabled={!dashName.trim()}
                                onClick={() => made(dashName.trim())}
                            />
                        }
                    >
                        <span className={`text-sm ${t.muted}`}>
                            It starts empty, with its lead. Then you add widgets
                            in the layout editor.
                        </span>
                        <div style={col({ gap: 6 })}>
                            <span className={`text-sm font-medium ${t.text}`}>
                                Name
                            </span>
                            <InputText
                                ariaLabel="Dashboard name"
                                value={dashName}
                                onChange={setDashName}
                                placeholder="My dashboard"
                            />
                        </div>
                    </WayScreen>
                );
            // A blank skill: Settings › Skills' Write one form, whole. Its
            // Create is the footer's; Discard is ← Back. (The bot, widget
            // and theme blanks are whole windows: CreateWindow.)
            return (
                <WayScreen
                    title={way.title}
                    onBack={back}
                    onAskAi={askAi}
                    footer={
                        <Button
                            size="sm"
                            title="Create"
                            disabled={!toSkillName(skill.name)}
                            onClick={() => made(toSkillName(skill.name))}
                        />
                    }
                >
                    <SkillWriteOne draft={skill} setDraft={setSkill} />
                </WayScreen>
            );
        }
    }

    // A making's ways (MakeWays.WaysChooser).
    if (making && !c.way) {
        const w = waysFor(c.making);
        // Today only a dashboard and a bot have ways; the others' are new.
        const added = c.making !== "bot" && c.making !== "dashboard";
        const mark = (el) =>
            added ? (
                <Changed n="69" block>
                    {el}
                </Changed>
            ) : (
                el
            );
        return (
            <div style={BODY}>
                <div style={col({ gap: 16, ...COLUMN })}>
                    <div>
                        <Button3 size="sm" title="← Back" onClick={back} />
                    </div>
                    <span className={`text-2xl font-semibold ${t.text}`}>
                        {w.title}
                    </span>
                    {goesOn}

                    <SelectableCard
                        align="start"
                        icon={
                            <FontAwesomeIcon
                                icon="wand-magic-sparkles"
                                className="h-5 w-5"
                            />
                        }
                        label={
                            <span style={row({ gap: 8 })}>
                                Ask AI
                                <StatusBadge state="info" label="Easiest" />
                            </span>
                        }
                        description={w.ai}
                        onSelect={() => pickWay("ai")}
                    />
                    <span className={`text-xs ${t.muted}`}>Or start from</span>
                    {mark(
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "repeat(2, minmax(0, 1fr))",
                                gridAutoRows: "1fr",
                                gap: 12,
                            }}
                        >
                            {w.from.map((x) => (
                                <WayCard
                                    key={x.way}
                                    way={x}
                                    disabled={!!x.none}
                                    onPick={() => pickWay(x.way)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Step 1: only what to make (John, 2026-12-14): five equal cards.
    if (!making && !c.way && contact.key === "dash") {
        return (
            <>
                <div style={BODY}>
                    <Changed n="64" block>
                        <div style={col({ gap: 16, ...COLUMN })}>
                            <span
                                className={`text-2xl font-semibold ${t.text}`}
                            >
                                What should we make?
                            </span>
                            <span className={`text-sm ${t.muted}`}>
                                Describe it in your own words. The team plans it
                                with you, and nothing is made until you say yes.
                            </span>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(3, minmax(0, 1fr))",
                                    gridAutoRows: "1fr",
                                    gap: 12,
                                }}
                            >
                                {KINDS.map((k) => {
                                    const card = (
                                        <SelectableCard
                                            key={k.kind}
                                            align="start"
                                            className="h-full"
                                            icon={
                                                <FontAwesomeIcon
                                                    icon={k.icon}
                                                    className="h-4 w-4"
                                                />
                                            }
                                            label={k.title}
                                            description={k.hint}
                                            onSelect={() =>
                                                set({
                                                    making: k.kind,
                                                    way: null,
                                                })
                                            }
                                        />
                                    );
                                    return k.kind === "check" ? (
                                        <Changed key={k.kind} n="84" block>
                                            {card}
                                        </Changed>
                                    ) : (
                                        card
                                    );
                                })}
                            </div>
                        </div>
                    </Changed>
                </div>
                <div style={EDGE}>
                    <div style={COLUMN}>
                        <ChatComposer
                            value={draft}
                            onChange={setDraft}
                            onSend={(v) => {
                                setDraft("");
                                set({ way: "ai", asked: [v], fromKinds: true });
                            }}
                            ariaLabel={`Ask ${contact.name}`}
                            placeholder="Reply"
                            sendLabel="Ask"
                            hint={null}
                        />
                    </div>
                </div>
            </>
        );
    }

    // An empty cell's Build with AI (76, John 2026-12-15): Ask AI for that
    // cell, with its dashboard's lead (no picker), over the layout editor.
    // Its only way is this conversation, so there's no ← Back.
    if (c.from === "cell") {
        const lead = LEADS[s.dash] || { name: "The lead" };
        const place = `row ${(c.cell && c.cell.row) || 1}, column ${
            (c.cell && c.cell.col) || 1
        }`;
        return (
            <>
                <div style={BODY}>
                    <Changed n="76" block>
                        <div style={col({ gap: 16, ...COLUMN })}>
                            <div>
                                <span
                                    className={`border ${t.hairline} text-sm`}
                                    style={{
                                        display: "inline-block",
                                        borderRadius: 999,
                                        padding: "4px 12px",
                                    }}
                                >
                                    <span className={t.muted}>For: </span>
                                    <span className={`font-semibold ${t.text}`}>
                                        {`${s.dash} — the empty cell in ${place}`}
                                    </span>
                                </span>
                            </div>
                            <span
                                className={`text-2xl font-semibold ${t.text}`}
                            >
                                What should go in this cell?
                            </span>
                            <span className={`text-sm ${t.muted}`}>
                                {`Describe it, or pick one below. ${lead.name} brings in the Dash team to find or make it, and it goes in the cell you picked — nothing changes until you say yes.`}
                            </span>
                            <div style={row({ flexWrap: "wrap", gap: 8 })}>
                                {[
                                    "My calendar for today",
                                    "The weather",
                                    "A clock",
                                    "Something from the registry",
                                ].map((x) => (
                                    <Button2 key={x} size="sm" title={x} />
                                ))}
                            </div>
                        </div>
                    </Changed>
                </div>
                <div style={EDGE}>
                    <div style={COLUMN}>
                        <ChatComposer
                            value={draft}
                            onChange={setDraft}
                            onSend={() => setDraft("")}
                            ariaLabel={`Ask ${lead.name}`}
                            placeholder="Reply"
                            sendLabel="Ask"
                            hint={null}
                        />
                    </div>
                </div>
            </>
        );
    }

    // Ask AI, started: the conversation, ← Back still there. Leaving asks
    // first; what was said is kept.
    if (c.way === "ai" && c.asked && c.asked.length) {
        const leave = () =>
            set(
                c.fromKinds && !c.making
                    ? { making: null, way: null, asked: null, fromKinds: false }
                    : { way: null, asked: null }
            );
        const what = making ? making.what.replace(/^an? /, "") : "it";
        return (
            <>
                <div style={BODY}>
                    <div style={col({ gap: 16, ...COLUMN })}>
                        <div>
                            <Button3
                                size="sm"
                                title="← Back"
                                onClick={() => setLeaving(true)}
                            />
                        </div>
                        {c.making === "bot"
                            ? goesOn || (
                                  <GoesOn
                                      target={target || { name: s.dash }}
                                      onChange={() =>
                                          set({
                                              way: "where",
                                              back: "ai",
                                              pending: null,
                                          })
                                      }
                                  />
                              )
                            : null}
                        <ChatMessage role="you">{c.asked[0]}</ChatMessage>
                        <ChatMessage label={contact.name}>
                            {`I can make that. Two things first: when should the ${what} run, and who should see what it finds?`}
                        </ChatMessage>
                        {c.asked.slice(1).map((m, i) => (
                            <ChatMessage key={i} role="you">
                                {m}
                            </ChatMessage>
                        ))}
                        {c.asked.length > 1 ? (
                            <ChatMessage label={contact.name}>
                                Got it. I&apos;ll plan it with the team; the
                                plan shows in Outputs for your yes.
                            </ChatMessage>
                        ) : null}
                    </div>
                </div>
                <div style={EDGE}>
                    <div style={COLUMN}>
                        <ChatComposer
                            value={draft}
                            onChange={setDraft}
                            onSend={(v) => {
                                setDraft("");
                                set({ asked: [...c.asked, v] });
                            }}
                            ariaLabel={`Ask ${contact.name}`}
                            placeholder="Reply"
                            sendLabel="Ask"
                            hint={null}
                        />
                    </div>
                </div>
                {leaving ? (
                    <ConfirmationModal
                        isOpen
                        setIsOpen={() => setLeaving(false)}
                        title="Leave this?"
                        message="What you've said so far is kept."
                        confirmLabel="Leave"
                        onConfirm={leave}
                        onCancel={() => setLeaving(false)}
                    />
                ) : null}
            </>
        );
    }

    // The start (LeadStart): the Dash Lead's kinds, a making's Ask AI, or
    // another lead's "Ask <lead>".
    const start = making
        ? { title: making.title, text: making.text, starters: making.starters }
        : {
              title: `Ask ${contact.name}`,
              text: contact.members
                  ? `${contact.name} knows what this dashboard's ${contact.members} bots do, and asks them for you.`
                  : `${contact.name} is ready — this dashboard has no bots yet.`,
              starters: [
                  "What did my bots do today?",
                  "Is anything waiting on me?",
              ],
          };
    return (
        <>
            <div style={BODY}>
                <div style={col({ gap: 16, ...COLUMN })}>
                    {making ? (
                        <div>
                            <Button3 size="sm" title="← Back" onClick={back} />
                        </div>
                    ) : null}
                    <span className={`text-2xl font-semibold ${t.text}`}>
                        {start.title}
                    </span>
                    {c.making === "bot"
                        ? goesOn || (
                              <GoesOn
                                  target={{ name: s.dash }}
                                  onChange={() =>
                                      set({
                                          way: "where",
                                          back: "ai",
                                          pending: null,
                                      })
                                  }
                              />
                          )
                        : null}
                    <span className={`text-sm ${t.muted}`}>{start.text}</span>
                    {start.starters.length ? (
                        <div style={row({ flexWrap: "wrap", gap: 8 })}>
                            {start.starters.map((x) => (
                                <Button2
                                    key={x}
                                    size="sm"
                                    title={x}
                                    onClick={() => {
                                        // A picked example is the answer:
                                        // it's sent (John, 2026-12-14).
                                        setDraft("");
                                        set({
                                            asked: [...(c.asked || []), x],
                                        });
                                    }}
                                />
                            ))}
                        </div>
                    ) : null}
                </div>
            </div>
            <div style={EDGE}>
                <div style={COLUMN}>
                    <ChatComposer
                        value={draft}
                        onChange={setDraft}
                        onSend={(v) => {
                            setDraft("");
                            set({ asked: [...(c.asked || []), v] });
                        }}
                        ariaLabel={`Ask ${contact.name}`}
                        placeholder="Reply"
                        sendLabel="Ask"
                        hint={null}
                    />
                </div>
            </div>
        </>
    );
}

/** The Create window, opened straight from a "new" button. */
export function CreateWindow({ s, go }) {
    const t = useDashTokens();
    const c = s.create;
    const set = (p) => go({ create: { ...c, ...p } });
    const [draft, setDraft] = useState("");
    const close = () => go({ create: null });
    const making = c.making ? MAKING[c.making] : null;
    const titleBar = (
        <SettingsModal.Title
            padding="px-5 py-4"
            title={making ? `Making ${making.what}` : "Create"}
            onClose={close}
        />
    );
    // A blank bot: the whole New bot form, in this window.
    if (c.making === "bot" && c.way === "blank") {
        return (
            <Overlay>
                <NewBotForm
                    s={s}
                    go={go}
                    step={c.step || 0}
                    prefill={c.prefill}
                    titleBar={
                        <SettingsModal.Title
                            padding="px-5 py-4"
                            avatar={
                                <Button3
                                    size="sm"
                                    title="← Back"
                                    onClick={() =>
                                        set({ way: null, prefill: null })
                                    }
                                />
                            }
                            title="Making a bot"
                            status={
                                makingText(s, c) === MAKING.bot.what
                                    ? undefined
                                    : `Goes on: ${makingText(s, c)
                                          .replace(/^a bot — (for the )?/, "")
                                          .replace(/ dashboard$/, "")}`
                            }
                            onClose={close}
                        />
                    }
                    onClose={close}
                    onCreate={(n) =>
                        set({ way: "done", made: n, installed: false })
                    }
                />
            </Overlay>
        );
    }
    // A blank widget or theme: today's whole window (the Widget Builder's
    // Build by hand, New theme) in Create's frame, with Create's title,
    // ← Back and ✕, like the blank bot (John, 2026-12-14).
    const wholeWindow =
        c.way === "blank" && (c.making === "widget" || c.making === "theme");
    const madeIt = (n) => set({ way: "done", made: n, installed: false });
    const backToWays = () => set({ way: null });
    return (
        <Overlay>
            <div
                style={{
                    width: "min(1160px, calc(100% - 32px))",
                    height: 844,
                    margin: "8px auto",
                }}
            >
                <SettingsModal inline>
                    {wholeWindow ? (
                        <SettingsModal.Title
                            padding="px-5 py-4"
                            avatar={
                                <Button3
                                    size="sm"
                                    title="← Back"
                                    onClick={backToWays}
                                />
                            }
                            title={`Making ${making.what}`}
                            status={
                                c.making === "widget"
                                    ? "Widget Builder · Build by hand"
                                    : "Four steps, top to bottom. The preview on the right is how your dashboards will look."
                            }
                            onClose={close}
                        />
                    ) : (
                        titleBar
                    )}
                    {wholeWindow && c.making === "widget" ? (
                        <WidgetBuilderBlank
                            onAskAi={() => set({ way: "ai" })}
                            onMade={madeIt}
                        />
                    ) : null}
                    {wholeWindow && c.making === "theme" ? (
                        <NewThemeBlank onCancel={backToWays} onMade={madeIt} />
                    ) : null}
                    <div
                        style={{
                            flex: 1,
                            minHeight: 0,
                            display: wholeWindow ? "none" : "flex",
                        }}
                    >
                        <div
                            style={col({
                                flex: 1,
                                minWidth: 0,
                                minHeight: 0,
                            })}
                        >
                            <Middle
                                key={`${c.making}-${c.way}`}
                                s={s}
                                c={c}
                                set={set}
                                go={go}
                                contact={DASH_LEAD}
                                draft={draft}
                                setDraft={setDraft}
                            />
                        </div>
                        {/* Outputs (WorkspaceSide), while something is
                            being made: Ask AI's plan, build log, checks
                            and preview. */}
                        {c.way === "ai" ? (
                            <aside
                                aria-label="Outputs"
                                style={col({
                                    width: 320,
                                    flex: "none",
                                    gap: 16,
                                    padding: 20,
                                    borderLeft: "1px solid var(--hairline)",
                                })}
                            >
                                <span
                                    className={`text-sm font-semibold ${t.text}`}
                                >
                                    Outputs
                                </span>
                                <div
                                    className={`text-sm ${t.muted}`}
                                    style={{
                                        padding: 24,
                                        textAlign: "center",
                                        border: "1px dashed var(--hairline-strong)",
                                        borderRadius: 12,
                                    }}
                                >
                                    The plan, its build log, the check report
                                    and the preview show up here as the team
                                    makes them.
                                </div>
                            </aside>
                        ) : null}
                    </div>
                </SettingsModal>
            </div>
        </Overlay>
    );
}
