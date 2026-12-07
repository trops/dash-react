import React, { useState } from "react";
import { SettingsModal } from "../Common/Composites/SettingsModal";
import { Sidebar } from "../Common/Composites/Sidebar";
import { ListRow } from "../Common/Composites/ListRow";
import { DataList } from "../Common/Composites/DataList";
import { ChatAvatar } from "../Common/Composites/Chat";
import { StatusBadge } from "../Common/Composites/StatusBadge";
import { AlertBanner } from "../Common/AlertBanner";
import { Card } from "../Common/Card";
import { Button, Button2, Button3 } from "../Common/Button";
import { ButtonIcon3 } from "../Common/ButtonIcon";
import { SegmentedControl } from "../Common/SegmentedControl";
import { SearchInput } from "../Common/Input/SearchInput";
import { SelectInput } from "../Common/Input/SelectInput";
import { InputText } from "../Common/Input/InputText";
import { TextArea } from "../Common/Input/TextArea";
import { Checkbox } from "../Common/Input/Checkbox";
import { Switch } from "../Common/Input/Switch";
import { SectionLabel } from "../Common/Text/SectionLabel";
import { SubHeading } from "../Common/Text/Heading";
import { useDashTokens } from "../Hooks/useDashTokens";

/**
 * The parts the Bot settings and Add bot screens share (DASH-280), composed
 * only from dash-react components. Plain divs lay things out; colors come
 * from the Aurora tokens. Not a component of the library: the screen
 * stories' building blocks.
 */

// ---- Layout --------------------------------------------------------------

/**
 * The settings window the mockups draw: 1160 × 844, centred, 28px from the
 * top (the story frame adds 20). Title bar, a menu of groups, the page, and
 * a footer that spans the window.
 */
export function BotWindow({
    titleBar,
    groups,
    page,
    setPage,
    attention = {},
    search = false,
    deleteLabel = null,
    note = null,
    actions = null,
    children,
}) {
    const [query, setQuery] = useState("");
    const match = (s) => s.toLowerCase().includes(query.toLowerCase());
    return (
        <div
            style={{
                width: "min(1160px, calc(100% - 32px))",
                height: 844,
                margin: "8px auto",
            }}
        >
            <SettingsModal inline>
                {titleBar}
                <Sidebar width="w-[260px]">
                    {search ? (
                        <Sidebar.Header className="pb-0">
                            <SearchInput
                                value={query}
                                onChange={setQuery}
                                placeholder="Find a setting, e.g. shell"
                                ariaLabel="Find a setting"
                            />
                        </Sidebar.Header>
                    ) : null}
                    <Sidebar.Content className="px-3">
                        {groups.map((g) => {
                            const items = g.items.filter(([, label]) =>
                                match(label)
                            );
                            if (items.length === 0) return null;
                            return (
                                <Sidebar.Group
                                    key={g.label}
                                    label={g.label}
                                    // The mockup's items sit 2px apart.
                                    className="space-y-[2px]"
                                >
                                    {items.map(([key, label]) => (
                                        <Sidebar.Item
                                            key={key}
                                            active={key === page}
                                            attention={!!attention[key]}
                                            onClick={() => setPage(key)}
                                        >
                                            {label}
                                        </Sidebar.Item>
                                    ))}
                                </Sidebar.Group>
                            );
                        })}
                    </Sidebar.Content>
                    {deleteLabel ? (
                        <Sidebar.Footer border={false} className="px-3 pb-3">
                            <Sidebar.Item danger onClick={() => {}}>
                                {deleteLabel}
                            </Sidebar.Item>
                        </Sidebar.Footer>
                    ) : null}
                </Sidebar>
                <SettingsModal.Body padding="px-[26px] py-[22px]">
                    <div className="flex flex-col gap-3">{children}</div>
                </SettingsModal.Body>
                <SettingsModal.Footer note={note}>
                    {actions}
                </SettingsModal.Footer>
            </SettingsModal>
        </div>
    );
}

/** The bot's initials on its color, or a dashed + for a new bot. */
export function BotAvatar({ initials = null }) {
    return initials ? (
        <ChatAvatar color="amber" size="lg">
            {initials}
        </ChatAvatar>
    ) : (
        <ChatAvatar variant="empty" size="lg">
            +
        </ChatAvatar>
    );
}

/** The page heading and the two "what / when" boxes under it. */
export function PageHead({ title, what, when }) {
    const t = useDashTokens();
    const box = (label, text) => (
        <Card variant="outline" padding="px-3 py-2.5" className="flex-1">
            <div className="flex flex-col gap-1">
                <SectionLabel variant="sans" weight="semibold">
                    {label}
                </SectionLabel>
                <span className={`text-sm ${t.text}`}>{text}</span>
            </div>
        </Card>
    );
    return (
        <>
            <SubHeading as="h1" title={title} padding={false} />
            <div className="grid grid-cols-2 gap-3">
                {box("What this is", what)}
                {box("When you'd change it", when)}
            </div>
        </>
    );
}

/**
 * A label over its control, with an optional hint line: above the control,
 * or under it with `hintBelow`.
 */
