import React, { useState } from "react";
import { XL_WINDOW } from "../BotParts";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { Sidebar } from "../../Common/Composites/Sidebar";
import { ListRow } from "../../Common/Composites/ListRow";
import { PanelHeader } from "../../Common/Composites/PanelHeader";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { Field } from "../../Common/Composites/Field";
import { HelpTip } from "../../Common/Composites/HelpTip";
import { ChatAvatar } from "../../Common/Composites/Chat";
import { Card } from "../../Common/Card";
import { AlertBanner } from "../../Common/AlertBanner";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { InputText } from "../../Common/Input/InputText";
import { SelectInput } from "../../Common/Input/SelectInput";
import { SearchInput } from "../../Common/Input/SearchInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { Switch } from "../../Common/Input/Switch";
import { SubHeading } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { SelectableCard } from "../../Common/Composites/SelectableCard";
import { AddBotsWindow, Overlay, ProfileAvatar } from "./Bots";
import { CODE_TEAM, Changed, LEADS, col, row } from "./Frame";
import { ServerSetup } from "./ServerSetup";
import { MenuButton } from "./AppSkills";
import { SharedValues } from "./SharedValues";
import { TeamSkillsList } from "./TeamSkillsList";

/**
 * Place 3 of the screen map: Dashboard settings, one window for everything
 * about this dashboard and its team. General is new (name, folder, theme and
 * the layout switches, from the layout editor's Dashboard tab). Providers is
 * now Connections, Listeners is Wiring, and Bots is Team: the team's bots,
 * shared values, team skills, how jobs run, budget, Export and Publish.
 */

const PAGES = [
    ["general", "General", "13"],
    ["widgets", "Widgets"],
    ["connections", "Connections", "14"],
    ["wiring", "Wiring", "15"],
    ["notifications", "Notifications"],
    ["permissions", "Permissions"],
    ["dependencies", "Dependencies"],
    ["team", "Team", "16"],
];

function Rows({ children }) {
    const t = useDashTokens();
    return (
        <Card variant="outline" padding="p-0" className="overflow-hidden">
            {React.Children.toArray(children).map((c, i) => (
                <div key={i} className={i ? `border-t ${t.hairline}` : ""}>
                    {c}
                </div>
            ))}
        </Card>
    );
}

function SwitchRow({ label, help = null, on = true }) {
    const [v, setV] = useState(on);
    return (
        <ListRow
            className="rounded-none pr-4"
            title={
                help ? (
                    <span style={row({ gap: 6 })}>
                        {label}
                        <HelpTip title={label}>{help}</HelpTip>
                    </span>
                ) : (
                    label
                )
            }
            control={
                <Switch
                    size="sm"
                    checked={v}
                    onChange={setV}
                    ariaLabel={label}
                />
            }
        />
    );
}

// The ⓘ beside Budget (John, 2026-12-20).
const BUDGET_HELP =
    "The most this team's bots may spend together each day, week or month on an API key. When they reach it, they don't start new runs until the next period or until you raise it. Leave it empty for no limit.";

/** The ⓘ notes on General (John, 2026-12-20): what each setting does. */
const GENERAL_HELP = {
    folder: "Folders group dashboards in the left sidebar. A dashboard is in one folder or none. Folders are made in Settings › Dashboards.",
    theme: "The colors this dashboard uses. Themes are made and installed in Settings › Themes.",
    scrollable:
        "On: the page scrolls, and each row is as tall as its number says. Off: the whole page fits the window and its rows share the height.",
    sidebar:
        "Adds a side panel to this dashboard that stays put on every page: its list of pages and any widgets you place in it.",
};

