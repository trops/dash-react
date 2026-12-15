import React, { useState } from "react";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { Sidebar } from "../../Common/Composites/Sidebar";
import { ListRow } from "../../Common/Composites/ListRow";
import { PanelHeader } from "../../Common/Composites/PanelHeader";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { Field } from "../../Common/Composites/Field";
import { ChatAvatar } from "../../Common/Composites/Chat";
import { Card } from "../../Common/Card";
import { AlertBanner } from "../../Common/AlertBanner";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { InputText } from "../../Common/Input/InputText";
import { SelectInput } from "../../Common/Input/SelectInput";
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

function SwitchRow({ label, on = true }) {
    const [v, setV] = useState(on);
    return (
        <ListRow
            className="rounded-none"
            title={label}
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

function General({ dash }) {
    return (
        <div style={col({ gap: 16, maxWidth: 640 })}>
            <Field label="Name">
                <InputText ariaLabel="Name" value={dash} onChange={() => {}} />
            </Field>
            <Field label="Folder">
                <SelectInput
                    ariaLabel="Folder"
                    value="none"
                    onChange={() => {}}
                    options={[
                        { value: "none", label: "Not in a folder" },
                        { value: "work", label: "Work" },
                    ]}
                />
            </Field>
            <Field label="Theme">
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
                <SwitchRow label="Scrollable" on={false} />
                <SwitchRow label="Pinned sidebar" />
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
                className={`rounded-none border-t ${t.hairline}`}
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
                            className={`rounded-none border-b ${t.hairline}`}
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
                                    title={`+ Connect a ${svc.service} account`}
                                    onClick={() => setConnecting(svc.service)}
                                />
                            </Changed>
                        }
                    />
                    <div style={{ ...col({ gap: 12 }), padding: 16 }}>
                        <Changed n="34" block>
                            <Field label="This dashboard uses">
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

function Wiring({ dash }) {
    const summary = dash === "Inbox summary";
    const events = summary
        ? [["Mail summarizer › Completed", "Bot"]]
        : [
              ["ticketSelected", "Open tickets"],
              ["prSelected", "Pull requests"],
              ["jobFinished", "Fix DASH bugs"],
          ];
    const listeners = summary
        ? [["Unread email summary", true]]
        : [
              ["Pull requests", true],
              ["Fix DASH bugs (starts a job)", true],
              ["Runs this week", false],
          ];
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
                gap: 16,
            }}
        >
            <Card variant="outline" title="When this happens" padding="p-2">
                {events.map(([ev, from], i) => (
                    <ListRow
                        key={ev}
                        title={ev}
                        meta={`from ${from}`}
                        chosen={i === 0}
                        onClick={() => {}}
                    />
                ))}
            </Card>
            <Card variant="outline" title="Tell these" padding="p-2">
                {listeners.map(([name, on]) => (
                    <ListRow
                        key={name}
                        title={name}
                        leading={
                            <Checkbox
                                checked={on}
                                onChange={() => {}}
                                ariaLabel={name}
                            />
                        }
                    />
                ))}
            </Card>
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

/** The team's bots as profile tiles: avatar, then name and place, centred. */
function BotGrid({ bots, onOpen }) {
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: 12,
            }}
        >
            {bots.map((b) => (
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
            ))}
        </div>
    );
}

/** Call 1: the team's settings live here (A), or some stay on the Workflow (B). */
function Team({ dash, go, call1, added = [], onAddBots }) {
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
    const [skills, setSkills] = useState(() =>
        ["dash-repo-map", "code-review-checklist", "jira-labels"].map(
            (name, i) => ({ name, on: !isNew && i < 2 })
        )
    );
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
            <Card variant="outline" title="Shared values" padding="px-4 py-3">
                <div style={col({ gap: 12 })}>
                    <Field label="Work folder">
                        <div style={row({ gap: 8 })}>
                            <InputText
                                ariaLabel="Work folder"
                                value={isNew ? "" : "~/Code/dash"}
                                placeholder="None"
                                onChange={() => {}}
                                className="flex-1"
                            />
                            <Button2 title="Choose…" />
                        </div>
                        {isNew ? null : (
                            <Changed n="W1" block>
                                <AlertBanner
                                    variant="warning"
                                    size="compact"
                                    quiet
                                    animate={false}
                                    message="Probe also works in ~/Code/dash. If both teams run a job at the same time, they can overwrite each other's changes."
                                />
                            </Changed>
                        )}
                    </Field>
                    {
                        <Field label="Repos">
                            <div style={row({ gap: 8, flexWrap: "wrap" })}>
                                {(isNew
                                    ? []
                                    : [
                                          "dash-core",
                                          "dash-electron",
                                          "dash-react",
                                      ]
                                ).map((r) => (
                                    <StatusBadge
                                        key={r}
                                        dot={false}
                                        state="neutral"
                                    >
                                        {r}
                                    </StatusBadge>
                                ))}
                                <Button3 size="sm" title="Add" />
                            </div>
                        </Field>
                    }
                    <Changed n="52" block>
                        <div style={col({ gap: 12 })}>
                            {[
                                ["Base branch", "master"],
                                ["Tracker", "Jira · DASH"],
                            ].map(([label, value]) => (
                                <Field key={label} label={label}>
                                    <InputText
                                        ariaLabel={label}
                                        value={isNew ? "" : value}
                                        placeholder="None"
                                        onChange={() => {}}
                                    />
                                </Field>
                            ))}
                        </div>
                    </Changed>
                    <div>
                        <Button3 size="sm" title="Show how bots use it" />
                    </div>
                </div>
            </Card>
            <Card
                variant="outline"
                title="Team skills"
                padding="px-4 py-3"
                actions={
                    <Changed n="53">
                        <MenuButton
                            title="+ Add a skill"
                            items={[
                                "ticket-sizing",
                                "writing-tests",
                                "summaries",
                            ]
                                .filter(
                                    (k) => !skills.some((x) => x.name === k)
                                )
                                .map((k) => [
                                    k,
                                    () =>
                                        setSkills(
                                            skills.concat({ name: k, on: true })
                                        ),
                                ])}
                        />
                    </Changed>
                }
            >
                {skills.map((k) => (
                    <ListRow
                        key={k.name}
                        title={k.name}
                        leading={
                            <Checkbox
                                checked={k.on}
                                onChange={() =>
                                    setSkills(
                                        skills.map((x) =>
                                            x === k ? { ...x, on: !x.on } : x
                                        )
                                    )
                                }
                                ariaLabel={k.name}
                            />
                        }
                        control={
                            <Changed n="53">
                                <ButtonIcon3
                                    icon="xmark"
                                    size="sm"
                                    ariaLabel={`Remove ${k.name} from the team`}
                                    onClick={() =>
                                        setSkills(skills.filter((x) => x !== k))
                                    }
                                />
                            </Changed>
                        }
                    />
                ))}
            </Card>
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
            <Card variant="outline" title="Budget" padding="px-4 py-3">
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
        </div>
    );
}

export function DashboardSettingsScreen({
    s,
    go,
    call1 = "A",
    initialPage = "general",
}) {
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
                onAddBots={() => setAddingBots(true)}
            />
        ),
    }[page];
    return (
        <Overlay>
            <div
                style={{
                    width: "min(1160px, calc(100% - 32px))",
                    height: 844,
                    margin: "0 auto",
                }}
            >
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
                    <SettingsModal.Footer>
                        <Button2
                            title="Discard"
                            onClick={() => go({ overlay: null })}
                        />
                        <Button
                            title="Save"
                            onClick={() => go({ overlay: null })}
                        />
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