export function Field({
    label = null,
    hint = null,
    hintBelow = false,
    children,
}) {
    const t = useDashTokens();
    const hintEl = hint ? (
        <span className={`text-sm ${t.muted}`}>{hint}</span>
    ) : null;
    return (
        <div className="flex flex-col gap-1.5">
            {label ? (
                <span className={`text-sm font-semibold ${t.text}`}>
                    {label}
                </span>
            ) : null}
            {hintBelow ? null : hintEl}
            {children}
            {hintBelow ? hintEl : null}
        </div>
    );
}

/** A section heading inside a bordered list, with an optional action. */
function ListHead({ label, action = null, first = false }) {
    const t = useDashTokens();
    return (
        <div
            className={`flex items-center justify-between px-3 pt-2.5 pb-1 ${first ? "" : `border-t ${t.hairline}`}`}
        >
            <SectionLabel variant="sans" weight="semibold">
                {label}
            </SectionLabel>
            {action}
        </div>
    );
}

/**
 * One bordered list (rule 4: one list, chosen on top), split into labelled
 * sections, with no scroll of its own (rule 6): past `initialCount` rows a
 * "Show N more" button shows the rest; a search shows every match.
 */
export function OneList({
    sections,
    renderRow,
    initialCount = Infinity,
    showAll = false,
    onShowAll = () => {},
    testId,
}) {
    const t = useDashTokens();
    let shown = 0;
    let hidden = 0;
    const parts = sections
        .filter((s) => s.items.length > 0)
        .map((s, si) => {
            const rows = [];
            s.items.forEach((item) => {
                if (showAll || shown < initialCount) {
                    rows.push(item);
                    shown += 1;
                } else {
                    hidden += 1;
                }
            });
            return { ...s, rows, first: si === 0 };
        })
        .filter((s) => s.rows.length > 0);
    return (
        <>
            <Card
                variant="outline"
                padding="p-0"
                className="overflow-hidden"
                testId={testId}
            >
                {parts.map((s) => (
                    <div key={s.label} role="group" aria-label={s.label}>
                        <ListHead
                            label={s.label}
                            action={s.action}
                            first={s.first}
                        />
                        {s.rows.map((item, i) => (
                            <div
                                key={item.key}
                                className={i ? `border-t ${t.hairline}` : ""}
                            >
                                {renderRow(item)}
                            </div>
                        ))}
                    </div>
                ))}
            </Card>
            {hidden > 0 ? (
                <div>
                    <Button3
                        title={`Show ${hidden} more`}
                        size="sm"
                        onClick={onShowAll}
                    />
                </div>
            ) : null}
        </>
    );
}

/** "Clear all": a ghost Button3 in the accent text color (a link look). */
function ClearAll({ onClick }) {
    const t = useDashTokens();
    return (
        <Button3
            title="Clear all"
            size="xs"
            padding="px-1.5 py-0"
            className={t.accent}
            onClick={onClick}
        />
    );
}
const clearAll = (onClick) => <ClearAll onClick={onClick} />;

// Fields in the page are 36px with 14px text (the mockup's `.input`).
const SEARCH = "h-9 py-0 text-sm";
const SELECT_PAD = "px-2.5 py-[7px] text-sm leading-5";

const bold = (text) => <span className="font-semibold">{text}</span>;

// ---- Skills --------------------------------------------------------------

/**
 * [key, name, what it does, used by, tokens, loads when, from, preview lines]
 */
export const SKILL_LIBRARY = [
    {
        key: "size",
        name: "Ticket sizing",
        long: "Sizes work S, M or L from scope and risk.",
        by: "2 bots",
        tok: 900,
    },
    {
        key: "map",
        name: "Dash repo map",
        long: "A map of the Dash repos: what lives where, the main entry points, and which tests cover what.",
        when: "A task touches code in dash-core, dash-electron or dash-react",
        by: "Planner, Coder, Reviewer",
        src: "Dash registry · v1.3",
        tok: 2400,
        more: 140,
        preview:
            "# Dash repo map\n\n- dash-core: shared logic, widget runtime, jobs\n- dash-electron: the app shell, IPC, updates\n- dash-react: UI components and Storybook\nTests: npm test in each repo; e2e in dash-electron.",
    },
    {
        key: "label",
        name: "Jira labels",
        long: "Which label fits.",
        by: "1 bot",
        tok: 600,
    },
    {
        key: "dup",
        name: "Spot duplicates",
        long: "Searches open and recent tickets for the same problem before work starts, and links duplicates instead of filing new work.",
        when: "A new ticket arrives",
        by: "No bots yet",
        src: "Dash registry · v1.0",
        tok: 1100,
        preview:
            "# Spot duplicates\n\n1. Search tickets from the last 90 days with the same component.\n2. Compare the steps to reproduce, not just the title.\n3. If it matches, link it and stop.",
    },
    {
        key: "tests",
        name: "Writing tests",
        long: "How to write focused tests for a change and where they live.",
        by: "2 bots",
        tok: 1300,
    },
    {
        key: "review",
        name: "Code review checklist",
        long: "What to check in a PR, in order of risk.",
        by: "1 bot",
        tok: 1500,
    },
    {
        key: "sum",
        name: "Summaries",
        long: "Writes short, plain summaries with a link to the source.",
        by: "1 bot",
        tok: 500,
    },
    {
        key: "rel",
        name: "Release notes",
        long: "Groups merged PRs by ticket.",
        by: "1 bot",
        tok: 800,
    },
    {
        key: "sec",
        name: "Security review",
        long: "Checks a change for leaked secrets, risky new packages and unsafe shell or file access.",
        when: "A change adds a package, touches config, or runs commands",
        by: "No bots yet",
        src: "Dash registry · v2.1",
        tok: 1700,
        more: 60,
        preview:
            "# Security review\n\n- No tokens, keys or .env values in the diff.\n- New packages: check age, downloads and install scripts.\n- Shell and file access must stay inside the workspace.",
    },
];