function General({ dash }) {
    return (
        <div style={col({ gap: 16, maxWidth: 640 })}>
            <Field label="Name">
                <InputText ariaLabel="Name" value={dash} onChange={() => {}} />
            </Field>
            <Field
                label="Folder"
                help={GENERAL_HELP.folder}
                hintBelow
                hint={
                    // No folders yet (the fixture has none): where to make
                    // one (John, 2026-12-20).
                    <span>
                        You have no folders yet.{" "}
                        <button
                            type="button"
                            className="underline underline-offset-2"
                            onClick={() => {}}
                        >
                            Make a folder
                        </button>
                    </span>
                }
            >
                <SelectInput
                    ariaLabel="Folder"
                    value="none"
                    onChange={() => {}}
                    options={[{ value: "none", label: "Not in a folder" }]}
                />
            </Field>
            <Field label="Theme" help={GENERAL_HELP.theme}>
                <SelectInput
                    ariaLabel="Theme"
                    value="default"
                    onChange={() => {}}
                    options={[
                        { value: "default", label: "Default 1" },
                        { value: "indigo", label: "Indigo" },
                    ]}
                />
            </Field>
            <Card variant="outline" title="Layout" padding="px-4 py-3">
                <SwitchRow
                    label="Scrollable"
                    help={GENERAL_HELP.scrollable}
                    on={false}
                />
                <SwitchRow label="Pinned sidebar" help={GENERAL_HELP.sidebar} />
            </Card>
        </div>
    );
}

function Widgets({ dash, go }) {
    const list =
        dash === "Inbox summary"
            ? [["Unread email summary", "@dash/bots · Bot results"]]
            : [
                  ["Open tickets", "@trops/jira · 2 fields"],
                  ["Pull requests", "@trops/github · 1 field"],
                  ["Runs this week", "@dash/bots · No configurable fields"],
              ];
    return (
        <Rows>
            {list.map(([name, meta]) => (
                <ListRow
                    key={name}
                    className="rounded-none"
                    title={name}
                    meta={meta}
                    onClick={() => go({ widget: name })}
                />
            ))}
        </Rows>
    );
}

// Who on each dashboard uses which service, and the accounts Dash has for it
// (the first one is the app default). `setup` is that service's own New
// provider form: GitHub, Slack and Gmail have the fields Dash's server
// catalog lists; Jira has the usual Jira Cloud sign-in. A bot that runs on
// an API key (`apiKey`) can't use Claude connectors.
const CONNECTIONS = {
    "Code Factory": [
        {
            service: "GitHub",
            accounts: ["trops", "trops-reviewer"],
            setup: {
                fields: [["Personal Access Token", "secret"]],
                note: "Generate a Personal Access Token at github.com/settings/tokens with the required scopes.",
            },
            users: [
                { name: "Pull requests", kind: "Widget" },
                { name: "Planner", kind: "Bot" },
                { name: "Coder", kind: "Bot" },
                { name: "Reviewer", kind: "Bot", pick: "trops-reviewer" },
                { name: "Plan Reviewer", kind: "Bot" },
            ],
        },
        {
            service: "Jira",
            accounts: ["databake"],
            connector: "Atlassian",
            setup: { fields: [["Site"], ["Email"], ["API token", "secret"]] },
            users: [
                { name: "Open tickets", kind: "Widget" },
                { name: "Triage", kind: "Bot", apiKey: true },
            ],
        },
        {
            service: "Slack",
            accounts: [],
            setup: {
                fields: [
                    ["Bot Token (xoxb-)", "secret"],
                    ["User OAuth Token (xoxp-)", "secret"],
                    ["Browser Session Token (xoxc-)", "secret"],
                ],
                note: "Fill in one.",
            },
            users: [{ name: "Triage", kind: "Bot" }],
        },
    ],
    "Inbox summary": [
        {
            service: "Gmail",
            accounts: ["personal"],
            connector: "Gmail",
            setup: { fields: [["OAuth Keys File", "file"]], browser: "Google" },
            users: [{ name: "Mail summarizer", kind: "Bot", pick: "c:Gmail" }],
        },
    ],
};

/**
 * A service's own setup, right on the page (mark 36): the same MCP server
 * setup as Settings › Providers & tools › New provider, so connecting fetches
 * its tools and the ones ticked are all it may use.
 */
