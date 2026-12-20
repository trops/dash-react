import React, { useState } from "react";
import { XL_WINDOW } from "../BotParts";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { Sidebar } from "../../Common/Composites/Sidebar";
import { ListRow } from "../../Common/Composites/ListRow";
import { ChatAvatar } from "../../Common/Composites/Chat";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { AlertBanner } from "../../Common/AlertBanner";
import { Card } from "../../Common/Card";
import { Button2, Button3 } from "../../Common/Button";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SelectInput } from "../../Common/Input/SelectInput";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { Overlay, ALL_BOTS, sharedFolderNote } from "./Bots";
import { Changed, DETAIL_IN_VIEW, Icon, col, openBlocked, row } from "./Frame";
import { useProvidersPage } from "./AppProviders";
import { useAiModelsPage } from "./AppAiModels";
import { useSkillsPage } from "./AppSkills";
import { useWidgetsPage } from "./AppWidgets";
import { useChecksPage } from "./AppChecks";
import { BotGrid } from "./DashboardSettings";

/**
 * App Settings: only what isn't about one dashboard. Drawn pages: Providers
 * & tools (AppProviders.js), AI models (AppAiModels.js), Skills
 * (AppSkills.js), Widgets (AppWidgets.js), Workflow checks (AppChecks.js,
 * DASH-350) and Bots & teams (here). Bots & teams lists
 * every bot once (John, 2026-12-11: a bot on a team is a member, like a
 * person in several group chats, never a copy). Each row says which teams
 * it's on; picking a team narrows the list to that team's bots. A bot's
 * summary has Edit bot (its one window) and the teams it's on, each with
 * what that team adds. The Dash team's bots are application bots, part of
 * Dash itself: listed in their own section, never editable (John,
 * 2026-12-11). There's no "+ New team": a team comes with its dashboard.
 * C5 (John, 2026-12-19: "why should the Dash team be any different?"): the
 * Dash team's Open opens its Team page in place, laid out like a
 * dashboard's Team page: its bots as view-only tiles (models set by Dash),
 * Pause team and each role's Pause, and Routed via MCP. No approvals there:
 * they're in the lead's Inbox / Needs you, like any team's.
 * Call 4: "Pause all bots" lives here (A) or goes (B). Every dashboard has
 * its lead (John, 2026-12-11: mandatory), so there's no "Create team leads
 * automatically" switch and no Team leads page.
 */

/**
 * The menu in today's groups (the Library board, DASH-317). DRAWN_PAGES
 * open; the others are only listed. Providers & tools' count is the
 * providers that need setup.
 */
const GROUPS = [
    [
        // 43: was "What bots can use": widgets use providers too, and John wants a short word.
        "Capabilities",
        [
            ["providers", "Providers & tools"],
            ["ai", "AI models"],
            ["skills", "Skills"],
        ],
    ],
    [
        "What you build",
        [
            ["bots", "Bots & teams"],
            ["spending", "Spending", "sub"],
            ["activity", "Activity log", "sub"],
            ["widgets", "Widgets"],
            ["themes", "Themes"],
            // 90 (DASH-350): checks are kept like bots, widgets and themes.
            ["checks", "Workflow checks"],
        ],
    ],
    [
        "How Dash behaves",
        [
            ["permissions", "Permissions & approvals"],
            ["notifications", "Notifications"],
            ["account", "Account & app"],
        ],
    ],
    [
        "More",
        [
            ["dashboards", "Dashboards"],
            ["jobs", "Jobs"],
            ["issues", "Issues"],
            ["profiles", "Profiles"],
        ],
    ],
];
const DRAWN_PAGES = ["providers", "ai", "skills", "bots", "widgets", "checks"];

const TEAM_FILTER = [
    { value: "all", label: "All teams" },
    { value: "Code Factory", label: "Code Factory" },
    { value: "Probe", label: "Probe" },
    { value: "Algolia merchandising", label: "Algolia merchandising" },
    {
        value: "Code Factory (Dash widgets)",
        label: "Code Factory (Dash widgets)",
    },
    { value: "none", label: "Not on a dashboard" },
    { value: "dash", label: "Built into Dash" },
];

const keyOf = (b) => b.key || b.name;
const teamsText = (b) =>
    b.builtIn
        ? "Built into Dash"
        : b.teams.length
          ? b.teams.map((t) => t.team).join(", ")
          : "Not on a dashboard";