/**
 * What a skill row shows when it's opened (rule 5: details on expand).
 * `compact` (Add bot) shows only what it does, when it loads, its size and
 * who uses it.
 */
function SkillDetails({ skill, full, onFull, compact = false }) {
    const t = useDashTokens();
    const text = skill.preview || `# ${skill.name}\n\n${skill.long}`;
    const lines = text.split("\n");
    const total = lines.length + (skill.more || 0);
    const cut = total > 6 && !full;
    const item = (label, value) => (
        <DataList.Item
            label={label}
            value={value}
            align="start"
            labelWidth="w-28"
            padding="py-0.5"
            divider={false}
        />
    );
    return (
        <div className="flex flex-col items-start gap-2.5">
            <DataList className="w-full">
                {item("What it does", skill.long)}
                {item(
                    "Loads when",
                    skill.when || `A task mentions ${skill.name.toLowerCase()}`
                )}
                {item(
                    "Size",
                    `About ${skill.tok.toLocaleString("en-US")} tokens when loaded`
                )}
                {item("Used by", skill.by)}
                {compact ? null : item("From", skill.src || "Your library")}
            </DataList>
            {compact ? null : (
                <>
                    <Card
                        variant="outline"
                        padding="px-2.5 py-2"
                        className="w-full"
                    >
                        {/* While the skill is cut short its last lines fade
                            out (the mockup's `.skfade`). */}
                        <pre
                            className={`m-0 font-mono text-sm leading-[17px] whitespace-pre-wrap ${t.text} ${cut ? "[mask-image:linear-gradient(#000_55%,transparent)]" : ""}`}
                        >
                            {(full ? lines : lines.slice(0, 6)).join("\n")}
                        </pre>
                    </Card>
                    {total > 6 ? (
                        <Button3
                            size="sm"
                            title={
                                full
                                    ? "Show less"
                                    : `Show the whole skill (${total} lines)`
                            }
                            onClick={onFull}
                        />
                    ) : null}
                </>
            )}
        </div>
    );
}

/**
 * Skills: one list, attached skills on top, each row a checkbox, the name,
 * an "Always load" Switch (label first) and the expand arrow.
 */
export function SkillsSection({
    bot = "Triage",
    library = SKILL_LIBRARY,
    initial = { size: true },
    initialAlways = {},
    initialOpen = "",
    initialCount = 6,
    showCost = true,
    // Add bot: details without the source, the preview or "Show the whole".
    compactDetails = false,
}) {
    const t = useDashTokens();
    const [on, setOn] = useState(initial);
    const [al, setAl] = useState(initialAlways);
    const [open, setOpen] = useState(initialOpen);
    const [full, setFull] = useState("");
    const [query, setQuery] = useState("");
    const [all, setAll] = useState(false);
    const hits = library.filter((s) =>
        s.name.toLowerCase().includes(query.toLowerCase())
    );
    const chosen = hits.filter((s) => on[s.key]);
    const rest = hits.filter((s) => !on[s.key]);
    const attached = library.filter((s) => on[s.key]);
    const cost = attached
        .filter((s) => al[s.key])
        .reduce((a, s) => a + s.tok, 0);

    const row = (s) => (
        <ListRow
            size="lg"
            testId={`skill-${s.key}`}
            className="rounded-none"
            chosen={!!on[s.key]}
            leading={
                <Checkbox
                    checked={!!on[s.key]}
                    onChange={(v) => {
                        setOn({ ...on, [s.key]: v });
                        setOpen("");
                    }}
                    ariaLabel={`Attach ${s.name}`}
                />
            }
            title={bold(s.name)}
            control={
                on[s.key] ? (
                    <Switch
                        size="xs"
                        labelPosition="start"
                        label="Always load"
                        checked={!!al[s.key]}
                        onChange={(v) => setAl({ ...al, [s.key]: v })}
                    />
                ) : null
            }
            expanded={open === s.key}
            onToggle={(next) => setOpen(next ? s.key : "")}
            expandLabel={`Show ${s.name}`}
            details={
                <SkillDetails
                    skill={s}
                    full={full === s.key}
                    onFull={() => setFull(full === s.key ? "" : s.key)}
                    compact={compactDetails}
                />
            }
        />
    );

    return (
        <Field
            hint={
                <>
                    <span className={`font-semibold ${t.text}`}>
                        {attached.length} of {library.length} attached
                    </span>{" "}
                    · Always load puts a skill in every run&apos;s prompt.
                    {showCost && cost
                        ? ` Always loaded: about ${cost.toLocaleString("en-US")} tokens on every run.`
                        : ""}
                </>
            }
        >
            <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Find a skill"
                ariaLabel="Find a skill"
                inputClassName={SEARCH}
            />
            <OneList
                testId="skills-list"
                initialCount={initialCount}
                showAll={all || query !== ""}
                onShowAll={() => setAll(true)}
                renderRow={row}
                sections={[
                    {
                        label: `Attached to ${bot}`,
                        items: chosen,
                        action: clearAll(() => {
                            setOn({});
                            setAl({});
                        }),
                    },
                    { label: "Your library", items: rest },
                ]}
            />
            <div>
                <Button3
                    size="sm"
                    title="+ New skill: describe it and the lead drafts it"
                    onClick={() => {}}
                />
            </div>
        </Field>
    );
}