function ConnectForm({ svc, count, onAdd, onCancel }) {
    const { fields, note, browser } = svc.setup;
    return (
        <Card variant="outline" padding="px-4 py-3">
            <ServerSetup
                service={svc.service}
                fields={fields}
                note={note}
                browser={browser}
                nameHint={`${svc.service} ${count + 1}`}
                onCancel={onCancel}
                onSave={(name) => onAdd(name)}
            />
        </Card>
    );
}

/**
 * Connections (was Providers): the services this dashboard's widgets and
 * bots use on the left; on the right, the account the whole dashboard uses
 * and every widget and bot that uses the service, each able to pick another.
 * A bot's picker also lists the LLM connectors of the LLM it runs on (the
 * main LLM in Settings › AI models unless the bot picks another); a widget's
 * doesn't. On an API key there are none: they show, can't be picked, and say
 * why; a bot already set to one says Won't run (`llmApiKey`: the main LLM is
 * on an API key).
 */
function Connections({ dash, llmApiKey = false, initialService = null }) {
    const t = useDashTokens();
    const list = CONNECTIONS[dash] || CONNECTIONS["Code Factory"];
    // Settings › Providers & tools › Used by › Open lands on its service.
    const [picked, setPicked] = useState(
        list.some((x) => x.service === initialService)
            ? initialService
            : list[0].service
    );
    const [extra, setExtra] = useState({});
    const [dashPick, setDashPick] = useState(() =>
        Object.fromEntries(list.map((x) => [x.service, x.accounts[0] || ""]))
    );
    const [picks, setPicks] = useState(() =>
        Object.fromEntries(
            list.map((x) => [
                x.service,
                Object.fromEntries(x.users.map((u) => [u.name, u.pick || ""])),
            ])
        )
    );
    const [connecting, setConnecting] = useState(null);
    const svc = list.find((x) => x.service === picked) || list[0];
    const accountsOf = (x) => [...x.accounts, ...(extra[x.service] || [])];
    const accountOptions = (x) =>
        accountsOf(x).map((a) => ({
            value: a,
            label: a === x.accounts[0] ? `${a} (default)` : a,
        }));
    const resolved = (x, u) =>
        picks[x.service][u.name] || dashPick[x.service] || "";
    // Runs on an API key (its own Model source, or the main LLM's): no
    // LLM connectors.
    const onKey = (u) => !!u.apiKey || llmApiKey;
    const wontRunIn = (x, u) =>
        String(resolved(x, u)).startsWith("c:") && onKey(u);
    const wontRun = (u) => wontRunIn(svc, u);
    const missing = (x) =>
        x.users.some((u) => !resolved(x, u) || wontRunIn(x, u));
    const optionsFor = (u) => {
        const own = dashPick[svc.service];
        const out = [
            {
                value: "",
                label: own ? `Same as dashboard (${own})` : "No account yet",
            },
            ...accountOptions(svc),
        ];
        if (u.kind === "Bot" && svc.connector) {
            out.push({
                value: `c:${svc.connector}`,
                label: `${svc.connector} (Claude)`,
                group: "LLM connectors",
                description: onKey(u)
                    ? `${u.name} runs on an API key, which has no connectors`
                    : "From your Claude account",
                muted: onKey(u),
            });
        }
        return out;
    };
    const pickFor = (u, v) => {
        const opt = optionsFor(u).find((o) => o.value === v);
        if (!opt || opt.muted) return;
        setPicks({
            ...picks,
            [svc.service]: { ...picks[svc.service], [u.name]: v },
        });
    };
    const userRow = (u) => {
        const select = (
            <SelectInput
                className="w-64"
                size="sm"
                singleLine
                ariaLabel={`${u.name} ${svc.service} account`}
                value={picks[svc.service][u.name]}
                onChange={(v) => pickFor(u, v)}
                options={optionsFor(u)}
            />
        );
        return (
            <ListRow
                key={u.name}
                className={`rounded-none border-t pr-4 ${t.hairline}`}
                title={u.name}
                meta={u.kind}
                control={
                    <span style={row({ gap: 12 })}>
                        {wontRun(u) || !resolved(svc, u) ? (
                            <StatusBadge dot={false} state="warning">
                                {wontRun(u) ? "Won't run" : "Required"}
                            </StatusBadge>
                        ) : null}
                        {u.kind === "Bot" && svc.connector ? (
                            <Changed n="37">{select}</Changed>
                        ) : (
                            select
                        )}
                    </span>
                }
            />
        );
    };
    const widgets = svc.users.filter((u) => u.kind === "Widget");
    const bots = svc.users.filter((u) => u.kind === "Bot");
    return (
        <Card variant="outline" padding="p-0">
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0,2fr) minmax(0,3fr)",
                }}
            >
                <div className={`border-r ${t.hairline}`}>
                    <Changed n="33" block>
                        <PanelHeader title="Services" />
                    </Changed>
                    {list.map((x) => (
                        <ListRow
                            key={x.service}
                            className={`rounded-none border-b pr-4 ${t.hairline}`}
                            selected={x.service === svc.service}
                            onClick={() => {
                                setPicked(x.service);
                                setConnecting(null);
                            }}
                            title={x.service}
                            control={
                                <span style={row({ gap: 8 })}>
                                    {missing(x) ? (
                                        <StatusBadge compact state="warning" />
                                    ) : null}
                                    <Caption>{x.users.length}</Caption>
                                    <Caption aria-hidden="true">›</Caption>
                                </span>
                            }
                        />
                    ))}
                </div>
                <div style={{ minWidth: 0 }}>
                    <PanelHeader
                        title={svc.service}
                        actions={
                            <Changed n="36">
                                <Button2
                                    size="sm"
                                    title={`+ Connect ${/^[aeiou]/i.test(svc.service) ? "an" : "a"} ${svc.service} account`}
                                    onClick={() => setConnecting(svc.service)}
                                />
                            </Changed>
                        }
                    />
                    <div style={{ ...col({ gap: 12 }), padding: 16 }}>
                        <Changed n="34" block>
                            <Field
                                label="This dashboard uses"
                                help="The account every widget and bot on this dashboard uses for this service, unless it picks its own below. Those set to Same as dashboard switch with it."
                            >
                                <SelectInput
                                    ariaLabel={`${svc.service} account for this dashboard`}
                                    placeholder={`No ${svc.service} account yet`}
                                    value={dashPick[svc.service]}
                                    onChange={(v) =>
                                        setDashPick({
                                            ...dashPick,
                                            [svc.service]: v,
                                        })
                                    }
                                    options={accountOptions(svc)}
                                />
                            </Field>
                        </Changed>
                        {connecting === svc.service ? (
                            <ConnectForm
                                key={svc.service}
                                svc={svc}
                                count={accountsOf(svc).length}
                                onCancel={() => setConnecting(null)}
                                onAdd={(name) => {
                                    setExtra({
                                        ...extra,
                                        [svc.service]: [
                                            ...(extra[svc.service] || []),
                                            name,
                                        ],
                                    });
                                    if (!dashPick[svc.service])
                                        setDashPick({
                                            ...dashPick,
                                            [svc.service]: name,
                                        });
                                    setConnecting(null);
                                }}
                            />
                        ) : null}
                    </div>
                    {widgets.map(userRow)}
                    <Changed n="35" block>
                        {bots.map(userRow)}
                    </Changed>
                </div>
            </div>
        </Card>
    );
}