/** What the Dash Lead routed, as picks from MCP tasks (C5 sample rows). */
const ROUTED = [
    {
        task: "Add a stock ticker widget",
        from: "Claude Desktop · 10:42",
        pick: "Sent to Code Factory (Dash widgets)",
        state: "success",
    },
    {
        task: "Make a bot for my reading list",
        from: "Claude Code · 09:15",
        pick: "Asked back: which dashboard?",
        state: "warning",
    },
    {
        task: "Book a table for Friday",
        from: "Claude Desktop · yesterday",
        pick: "No team",
        state: "neutral",
    },
];

/**
 * C5: the Dash team's Team page, opened in place from Bots & teams. Laid
 * out like a dashboard's Dashboard settings › Team: the Bots card (its
 * header holds the team's action, Pause team) and Routed via MCP below.
 */
function DashTeamPage({ onBack, onOpenBot }) {
    const [teamPaused, setTeamPaused] = useState(false);
    const [paused, setPaused] = useState({});
    const bots = ALL_BOTS.filter((b) => b.builtIn).map((b) => ({
        key: keyOf(b),
        name: b.name,
        initials: b.initials,
        role: b.lead ? "Lead" : b.teams[0].place,
    }));
    return (
        <div style={col({ gap: 16 })}>
            <div style={row({ justifyContent: "space-between" })}>
                <span style={row({ gap: 12 })}>
                    <Button3 size="sm" onClick={onBack}>
                        ← Bots & teams
                    </Button3>
                    <SubHeading as="h2" title="Dash team" padding={false} />
                </span>
                <StatusBadge dot={false} state="neutral">
                    Built into Dash · view only
                </StatusBadge>
            </div>
            <Changed n="C5" block>
                <Card
                    variant="outline"
                    title="Bots"
                    padding="px-4 py-3"
                    actions={
                        <Button2
                            size="sm"
                            onClick={() => setTeamPaused(!teamPaused)}
                        >
                            <Icon icon={teamPaused ? "play" : "pause"} />
                            {teamPaused ? "Resume team" : "Pause team"}
                        </Button2>
                    }
                >
                    <BotGrid
                        bots={bots.map((b) =>
                            paused[b.key]
                                ? { ...b, role: `${b.role} · Paused` }
                                : b
                        )}
                        onOpen={(name) =>
                            onOpenBot(bots.find((b) => b.name === name).key)
                        }
                        under={(b) => (
                            <Button3
                                size="sm"
                                ariaLabel={`${paused[b.key] ? "Resume" : "Pause"} ${b.name}`}
                                onClick={() =>
                                    setPaused({
                                        ...paused,
                                        [b.key]: !paused[b.key],
                                    })
                                }
                            >
                                {paused[b.key] ? "Resume" : "Pause"}
                            </Button3>
                        )}
                    />
                </Card>
            </Changed>
            <Changed n="C5" block>
                <Card
                    variant="outline"
                    title="Routed via MCP"
                    padding="px-4 py-3"
                >
                    {ROUTED.map((r) => (
                        <ListRow
                            key={r.task}
                            title={r.task}
                            meta={r.from}
                            control={
                                <StatusBadge dot={false} state={r.state}>
                                    {r.pick}
                                </StatusBadge>
                            }
                        />
                    ))}
                </Card>
            </Changed>
        </div>
    );
}