// ---- Tools and permissions -----------------------------------------------

// A tool "changes things" when its name starts with a write verb.
const WRITES =
    /^(create|update|delete|move|transition|comment|post|send|push|merge|set|turn|run|trigger|lock|unlock|arm|disarm|toggle|draft|write|add|close|reopen|assign|label|resolve|publish)/;
const writes = (tool) => WRITES.test(tool);

export const TOOL_GROUPS = {
    Jira: [
        [
            "Tickets",
            [
                "search_issues",
                "get_issue",
                "list_comments",
                "create_issue",
                "update_issue",
                "transition_issue",
                "comment_issue",
                "assign_issue",
            ],
        ],
        ["Projects", ["list_projects", "get_project"]],
    ],
    GitHub: [
        ["Code", ["read_file", "search_code", "list_branches", "push_branch"]],
        [
            "Pull requests",
            [
                "list_prs",
                "get_pr",
                "get_diff",
                "comment_pr",
                "create_pr",
                "merge_pr",
            ],
        ],
        ["CI", ["list_runs", "get_run_log", "rerun_job"]],
    ],
    Slack: [
        [
            "Messages",
            ["search_messages", "read_channel", "post_message", "reply_thread"],
        ],
    ],
    Gmail: [
        [
            "Mail",
            [
                "search_mail",
                "read_thread",
                "draft_reply",
                "send_mail",
                "label_thread",
            ],
        ],
    ],
    Obsidian: [
        ["Notes", ["search_notes", "read_note", "create_note", "update_note"]],
    ],
    Dash: [
        ["Events", ["publish_event", "list_events"]],
        ["Widgets", ["update_widget", "read_widget"]],
    ],
    "Home Assistant": [
        [
            "Lights",
            [
                "list_lights",
                "get_light",
                "turn_on_light",
                "turn_off_light",
                "set_brightness",
                "set_color",
                "set_color_temp",
                "toggle_light",
                "list_light_groups",
                "get_light_group",
                "set_light_group",
                "turn_off_all_lights",
            ],
        ],
        [
            "Climate",
            [
                "list_thermostats",
                "get_thermostat",
                "set_temperature",
                "set_hvac_mode",
                "set_fan_mode",
                "set_humidity",
                "get_climate_history",
                "set_preset",
            ],
        ],
        [
            "Media",
            [
                "list_media_players",
                "get_media_player",
                "play_media",
                "pause_media",
                "stop_media",
                "next_track",
                "previous_track",
                "set_volume",
                "mute_media",
                "set_source",
                "list_sources",
                "get_now_playing",
                "turn_on_media",
                "turn_off_media",
            ],
        ],
        [
            "Sensors",
            [
                "list_sensors",
                "get_sensor",
                "get_sensor_history",
                "list_binary_sensors",
                "get_binary_sensor",
                "get_temperature",
                "get_humidity",
                "get_power_usage",
                "get_energy_today",
                "get_air_quality",
                "get_motion",
                "get_door_state",
                "get_window_state",
                "get_battery_levels",
                "get_weather",
                "get_forecast",
                "get_sun",
                "get_presence",
            ],
        ],
        [
            "Automations",
            [
                "list_automations",
                "get_automation",
                "trigger_automation",
                "turn_on_automation",
                "turn_off_automation",
                "create_automation",
                "update_automation",
                "delete_automation",
                "get_automation_trace",
                "list_blueprints",
            ],
        ],
        [
            "Scenes",
            [
                "list_scenes",
                "get_scene",
                "run_scene",
                "create_scene",
                "update_scene",
                "delete_scene",
            ],
        ],
        [
            "Locks and alarm",
            [
                "list_locks",
                "lock_door",
                "unlock_door",
                "arm_alarm",
                "disarm_alarm",
            ],
        ],
        ["System", ["get_config", "list_areas", "list_devices", "get_logbook"]],
    ],
};

const IN_DASH = [
    "Dash",
    "Jira",
    "GitHub",
    "Home Assistant",
    "Slack",
    "Gmail",
    "Obsidian",
];

// Services that aren't in Dash yet: [name, tools it adds, sign-in, from].
const REGISTRY = [
    [
        "Linear",
        "search issues, create issue, update status",
        "Linear account (OAuth)",
        "Linear · official",
    ],
    [
        "Sentry",
        "list issues, get event, resolve",
        "Sentry token",
        "Sentry · official",
    ],
    [
        "Notion",
        "search, read page, append block",
        "Notion account (OAuth)",
        "Notion · official",
    ],
    [
        "Postgres",
        "run read-only SQL, list tables",
        "Connection string",
        "Community · 4.2k installs",
    ],
];