// Wiring lists every event this dashboard can wire: its widgets' and its
// team's bots' (each bot's completed and failed, and the tools it uses), as
// the app does (John, 2026-12-16: "a widget might want to listen/subscribe
// to a bot event"). Ten show, then "Show N more"; past ten a search box
// finds an event or a sender. A team lead sends no events.
const BOT_EVENTS = (names) =>
    names.flatMap((name) => [
        ["completed", `${name} (bot)`],
        ["failed", `${name} (bot)`],
    ]);
const EVENTS_SHOWN = 10;

function Wiring({ dash }) {
    const summary = dash === "Inbox summary";
    const [query, setQuery] = useState("");
    // [event, sender, how many widgets listen to it]
    const events = summary
        ? BOT_EVENTS(["Mail summarizer"]).map((e, i) => [...e, i ? 0 : 1])
        : [
              ["ticketSelected", "Open tickets", 1],
              ["prSelected", "Pull requests"],
              ...BOT_EVENTS(["Triage", "Coder", "Reviewer", "Plan Reviewer"]),
          ];
    // The rest: Tester's and Planner's completed and failed, and the
    // events of the tools the bots use.
    const more = summary ? 0 : 11;
    // [widget, ticked, its handler]; the workflow's row has no handler.
    // The app lists what's wired first, then the workflow, then the rest.
    const listeners = summary
        ? [["Unread email summary", true, "showResult"]]
        : [
              ["Pull requests", true, "showTicket"],
              ["Fix DASH bugs", true, null],
              ["Runs this week", false, "showTicket"],
          ];
    const picked = events[0][0];
    const shown = events.slice(0, EVENTS_SHOWN);
    return (
        <div style={col({ gap: 12 })}>
            {events.length + more > EVENTS_SHOWN ? (
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder="Find an event or a sender"
                    ariaLabel="Find an event"
                    inputClassName="h-9 py-0 text-sm"
                />
            ) : null}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
                    gap: 16,
                    alignItems: "start",
                }}
            >
                <Card variant="outline" title="When this happens" padding="p-2">
                    {shown.map(([ev, from, count], i) => (
                        <ListRow
                            key={`${ev}-${from}`}
                            title={ev}
                            meta={`from ${from}`}
                            chosen={i === 0}
                            onClick={() => {}}
                            control={<Caption>{count || ""}</Caption>}
                        />
                    ))}
                    {more ? (
                        <div className="px-2 py-1.5">
                            <Button3
                                title={`Show ${more} more`}
                                size="sm"
                                onClick={() => {}}
                            />
                        </div>
                    ) : null}
                </Card>
                <Card variant="outline" title="Tell these" padding="p-2">
                    {listeners.map(([name, on, handler]) => (
                        <ListRow
                            key={name}
                            title={handler ? name : `${name} (starts a job)`}
                            leading={
                                <Checkbox
                                    checked={on}
                                    onChange={() => {}}
                                    ariaLabel={
                                        handler
                                            ? `${name} ${handler} listens to ${picked}`
                                            : `${name} starts on ${picked}`
                                    }
                                />
                            }
                            control={
                                handler ? (
                                    <Caption className="font-mono">
                                        {handler}
                                    </Caption>
                                ) : null
                            }
                        />
                    ))}
                </Card>
            </div>
        </div>
    );
}