function BotSummary({ bot, go, onOpenDashTeam }) {
    const t = useDashTokens();
    const rows = [
        ["SOUL.md", bot.line],
        ["Skills", bot.skills],
        ["Tools", bot.tools],
        ["Model", bot.model],
        ["Spending cap", bot.cap],
    ];
    const warn = sharedFolderNote(bot);
    return (
        <div style={col({ gap: 16 })}>
            <Card variant="outline" padding="px-4 py-3">
                <div style={col({ gap: 12 })}>
                    <div style={row({ justifyContent: "space-between" })}>
                        <span style={row({ gap: 12 })}>
                            <ChatAvatar size="md" color={bot.color}>
                                {bot.initials}
                            </ChatAvatar>
                            <SubHeading3 padding={false} title={bot.name} />
                        </span>
                        <span style={row({ gap: 12 })}>
                            {bot.builtIn ? (
                                <Changed n="26">
                                    <StatusBadge dot={false} state="neutral">
                                        Built into Dash · view only
                                    </StatusBadge>
                                </Changed>
                            ) : null}
                            <Button2
                                disabled={!!bot.builtIn}
                                tooltip={
                                    bot.builtIn
                                        ? "Built into Dash; it can't be edited"
                                        : undefined
                                }
                                onClick={() => go({ bot: keyOf(bot) })}
                            >
                                <Icon icon="pen" />
                                Edit bot
                            </Button2>
                        </span>
                    </div>
                    <div
                        className="grid gap-x-3 gap-y-2 text-sm"
                        style={{ gridTemplateColumns: "96px minmax(0,1fr)" }}
                    >
                        {rows.map(([k, v]) => (
                            <React.Fragment key={k}>
                                <span className={`text-xs ${t.muted}`}>
                                    {k}
                                </span>
                                <span className={t.text}>{v}</span>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </Card>
            <Changed n="24" block>
                <Card
                    variant="outline"
                    title="On these teams"
                    padding="px-4 py-3"
                >
                    {bot.teams.length ? (
                        bot.teams.map((tm) => (
                            <ListRow
                                key={tm.team}
                                title={`${tm.team} · ${tm.place}`}
                                meta={tm.adds}
                                control={
                                    tm.team === "Dash team" ? (
                                        // C5: the Dash team's Team page
                                        // opens in place.
                                        <Changed n="C5">
                                            <Button2
                                                size="sm"
                                                title="Open"
                                                ariaLabel={`Open ${bot.name} on ${tm.team}`}
                                                onClick={onOpenDashTeam}
                                            />
                                        </Changed>
                                    ) : (
                                        <Button2
                                            size="sm"
                                            title="Open"
                                            ariaLabel={`Open ${bot.name} on ${tm.team}`}
                                            disabled={!!openBlocked(tm.team)}
                                            tooltip={
                                                openBlocked(tm.team) ||
                                                undefined
                                            }
                                            onClick={() =>
                                                go({
                                                    overlay: null,
                                                    bot: null,
                                                    dash: tm.team,
                                                    screen: "workflow",
                                                })
                                            }
                                        />
                                    )
                                }
                            />
                        ))
                    ) : (
                        <Caption block>Not on a dashboard yet.</Caption>
                    )}
                </Card>
            </Changed>
            {warn ? (
                <Changed n="W2" block>
                    <AlertBanner
                        variant="warning"
                        size="compact"
                        quiet
                        animate={false}
                        message={warn}
                    />
                </Changed>
            ) : null}
        </div>
    );
}

export function AppSettingsScreen({ s, go, call4 = "A" }) {
    const [page, setPage] = useState((s && s.appPage) || "bots");
    const prov = useProvidersPage({ s, go });
    const ai = useAiModelsPage({ s, go });
    const skills = useSkillsPage({ s, go });
    // Widgets' Needs providers: Open goes to that provider, Set up to the
    // service's setup (today's Providers page links).
    const widgets = useWidgetsPage({
        s,
        go,
        onOpenProvider: (name) => {
            setPage("providers");
            prov.open(name);
        },
        onSetUpProvider: (service) => {
            setPage("providers");
            prov.setUp(service);
        },
    });
    const checks = useChecksPage({ s, go });
    const drawn = { providers: prov, ai, skills, widgets, checks };
    // Leaving a page with unsaved changes asks first.
    const guard = (fn) => (drawn[page] ? drawn[page].guard(fn) : fn());
    const [team, setTeam] = useState("all");
    const [dashTeam, setDashTeam] = useState(!!(s && s.dashTeam));
    const [sel, setSel] = useState((s && s.botsSel) || "Coder");
    const shown = ALL_BOTS.filter((b) =>
        team === "all"
            ? true
            : team === "dash"
              ? b.builtIn
              : team === "none"
                ? b.teams.length === 0
                : b.teams.some((t) => t.team === team)
    );
    const yours = shown.filter((b) => !b.builtIn);
    const app = shown.filter((b) => b.builtIn);
    const bot = ALL_BOTS.find((b) => keyOf(b) === sel) || ALL_BOTS[0];
    const rowFor = (b) => (
        <ListRow
            key={keyOf(b)}
            leading={
                <ChatAvatar size="md" color={b.color}>
                    {b.initials}
                </ChatAvatar>
            }
            title={b.name}
            control={
                <Caption>
                    {b.lead && !b.builtIn ? "Lead" : teamsText(b)}
                </Caption>
            }
            chosen={sel === keyOf(b)}
            onClick={() => setSel(keyOf(b))}
        />
    );
    return (
        <Overlay>
            {/* The standard xl window (John, 2026-12-20). */}
            <div style={XL_WINDOW}>
                <SettingsModal inline>
                    <SettingsModal.Title
                        title="Settings"
                        onClose={() => go({ overlay: null })}
                    />
                    <Sidebar width="w-60">
                        <Sidebar.Header className="pb-0">
                            <SearchInput
                                placeholder="Search settings"
                                ariaLabel="Search settings"
                            />
                        </Sidebar.Header>
                        <Sidebar.Content className="px-3">
                            {GROUPS.map(([label, items]) => (
                                <Sidebar.Group
                                    key={label}
                                    label={
                                        label === "Capabilities" ? (
                                            <Changed n="43">{label}</Changed>
                                        ) : (
                                            label
                                        )
                                    }
                                >
                                    {items.map(([key, name, kind]) => (
                                        <Sidebar.Item
                                            key={key}
                                            active={key === page}
                                            className={
                                                kind === "sub" ? "pl-6" : ""
                                            }
                                            onClick={
                                                DRAWN_PAGES.includes(key)
                                                    ? () =>
                                                          guard(() => {
                                                              setPage(key);
                                                              setDashTeam(
                                                                  false
                                                              );
                                                              if (drawn[key])
                                                                  drawn[
                                                                      key
                                                                  ].reset();
                                                          })
                                                    : null
                                            }
                                            badge={
                                                key === "providers" &&
                                                prov.needs ? (
                                                    <StatusBadge
                                                        dot={false}
                                                        size="xs"
                                                        state="warning"
                                                    >
                                                        {String(prov.needs)}
                                                    </StatusBadge>
                                                ) : null
                                            }
                                        >
                                            {key === "checks" ? (
                                                <Changed n="90">{name}</Changed>
                                            ) : (
                                                name
                                            )}
                                        </Sidebar.Item>
                                    ))}
                                </Sidebar.Group>
                            ))}
                        </Sidebar.Content>
                    </Sidebar>
                    <SettingsModal.Body padding="px-6 py-5">
                        {drawn[page] ? (
                            drawn[page].body
                        ) : dashTeam ? (
                            <DashTeamPage
                                onBack={() => setDashTeam(false)}
                                onOpenBot={(key) => {
                                    setSel(key);
                                    setDashTeam(false);
                                }}
                            />
                        ) : (
                            <div style={col({ gap: 16 })}>
                                <div
                                    style={row({
                                        justifyContent: "space-between",
                                    })}
                                >
                                    <SubHeading
                                        as="h2"
                                        title="Bots & teams"
                                        padding={false}
                                    />
                                    <div style={row({ gap: 12 })}>
                                        {call4 === "A" ? (
                                            <Changed n="4A">
                                                <Button2>
                                                    <Icon icon="pause" />
                                                    Pause all bots
                                                </Button2>
                                            </Changed>
                                        ) : null}
                                        {/* 67: opens the Create window on
                                            Making: a bot, with the Dash Lead. */}
                                        <Changed n="67">
                                            <Button2
                                                onClick={() =>
                                                    go({
                                                        create: {
                                                            making: "bot",
                                                            from: "settings",
                                                        },
                                                    })
                                                }
                                            >
                                                <Icon icon="plus" />
                                                New bot
                                            </Button2>
                                        </Changed>
                                    </div>
                                </div>
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "296px minmax(0,1fr)",
                                        gap: 24,
                                    }}
                                >
                                    <Changed n="17" block>
                                        <div style={col({ gap: 8 })}>
                                            <SearchInput
                                                placeholder="Search bots"
                                                ariaLabel="Search bots"
                                            />
                                            <SelectInput
                                                size="sm"
                                                ariaLabel="Team"
                                                value={team}
                                                onChange={setTeam}
                                                options={TEAM_FILTER}
                                            />
                                            <Card
                                                variant="outline"
                                                padding="p-2"
                                            >
                                                {yours.length ? (
                                                    yours.map(rowFor)
                                                ) : (
                                                    <Caption block>
                                                        No bots of yours here.
                                                    </Caption>
                                                )}
                                            </Card>
                                            <Changed n="26" block>
                                                <Card
                                                    variant="outline"
                                                    padding="p-2"
                                                    title="Built into Dash"
                                                >
                                                    {app.length ? (
                                                        app.map(rowFor)
                                                    ) : (
                                                        <Caption block>
                                                            None with this
                                                            filter.
                                                        </Caption>
                                                    )}
                                                </Card>
                                            </Changed>
                                        </div>
                                    </Changed>
                                    <div
                                        style={{
                                            ...col({ gap: 16 }),
                                            ...DETAIL_IN_VIEW,
                                        }}
                                    >
                                        <BotSummary
                                            bot={bot}
                                            go={go}
                                            onOpenDashTeam={() =>
                                                setDashTeam(true)
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </SettingsModal.Body>
                    {drawn[page] ? drawn[page].footer : null}
                </SettingsModal>
            </div>
            {prov.modals}
            {ai.modals}
            {skills.modals}
            {widgets.modals}
            {checks.modals}
        </Overlay>
    );
}