export const TRIAGE_TOOLS = {
    Jira: [
        "search_issues",
        "get_issue",
        "list_comments",
        "transition_issue",
        "comment_issue",
        "list_projects",
        "get_project",
    ],
    GitHub: [
        "read_file",
        "search_code",
        "list_branches",
        "list_prs",
        "get_pr",
        "get_diff",
        "list_runs",
        "get_run_log",
    ],
};

/** A service's tool groups: tri-state group checkboxes, presets, search. */
function ToolPicker({ service, has, setHas }) {
    const t = useDashTokens();
    const groups = TOOL_GROUPS[service] || [["Tools", ["read", "write"]]];
    const all = groups.flatMap(([, tools]) => tools);
    const [query, setQuery] = useState("");
    const [openGroups, setOpenGroups] = useState({});
    const flip = (tool) =>
        setHas(
            has.includes(tool) ? has.filter((x) => x !== tool) : [...has, tool]
        );
    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
                <SearchInput
                    className="flex-1"
                    value={query}
                    onChange={setQuery}
                    placeholder={`Find one of ${all.length} tools`}
                    ariaLabel={`Find a ${service} tool`}
                    inputClassName={SEARCH}
                />
                <Button2
                    size="sm"
                    title="Read-only"
                    onClick={() => setHas(all.filter((x) => !writes(x)))}
                />
                <Button2 size="sm" title="All" onClick={() => setHas(all)} />
                <Button3 size="sm" title="None" onClick={() => setHas([])} />
            </div>
            {groups.map(([name, tools]) => {
                const q = query.toLowerCase();
                const hits = tools.filter((x) => x.toLowerCase().includes(q));
                if (hits.length === 0) return null;
                const n = tools.filter((x) => has.includes(x)).length;
                const key = `${service}/${name}`;
                const open =
                    query !== "" ||
                    (openGroups[key] !== undefined
                        ? openGroups[key]
                        : all.length <= 12);
                return (
                    <div key={name} className={`border-t ${t.hairline}`}>
                        <div>
                            {/* Flush with the picker's edges, as the
                                mockup's 33px group rows are. */}
                            <ListRow
                                flush
                                size="sm"
                                className="rounded-none"
                                leading={
                                    <Checkbox
                                        checked={n === tools.length}
                                        indeterminate={
                                            n > 0 && n < tools.length
                                        }
                                        onChange={() =>
                                            setHas(
                                                n === tools.length
                                                    ? has.filter(
                                                          (x) =>
                                                              !tools.includes(x)
                                                      )
                                                    : [
                                                          ...has,
                                                          ...tools.filter(
                                                              (x) =>
                                                                  !has.includes(
                                                                      x
                                                                  )
                                                          ),
                                                      ]
                                            )
                                        }
                                        ariaLabel={`All ${name} tools`}
                                    />
                                }
                                title={
                                    <>
                                        {bold(name)}
                                        <span
                                            className={`font-normal ${t.muted}`}
                                        >
                                            {" "}
                                            · {n} of {tools.length} on
                                        </span>
                                    </>
                                }
                                control={
                                    tools.some(writes) ? (
                                        <StatusBadge
                                            dot={false}
                                            variant="outline"
                                            state="warning"
                                            label="changes things"
                                        />
                                    ) : null
                                }
                                expanded={open}
                                onToggle={(next) =>
                                    setOpenGroups({
                                        ...openGroups,
                                        [key]: next,
                                    })
                                }
                                expandLabel={`Show ${name} tools`}
                            />
                        </div>
                        {open ? (
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-x-3 gap-y-1 pb-2 pl-[26px]">
                                {hits.map((tool) => (
                                    <div
                                        key={tool}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <Checkbox
                                            checked={has.includes(tool)}
                                            onChange={() => flip(tool)}
                                            label={tool}
                                        />
                                        {writes(tool) ? (
                                            <StatusBadge
                                                dot={false}
                                                variant="outline"
                                                state="warning"
                                                label="changes"
                                            />
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        ) : null}
                    </div>
                );
            })}
            <span className={`text-sm ${t.muted}`}>
                Tools that change things still follow the ask rule above.
            </span>
        </div>
    );
}

/**
 * Tools and permissions: the ask level as a SegmentedControl, then the
 * services as one list (used on top). A service in Dash expands into its
 * tool groups; one that isn't says what connecting it adds.
 */
export function ToolsSection({
    bot = "Triage",
    initialTools = TRIAGE_TOOLS,
    initialOpen = "",
    initialAsk = "writes",
    initialCount = 8,
    // Add bot asks more briefly: "When it wants…", no hints.
    askLabel = null,
    hints = true,
}) {
    const t = useDashTokens();
    const [ask, setAsk] = useState(initialAsk);
    const [tools, setTools] = useState(initialTools);
    const [open, setOpen] = useState(initialOpen);
    const [signing, setSigning] = useState("");
    const [added, setAdded] = useState([]);
    const [query, setQuery] = useState("");
    const [all, setAll] = useState(false);
    const allOf = (n) =>
        (TOOL_GROUPS[n] || [["Tools", ["read", "write"]]]).flatMap(
            ([, x]) => x
        );
    const hasOf = (n) => (tools[n] || []).filter((x) => allOf(n).includes(x));
    const hit = (n) => n.toLowerCase().includes(query.toLowerCase());
    const inDash = [...IN_DASH, ...added].filter(hit);
    const used = inDash.filter((n) => hasOf(n).length > 0);
    const unused = inDash.filter((n) => hasOf(n).length === 0);
    const notIn = REGISTRY.filter(([n]) => !added.includes(n) && hit(n));
    const setHas = (n) => (list) => setTools({ ...tools, [n]: list });

    const row = (item) => {
        const n = item.key;
        if (item.out) {
            const [, adds, auth, src] = item.out;
            return (
                <ListRow
                    size="lg"
                    className="rounded-none"
                    title={bold(n)}
                    control={
                        <Button2
                            size="sm"
                            title="Connect"
                            ariaLabel={`Connect ${n}`}
                            onClick={() => setSigning(n)}
                        />
                    }
                    expanded={open === n || signing === n}
                    onToggle={(next) => setOpen(next ? n : "")}
                    expandLabel={`Show ${n}`}
                    details={
                        signing === n ? (
                            <AlertBanner
                                quiet
                                showIcon={false}
                                animate={false}
                                variant="info"
                                title={`Sign in to ${n}`}
                            >
                                <div className="flex flex-col gap-2">
                                    <span>
                                        Dash opens {n}&apos;s own sign-in page
                                        in your browser. Sign in there, then
                                        come back: {bot} gets read access to
                                        start.
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            title="I've signed in"
                                            onClick={() => {
                                                setAdded([...added, n]);
                                                setTools({
                                                    ...tools,
                                                    [n]: ["read"],
                                                });
                                                setSigning("");
                                            }}
                                        />
                                        <Button3
                                            size="sm"
                                            title="Cancel"
                                            onClick={() => setSigning("")}
                                        />
                                    </div>
                                </div>
                            </AlertBanner>
                        ) : (
                            <DataList>
                                {[
                                    ["Tools it adds", adds],
                                    ["Sign-in", auth],
                                    ["From", src],
                                ].map(([label, value]) => (
                                    <DataList.Item
                                        key={label}
                                        label={label}
                                        value={value}
                                        align="start"
                                        labelWidth="w-28"
                                        padding="py-0.5"
                                        divider={false}
                                    />
                                ))}
                            </DataList>
                        )
                    }
                />
            );
        }
        const has = hasOf(n);
        const total = allOf(n).length;
        const on = has.length > 0;
        return (
            <ListRow
                size="lg"
                testId={`service-${n}`}
                className="rounded-none"
                chosen={on}
                leading={
                    <Checkbox
                        checked={on}
                        onChange={() =>
                            setHas(n)(
                                on ? [] : allOf(n).filter((x) => !writes(x))
                            )
                        }
                        ariaLabel={`Use ${n}`}
                    />
                }
                title={bold(n)}
                control={
                    <span className={`text-sm ${on ? t.accent : t.muted}`}>
                        {on
                            ? `${has.length} of ${total} tools`
                            : `${total} tools`}
                    </span>
                }
                expanded={open === n}
                onToggle={(next) => setOpen(next ? n : "")}
                expandLabel={`Show ${n} tools`}
                details={
                    <ToolPicker service={n} has={has} setHas={setHas(n)} />
                }
            />
        );
    };

    return (
        <>
            <Field
                label={askLabel || `When ${bot} wants to change something`}
                hint={
                    hints
                        ? "Writes: editing files, moving tickets, commenting, pushing."
                        : null
                }
                hintBelow
            >
                <div className="flex">
                    <SegmentedControl
                        size="compact"
                        ariaLabel={
                            askLabel || `When ${bot} wants to change something`
                        }
                        value={ask}
                        onChange={setAsk}
                        options={[
                            { value: "all", label: "Ask me every time" },
                            { value: "writes", label: "Ask before writes" },
                            { value: "none", label: "Don't ask" },
                        ]}
                    />
                </div>
            </Field>
            <Field
                label="Services"
                hint={
                    hints
                        ? `${used.length} in use · Which projects and repos comes from the dashboard brief.`
                        : `${used.length} in use`
                }
            >
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder="Find a service"
                    ariaLabel="Find a service"
                    inputClassName={SEARCH}
                />
                <OneList
                    testId="services-list"
                    initialCount={initialCount}
                    showAll={all || query !== ""}
                    onShowAll={() => setAll(true)}
                    renderRow={row}
                    sections={[
                        {
                            label: `${bot} uses`,
                            items: used.map((key) => ({ key })),
                            action: clearAll(() => setTools({})),
                        },
                        {
                            label: "Also in Dash",
                            items: unused.map((key) => ({ key })),
                        },
                        {
                            label: "Not in Dash yet · connect to install",
                            items: notIn.map((out) => ({ key: out[0], out })),
                        },
                    ]}
                />
                <div>
                    <Button3
                        size="sm"
                        title="+ Add your own MCP server (URL or command)"
                        onClick={() => {}}
                    />
                </div>
            </Field>
        </>
    );
}

// ---- Commands ------------------------------------------------------------

/** Commands it may run without asking: removable rows, an add box, presets. */
export function CommandsSection({
    hint,
    initial = ["npm test", "git status", "git diff"],
    common = ["npm run lint", "git log", "ls"],
}) {
    const t = useDashTokens();
    const [cmds, setCmds] = useState(initial);
    const [draft, setDraft] = useState("");
    const add = (c) => {
        const v = c.trim();
        if (v && !cmds.includes(v)) setCmds([...cmds, v]);
        setDraft("");
    };
    return (
        <Field hint={hint}>
            <Card variant="outline" padding="p-0" className="overflow-hidden">
                {cmds.length === 0 ? (
                    <div className="px-3 py-2.5">
                        <span className={`text-sm ${t.muted}`}>
                            None yet: it asks before every command.
                        </span>
                    </div>
                ) : null}
                {cmds.map((c, i) => (
                    <div key={c} className={i ? `border-t ${t.hairline}` : ""}>
                        <ListRow
                            size="lg"
                            className="rounded-none"
                            chosen
                            mono
                            title={c}
                            control={
                                <ButtonIcon3
                                    icon="xmark"
                                    ariaLabel={`Remove ${c}`}
                                    onClick={() =>
                                        setCmds(cmds.filter((x) => x !== c))
                                    }
                                    className="mr-2"
                                />
                            }
                        />
                    </div>
                ))}
            </Card>
            <div className="flex items-center gap-2">
                <InputText
                    className="flex-1"
                    inputClassName="font-mono text-sm"
                    height="h-9"
                    value={draft}
                    onChange={setDraft}
                    placeholder="Add a command, e.g. npm run build"
                    ariaLabel="Add a command"
                />
                <Button2 size="sm" title="Add" onClick={() => add(draft)} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <span className={`text-sm ${t.muted}`}>Common:</span>
                {common
                    .filter((c) => !cmds.includes(c))
                    .map((c) => (
                        <Button2
                            key={c}
                            size="sm"
                            title={`+ ${c}`}
                            onClick={() => add(c)}
                        />
                    ))}
            </div>
        </Field>
    );
}

// ---- Model ---------------------------------------------------------------

export const DEFAULT_TURNS = 40;

/**
 * Max turns: − value + in steps of 5 (5 to 200, the mockup's `.stepper`),
 * then "Dash default" when it's 40, or a button back to 40 when it isn't.
 */
export function MaxTurns({ value, onChange, min = 5, max = 200, step = 5 }) {
    const t = useDashTokens();
    const square = "w-[30px] h-[30px] text-sm";
    return (
        <Field label="Max turns per try">
            <div className="flex items-center gap-2.5">
                <Button2
                    size="sm"
                    padding="p-0"
                    className={square}
                    title="−"
                    ariaLabel="Fewer turns"
                    disabled={value <= min}
                    onClick={() => onChange(Math.max(min, value - step))}
                />
                <span
                    className={`font-mono text-sm text-center min-w-[28px] ${t.text}`}
                    aria-live="polite"
                >
                    {value}
                </span>
                <Button2
                    size="sm"
                    padding="p-0"
                    className={square}
                    title="+"
                    ariaLabel="More turns"
                    disabled={value >= max}
                    onClick={() => onChange(Math.min(max, value + step))}
                />
                {value === DEFAULT_TURNS ? (
                    <span className={`text-sm ${t.muted}`}>Dash default</span>
                ) : (
                    <Button2
                        size="sm"
                        className="ml-1.5"
                        title={`Use Dash default (${DEFAULT_TURNS})`}
                        onClick={() => onChange(DEFAULT_TURNS)}
                    />
                )}
            </div>
        </Field>
    );
}

/** Model, how much it thinks, max turns, engine. */
export function ModelSection({ initialTurns = 15 }) {
    const t = useDashTokens();
    const [model, setModel] = useState("default");
    const [think, setThink] = useState("standard");
    const [turns, setTurns] = useState(initialTurns);
    const [engine, setEngine] = useState("standard");
    return (
        <>
            <Field label="Model">
                <SelectInput
                    padding={SELECT_PAD}
                    ariaLabel="Model"
                    value={model}
                    onChange={setModel}
                    options={[
                        {
                            value: "default",
                            label: "Default (from Settings › AI models)",
                        },
                    ]}
                />
            </Field>
            <Field label="How much it thinks">
                <SelectInput
                    padding={SELECT_PAD}
                    ariaLabel="How much it thinks"
                    value={think}
                    onChange={setThink}
                    options={[
                        { value: "standard", label: "Standard" },
                        {
                            value: "brief",
                            label: "Brief: a line or two, cheapest",
                        },
                        {
                            value: "deep",
                            label: "Deep: slower, better on hard tickets",
                        },
                    ]}
                />
            </Field>
            <MaxTurns value={turns} onChange={setTurns} />
            <Field label="Engine">
                <SelectInput
                    padding={SELECT_PAD}
                    ariaLabel="Engine"
                    value={engine}
                    onChange={setEngine}
                    options={[
                        { value: "standard", label: "Standard (default)" },
                    ]}
                />
                <span className={`text-sm ${t.muted}`}>
                    Leave this unless Dash support asks you to change it.
                </span>
            </Field>
        </>
    );
}

// ---- SOUL.md -------------------------------------------------------------

export const TRIAGE_SOUL = `# Triage

You sort incoming work so the right bot gets it, ready to start.

- Read the ticket and any linked work before deciding.
- Give every item a size (S, M, L) and one label: bug, feature or chore.
- If it's unclear, ask one question instead of guessing.
- Hand off with a short summary: what, why, size, anything risky.`;

/** SOUL.md: the text, and Dash's note on it. */
export function SoulSection() {
    const [soul, setSoul] = useState(TRIAGE_SOUL);
    return (
        <>
            <TextArea
                ariaLabel="SOUL.md"
                value={soul}
                onChange={setSoul}
                rows={10}
                inputClassName="font-mono text-sm"
            />
            <AlertBanner quiet showIcon={false} animate={false} variant="info">
                Looks general. Dash warns you if this names a repo, folder or
                ticket key, and offers to move that line into the dashboard
                brief.
            </AlertBanner>
        </>
    );
}

// ---- Watch: Activity, Spending, Used in ----------------------------------

const RUNS = [
    [
        "8:25 today",
        "DASH-251",
        "Handed off",
        "success",
        "Read DASH-251 and 2 linked tickets. Sized it S (one function, tests exist). Labelled bug. Handed to Planner with a 3-line summary.",
    ],
    [
        "Yesterday 16:02",
        "DASH-247",
        "Handed off",
        "success",
        "Sized M: touches formatting in 3 places. Flagged risk: no tests for large numbers.",
    ],
    [
        "Yesterday 09:00",
        "DASH-246",
        "Skipped",
        "neutral",
        "Skipped: ticket was already in progress. No handoff.",
    ],
];

/** Recent runs, each one opening to what it read, decided and handed off. */
export function ActivitySection({ initialOpen = -1 }) {
    const t = useDashTokens();
    const [open, setOpen] = useState(initialOpen);
    return (
        <Field
            label="Recent runs"
            hint="Click a run to see what it read, decided and handed off."
        >
            {/* Each run is its own pick button (the mockup's `.pk`); the
                open one's details sit in a box under it, indented. */}
            <div className="flex flex-col gap-1.5">
                {RUNS.map(([when, what, res, state, detail], i) => (
                    <React.Fragment key={when}>
                        <Card
                            variant="outline"
                            padding="px-2.5 py-[7px]"
                            rounded="rounded-lg"
                            expanded={open === i}
                            onClick={() => setOpen(open === i ? -1 : i)}
                        >
                            <div className="flex items-center gap-2.5">
                                <span className={`flex-1 text-sm ${t.text}`}>
                                    {bold(when)}
                                    <span className={t.muted}> · {what}</span>
                                </span>
                                <StatusBadge
                                    dot={false}
                                    state={state}
                                    label={res}
                                />
                            </div>
                        </Card>
                        {open === i ? (
                            <Card
                                variant="outline"
                                padding="px-2.5 py-2"
                                className="ml-3"
                            >
                                <span className={`text-sm ${t.text}`}>
                                    {detail}
                                </span>
                            </Card>
                        ) : null}
                    </React.Fragment>
                ))}
            </div>
        </Field>
    );
}

/** What it costs, and an optional monthly cap. */
export function SpendingSection({ bot = "Triage" }) {
    const t = useDashTokens();
    const [cap, setCap] = useState("none");
    return (
        <>
            <Field
                label="Last 7 days"
                hint="About 2¢ a run · 41 runs · $0.84 in all"
            />
            <Field label="Spending cap">
                <div className="flex">
                    <SegmentedControl
                        size="compact"
                        ariaLabel="Spending cap"
                        value={cap}
                        onChange={setCap}
                        options={[
                            { value: "none", label: "No cap" },
                            { value: "5", label: "$5 a month" },
                            { value: "20", label: "$20 a month" },
                        ]}
                    />
                </div>
                <span className={`text-sm ${t.muted}`}>
                    {cap === "none"
                        ? `${bot} can spend without a limit.`
                        : `At the cap, ${bot} pauses and its jobs wait in your Inbox. About ${cap === "5" ? "17%" : "4%"} used this month.`}
                </span>
            </Field>
        </>
    );
}

/** The workflows this bot is a step in. */
export function UsedInSection() {
    const t = useDashTokens();
    const rows = [
        ["Fix DASH bugs", "Code Factory", 1],
        ["Weekly triage", "Probe", 1],
    ];
    return (
        <Card variant="outline" padding="p-0" className="overflow-hidden">
            {rows.map(([name, dash, step], i) => (
                <div key={name} className={i ? `border-t ${t.hairline}` : ""}>
                    <ListRow
                        size="lg"
                        className="rounded-none"
                        title={
                            <>
                                {bold(name)}
                                <span className={`font-normal ${t.muted}`}>
                                    {" "}
                                    · {dash}, step {step}
                                </span>
                            </>
                        }
                        control={
                            <Button2
                                size="sm"
                                title="Open"
                                ariaLabel={`Open ${name}`}
                                className="mr-2"
                                onClick={() => {}}
                            />
                        }
                    />
                </div>
            ))}
        </Card>
    );
}