function Notifications() {
    return (
        <Rows>
            <SwitchRow label="A job needs me" />
            <SwitchRow label="A job failed" />
            <SwitchRow label="A job finished" on={false} />
        </Rows>
    );
}

function Permissions({ dash }) {
    const list = dash === "Inbox summary" ? ["Gmail"] : ["GitHub", "Jira"];
    return (
        <Rows>
            {list.map((p) => (
                <ListRow
                    key={p}
                    className="rounded-none"
                    title={p}
                    control={
                        <SelectInput
                            size="sm"
                            ariaLabel={`${p} permission`}
                            value="ask"
                            options={[
                                { value: "read", label: "Read only" },
                                { value: "ask", label: "Ask before writes" },
                                { value: "all", label: "Read and write" },
                            ]}
                        />
                    }
                />
            ))}
        </Rows>
    );
}

function Dependencies() {
    return (
        <Rows>
            <ListRow
                className="rounded-none"
                title="@dash/bots"
                meta="5 widgets"
                control={
                    <Button3 size="sm" title="Show where @dash/bots is used" />
                }
            />
        </Rows>
    );
}

/**
 * A bot tile's status dot (mark 56): green when it has what it needs, amber
 * when it needs something (an account, a tool), with the reason on hover.
 */
function TileAvatar({ b }) {
    const why = b.needs ? `Needs something: ${b.needs}` : "Has what it needs";
    return (
        <span style={{ position: "relative", display: "inline-flex" }}>
            <ProfileAvatar initials={b.initials} />
            <span
                role="img"
                aria-label={why}
                title={why}
                style={{ position: "absolute", right: -4, bottom: -4 }}
            >
                <StatusBadge compact state={b.needs ? "warning" : "success"} />
            </span>
        </span>
    );
}

/**
 * The team's bots as profile tiles: avatar, then name and place, centred.
 * `under(bot)` draws a control under a tile (the Dash team's Pause, C5);
 * without it only the lead's tile has one, Turn off lead.
 */
export function BotGrid({ bots, onOpen, under }) {
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: 12,
            }}
        >
            {bots.map((b) => {
                const tile = (
                    <SelectableCard
                        key={b.name}
                        icon={
                            <Changed n="56">
                                <TileAvatar b={b} />
                            </Changed>
                        }
                        label={b.name}
                        description={
                            b.needs ? `${b.role} · Needs something` : b.role
                        }
                        onSelect={() => onOpen(b.name)}
                    />
                );
                // John 2026-12-16 (DASH-337 D8c): "Team page, lead's tile".
                const below = under ? (
                    under(b)
                ) : b.role === "Lead" ? (
                    <Button3 title="Turn off lead" size="sm" />
                ) : null;
                if (!below) return tile;
                return (
                    // The tile fills its column like the others; what's
                    // under it sits centred (John, 2026-12-20).
                    <div
                        key={b.name}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                        }}
                    >
                        <div className="flex-1 min-h-0 flex flex-col [&>*]:flex-1">
                            {tile}
                        </div>
                        <div style={{ alignSelf: "center" }}>{below}</div>
                    </div>
                );
            })}
        </div>
    );
}

/** Call 1: the team's settings live here (A), or some stay on the Workflow (B). */
function Team({ dash, go, call1, added = [], onAddBots, sharedAdding }) {
    const isNew = dash === "Inbox summary";
    const lead = LEADS[dash];
    const bots = isNew
        ? [{ initials: lead.initials, name: lead.name, role: "Lead" }].concat([
              { initials: "Ms", name: "Mail summarizer", role: "Step 1" },
          ])
        : CODE_TEAM.map((b) =>
              // The fixture's Slack has no account, and Triage reads Slack.
              b.name === "Triage" ? { ...b, needs: "a Slack account" } : b
          );
    const [budget, setBudget] = useState("month");
    const [perBotOpen, setPerBotOpen] = useState(false);
    const spent = isNew
        ? [
              [lead.name, "$0.00"],
              ["Mail summarizer", "$0.00"],
          ]
        : [
              [lead.name, "$1.20"],
              ["Triage", "$3.10"],
              ["Planner", "$6.40"],
              ["Coder", "$18.20"],
              ["Reviewer", "$7.90"],
              ["Plan Reviewer", "$0.00"],
              ["Tester", "$0.00"],
          ];

    return (
        <div style={col({ gap: 16 })}>
            <Card
                variant="outline"
                title="Bots"
                padding="px-4 py-3"
                actions={
                    <div style={row({ gap: 12 })}>
                        <Changed n="55">
                            <Button3
                                size="sm"
                                onClick={() =>
                                    go({
                                        overlay: null,
                                        screen: "workflow",
                                    })
                                }
                            >
                                Open workflow
                            </Button3>
                        </Changed>
                        <Changed n="30">
                            <Button2 size="sm" onClick={onAddBots}>
                                + Add to team
                            </Button2>
                        </Changed>
                    </div>
                }
            >
                <BotGrid
                    bots={bots.concat(added)}
                    onOpen={(name) => go({ bot: name })}
                />
            </Card>
            {/* 77–79 Shared values the user defines (John, 2026-12-15). */}
            <SharedValues isNew={isNew} adding={sharedAdding} />
            {/* 80 Team skills as the bot window's Skills page (John,
                2026-12-15; replaces 53's menu). */}
            <TeamSkillsList isNew={isNew} teamName={dash} go={go} />
            {call1 === "A" ? (
                <Changed n="1A" block>
                    <Card
                        variant="outline"
                        title="How jobs run"
                        padding="px-4 py-3"
                    >
                        <SwitchRow label="One job at a time" />
                        <Caption block>Stop and ask me before</Caption>
                        <SwitchRow label="Starting the work" />
                        <SwitchRow label="Merging" />
                    </Card>
                </Changed>
            ) : null}
            <Card
                variant="outline"
                title={
                    <span style={row({ gap: 6 })}>
                        Budget
                        <HelpTip title="Budget">{BUDGET_HELP}</HelpTip>
                    </span>
                }
                padding="px-4 py-3"
            >
                <div style={row({ gap: 12 })}>
                    <InputText
                        ariaLabel="Team budget"
                        value="$50"
                        onChange={() => {}}
                        className="w-24"
                    />
                    <SegmentedControl
                        size="compact"
                        ariaLabel="Per"
                        value={budget}
                        onChange={setBudget}
                        options={[
                            { value: "day", label: "Day" },
                            { value: "week", label: "Week" },
                            { value: "month", label: "Month" },
                        ]}
                    />
                </div>
                <Changed n="54" block>
                    <ListRow
                        flush
                        title="Each bot this period"
                        expandLabel="Show each bot's spending"
                        expanded={perBotOpen}
                        onToggle={setPerBotOpen}
                        details={
                            <div style={col({ gap: 4 })}>
                                {spent.map(([name, amount]) => (
                                    <div
                                        key={name}
                                        style={row({
                                            justifyContent: "space-between",
                                        })}
                                    >
                                        <span>{name}</span>
                                        <Caption className="font-mono">
                                            {amount}
                                        </Caption>
                                    </div>
                                ))}
                            </div>
                        }
                    />
                </Changed>
            </Card>
            <div style={row({ gap: 12 })}>
                <Button2 title="Export team" />
                <Button2 title="Publish team…" />
            </div>
            {/* TT Team tasks (John, 2026-12-17, DASH-338): moved here from
                the lead's When it runs; saved by the window's Save. */}
            <Changed n="TT" block>
                <TeamTasks />
            </Changed>
        </div>
    );
}

/** Team tasks via MCP: who can give this team tasks, and how. */
function TeamTasks() {
    const t = useDashTokens();
    const [takes, setTakes] = useState(true);
    const [asks, setAsks] = useState(false);
    const [wait, setWait] = useState("4");
    const two = (title, hint) => (
        <span style={col({ gap: 2 })}>
            <span className={`text-sm font-semibold ${t.text}`}>{title}</span>
            <span className={`text-sm ${t.muted}`}>{hint}</span>
        </span>
    );
    return (
        <Field label="Team tasks">
            <Rows>
                <ListRow
                    size="lg"
                    className="rounded-none pr-4"
                    title={two(
                        "Takes tasks via MCP",
                        takes
                            ? "Apps and agents connected to Dash's MCP server can give this team tasks. Its bots still ask you before they change anything."
                            : "Off: apps and agents connected to Dash's MCP server can't see this team or give it tasks."
                    )}
                    control={
                        <Switch
                            size="xs"
                            checked={takes}
                            onChange={setTakes}
                            ariaLabel="Takes tasks via MCP"
                        />
                    }
                />
                {takes ? (
                    <ListRow
                        size="lg"
                        className="rounded-none pr-4"
                        title={two(
                            "Ask for a passphrase first",
                            asks
                                ? "A task waits until the app gives your passphrase from Settings › MCP Server."
                                : "Off: a task starts as soon as an app gives it."
                        )}
                        control={
                            <Switch
                                size="xs"
                                checked={asks}
                                onChange={setAsks}
                                ariaLabel="Ask for a passphrase first"
                            />
                        }
                    />
                ) : null}
                {takes ? (
                    <ListRow
                        size="lg"
                        className="rounded-none pr-4"
                        title={
                            <span style={row({ gap: 6 })}>
                                <span
                                    className={`text-sm font-semibold ${t.text}`}
                                >
                                    Wait for approvals up to
                                </span>
                                <HelpTip title="Wait for approvals up to">
                                    For tasks given over MCP: when a bot asks
                                    you to approve something, it waits this long
                                    for an answer. Then its run stops and the
                                    task ends as failed.
                                </HelpTip>
                            </span>
                        }
                        control={
                            <SegmentedControl
                                size="compact"
                                ariaLabel="Wait for approvals up to"
                                value={wait}
                                onChange={setWait}
                                options={[1, 4, 12, 24].map((h) => ({
                                    value: String(h),
                                    label: `${h} h`,
                                }))}
                            />
                        }
                    />
                ) : null}
            </Rows>
        </Field>
    );
}

export function DashboardSettingsScreen({
    s,
    go,
    call1 = "A",
    initialPage = "general",
}) {
    const t = useDashTokens();
    const [page, setPage] = useState(s.settingsPage || initialPage);
    const [addingBots, setAddingBots] = useState(!!s.teamAdding);
    const [added, setAdded] = useState([]);
    const title = PAGES.find(([k]) => k === page)[1];
    const body = {
        general: <General dash={s.dash} />,
        widgets: <Widgets dash={s.dash} go={go} />,
        connections: (
            <Connections
                dash={s.dash}
                llmApiKey={!!s.llmApiKey}
                initialService={s.connSvc}
            />
        ),
        wiring: <Wiring dash={s.dash} />,
        notifications: <Notifications />,
        permissions: <Permissions dash={s.dash} />,
        dependencies: <Dependencies />,
        team: (
            <Team
                dash={s.dash}
                go={go}
                call1={call1}
                added={added}
                sharedAdding={!!s.sharedAdding}
                onAddBots={() => setAddingBots(true)}
            />
        ),
    }[page];
    return (
        <Overlay>
            {/* The standard xl window (John, 2026-12-20). */}
            <div style={XL_WINDOW}>
                <SettingsModal inline>
                    <SettingsModal.Title
                        title={`${s.dash} settings`}
                        onClose={() => go({ overlay: null })}
                    />
                    <Sidebar width="w-60">
                        <Sidebar.Content className="p-3">
                            {PAGES.map(([key, label, n]) =>
                                n ? (
                                    <Changed key={key} n={n} block>
                                        <Sidebar.Item
                                            active={key === page}
                                            onClick={() => setPage(key)}
                                        >
                                            {label}
                                        </Sidebar.Item>
                                    </Changed>
                                ) : (
                                    <Sidebar.Item
                                        key={key}
                                        active={key === page}
                                        onClick={() => setPage(key)}
                                    >
                                        {label}
                                    </Sidebar.Item>
                                )
                            )}
                        </Sidebar.Content>
                    </Sidebar>
                    <SettingsModal.Body padding="px-6 py-5">
                        <div style={col({ gap: 16 })}>
                            <SubHeading as="h2" title={title} padding={false} />
                            {body}
                        </div>
                    </SettingsModal.Body>
                    {/* Save and Discard stay greyed until a change (John,
                        2026-12-16: "Keep greyed until a change"). */}
                    <SettingsModal.Footer>
                        <span className={`text-sm ${t.muted}`}>
                            No unsaved changes
                        </span>
                        <Button2 title="Discard" disabled />
                        <Button title="Save" disabled />
                    </SettingsModal.Footer>
                </SettingsModal>
            </div>
            {addingBots ? (
                <AddBotsWindow
                    team={s.dash}
                    mode="team"
                    exclude={added.map((x) => x.name)}
                    onClose={() => setAddingBots(false)}
                    onMake={() => {
                        setAddingBots(false);
                        go({ create: { making: "bot", from: "team" } });
                    }}
                    onAdd={(names) => {
                        setAdded(
                            added.concat(
                                names.map((name) => ({
                                    name,
                                    initials: name.slice(0, 2),
                                    role: "Not in the workflow",
                                }))
                            )
                        );
                        setAddingBots(false);
                    }}
                />
            ) : null}
        </Overlay>
    );
}
