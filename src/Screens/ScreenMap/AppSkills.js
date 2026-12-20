import React, { useState } from "react";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { ListRow } from "../../Common/Composites/ListRow";
import { ChatAvatar } from "../../Common/Composites/Chat";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { ConfirmationModal } from "../../Common/Composites/ConfirmationModal";
import { AlertBanner } from "../../Common/AlertBanner";
import { DropdownPanel } from "../../Common/DropdownPanel";
import { MenuItem2 } from "../../Common/MenuItem";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { InputText } from "../../Common/Input/InputText";
import { TextArea } from "../../Common/Input/TextArea";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SelectInput } from "../../Common/Input/SelectInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { ALL_BOTS } from "./Bots";
import { DETAIL_IN_VIEW, Icon, col, row } from "./Frame";

/**
 * Settings › Skills: today's page (SkillsPage, DASH-299; the bot-skills
 * PRD). The list (Yours, Built-in) beside the open skill: When to use it,
 * Instructions and Used by, edited in place and saved by the window's
 * Save. + New skill: Write one, Make with AI, From a bot…, Import folder…,
 * Find shared text. No changes are proposed on this page.
 */

const TEAMS = [
    "Code Factory",
    "Probe",
    "Algolia merchandising",
    "Inbox summary",
];
const SAVE_NOTE =
    "Edit in place. Bots pick up a saved change on their next run.";

const mine = (name, when, body, teams = [], bots = [], problems = []) => ({
    name,
    when,
    body,
    teams,
    bots,
    problems,
    builtIn: false,
});
const builtIn = (name, when, bots = []) => ({
    name,
    when,
    body: `# ${name}\n\nShips with Dash. Read only.`,
    teams: [],
    bots,
    problems: [],
    builtIn: true,
});

/** The skills on this Mac (the map's bots and teams use these). */
const SKILLS = [
    mine(
        "catalog-rules",
        "When checking an Algolia catalog for products that break the merchandising rules",
        "1. List the products in the index.\n2. Flag any that break a rule in the playbook.",
        [],
        [["Catalog checker", "its own"]]
    ),
    mine(
        "code-review-checklist",
        "When reviewing a pull request or a plan in dash-core or dash-electron",
        "- Tests cover the change.\n- No new lint problems.\n- The PR says what it changes for the user.",
        ["Code Factory"],
        [
            ["Plan Reviewer", "from Code Factory"],
            ["Reviewer", "from Code Factory"],
        ]
    ),
    mine(
        "dash-repo-map",
        "When a task needs to find where something lives in the Dash repos",
        "dash-core: the app's screens and electron side.\ndash-react: the components.\ndash-electron: the shell and e2e.",
        ["Code Factory"],
        [["Planner", "from Code Factory"]]
    ),
    mine(
        "jira-labels",
        "When filing or triaging a ticket in the DASH project",
        "Every ticket gets one of: bug, feature, chore. A UI ticket also gets ui.",
        ["Code Factory"]
    ),
    mine(
        "merch-playbook",
        "When changing merchandising rules or boosting products in Algolia",
        "Boost new arrivals for 14 days. Never bury a product that's on sale.",
        [],
        [["Merchandiser", "its own"]]
    ),
    mine(
        "release-notes",
        "When writing release notes from merged pull requests",
        "One line per change, in the user's words. Group by Added, Changed, Fixed.",
        [],
        [["Docs helper", "its own"]]
    ),
    mine(
        "ticket-sizing",
        "",
        "Give every item a size (S, M, L) and one label: bug, feature or chore.",
        [],
        [["Triage", "its own"]],
        [
            'It has no "When to use it" line, so a bot can\'t tell when to load it.',
        ]
    ),
    mine(
        "writing-tests",
        "When a change needs tests, or a test fails",
        "Write the failing test first. Run npm test before you hand off.",
        [],
        [
            ["Coder", "its own"],
            ["Tester", "its own"],
        ]
    ),
    builtIn(
        "dash-change-widget",
        "Plan a change to one widget the user has: in place, or saved as a new widget."
    ),
    builtIn(
        "dash-check-authoring",
        "Write a deterministic Dash check with @trops/dash-check."
    ),
    builtIn(
        "dash-skill-planning",
        "How to plan a skill in Create: a new skill, a change to one, giving it to bots or a team."
    ),
    builtIn(
        "dash-wire-bot-to-widget",
        "Plan a widget that shows what one of the user's bots sends."
    ),
    builtIn(
        "git-pr-workflow",
        "Branch, commit, push and open a pull request with git and gh.",
        [["Coder", "its own"]]
    ),
    builtIn(
        "handoff-and-results",
        "End a run so the next bot, a check or a person can use it."
    ),
    builtIn(
        "jira-ticket-work",
        "Read a Jira ticket in full and keep it up to date: comments, status, links.",
        [["Triage", "its own"]]
    ),
];

/** Each bot's instructions, by paragraph (From a bot…). */
const PARAGRAPHS = {
    Coder: [
        "You write the change the plan describes, in the repo the task names.",
        "Write the failing test first. Run npm test before you hand off.",
        "Open a draft pull request and link the ticket in its body.",
    ],
    Planner: [
        "You turn a ticket into a plan the Coder can follow.",
        "Name every file the change touches and the tests that prove it.",
    ],
    Triage: [
        "You read new tickets from Slack and Jira.",
        "Give every item a size (S, M, L) and one label: bug, feature or chore.",
    ],
};
const SHARED = [
    {
        bots: ["Coder", "Tester"],
        text: "Run npm test before you hand off. If a test fails, say which one and why.",
    },
];
const toSkillName = (v) =>
    String(v || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
const botCount = (s) => new Set(s.bots.map((b) => b[0])).size;
const clone = (x) => JSON.parse(JSON.stringify(x));

/** A skill's mark: a square outline with a book (today's SkillIcon). */
function SkillIcon({ large = false }) {
    const t = useDashTokens();
    return (
        <span
            aria-hidden="true"
            className={`border ${t.hairline} ${t.muted}`}
            style={{
                width: large ? 40 : 24,
                height: large ? 40 : 24,
                borderRadius: large ? 8 : 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontSize: large ? 16 : 12,
            }}
        >
            <Icon icon="book" />
        </span>
    );
}

/** One flat section: a thin line above, its title and help. */
function Section({ title, help = null, action = null, children }) {
    const t = useDashTokens();
    return (
        <section
            aria-label={typeof title === "string" ? title : undefined}
            className={`border-t ${t.hairline}`}
            style={{ ...col({ gap: 8 }), paddingTop: 16 }}
        >
            <div style={row({ justifyContent: "space-between" })}>
                <SubHeading3 title={title} padding={false} />
                {action}
            </div>
            {help ? <Caption>{help}</Caption> : null}
            {children}
        </section>
    );
}

/** A menu behind a button ("+ New skill ▾", "Give to a team…"). */
export function MenuButton({ title, items, primary = false }) {
    const [open, setOpen] = useState(false);
    const B = primary ? Button : Button2;
    return (
        <div className="relative">
            <B size="sm" title={title} onClick={() => setOpen(!open)} />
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

/** Save part of a bot's instructions (or shared text) as a skill. */
function ExtractForm({ from, onSave, onCancel }) {
    const t = useDashTokens();
    const [name, setName] = useState("");
    const [when, setWhen] = useState("");
    const [body, setBody] = useState(from.body);
    const [targets, setTargets] = useState(from.targets);
    return (
        <div style={col({ gap: 12 })}>
            <SubHeading as="h2" title="Make a skill" padding={false} />
            <InputText
                label="Name"
                placeholder="e.g. life-hq-handoffs"
                value={name}
                onChange={setName}
            />
            <InputText
                label="When to use it"
                placeholder="What it's for and when a bot should load it."
                value={when}
                onChange={setWhen}
            />
            <Caption>Instructions</Caption>
            <TextArea
                ariaLabel="Instructions"
                rows={5}
                value={body}
                onChange={setBody}
            />
            {from.targets.map((b) => (
                <div
                    key={b}
                    className={`border ${t.hairline}`}
                    style={{ ...col({ gap: 4 }), borderRadius: 8, padding: 12 }}
                >
                    <Checkbox
                        label={b}
                        checked={targets.includes(b)}
                        onChange={(on) =>
                            setTargets(
                                on
                                    ? [...targets, b]
                                    : targets.filter((x) => x !== b)
                            )
                        }
                    />
                    <Caption>
                        Takes {from.body.length} characters out of its
                        instructions, and it gets the skill.
                    </Caption>
                </div>
            ))}
            <div style={row({ gap: 8 })}>
                <Button
                    size="sm"
                    title="Save as skill"
                    disabled={!toSkillName(name) || !body.trim()}
                    onClick={() =>
                        onSave({ name: toSkillName(name), when, body, targets })
                    }
                />
                <Button3 size="sm" title="Cancel" onClick={onCancel} />
            </div>
        </div>
    );
}

/**
 * The Skills page as a hook, like the other Settings pages: its body, its
 * footer (the window's Save / Discard for the open skill), its confirms,
 * and a guard for unsaved changes.
 */
export function useSkillsPage({ s, go }) {
    const t = useDashTokens();
    const [skills, setSkills] = useState(SKILLS);
    const [sel, setSel] = useState(
        (s && s.skillSel) || "code-review-checklist"
    );
    const [mode, setMode] = useState((s && s.skillMode) || null);
    const [draft, setDraft] = useState(null);
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState(null);
    const [ask, setAsk] = useState(null);
    const [suggest, setSuggest] = useState(true);
    const [fromBot, setFromBot] = useState({ bot: "", ticked: [] });
    const [extract, setExtract] = useState(null);

    const current = skills.find((x) => x.name === sel) || skills[0];
    const editing = mode === "new" ? draft : draft || current;
    const dirty =
        mode === "new"
            ? !!(draft && (draft.name || draft.when || draft.body))
            : !!(draft && JSON.stringify(draft) !== JSON.stringify(current));

    const guard = (fn) => {
        if (!dirty) return fn();
        setAsk({
            title: "Discard unsaved changes?",
            message: "Your changes to this skill haven't been saved.",
            confirmLabel: "Discard",
            onConfirm: () => {
                setAsk(null);
                setDraft(null);
                fn();
            },
        });
    };
    const openMode = (m) =>
        guard(() => {
            setMode(m);
            setStatus(null);
            setExtract(null);
            setDraft(
                m === "new"
                    ? {
                          name: "",
                          when: "",
                          body: "",
                          teams: [],
                          bots: [],
                          problems: [],
                      }
                    : null
            );
        });
    const pick = (name) =>
        guard(() => {
            setMode(null);
            setSel(name);
            setDraft(null);
        });
    const edit = (patch) =>
        setDraft({ ...(draft || clone(current)), ...patch });
    const save = () => {
        if (mode === "new") {
            const skill = {
                ...draft,
                name: toSkillName(draft.name),
                builtIn: false,
            };
            setSkills([...skills, skill]);
            setSel(skill.name);
            setMode(null);
            setDraft(null);
            return;
        }
        const next = {
            ...draft,
            problems: draft.when.trim() ? [] : draft.problems,
        };
        setSkills(skills.map((x) => (x.name === current.name ? next : x)));
        setDraft(null);
    };
    const addSkill = (skill, note) => {
        setSkills([...skills, skill]);
        setSel(skill.name);
        setMode(null);
        setExtract(null);
        setStatus(note);
    };

    /* ---- the list ---- */
    const q = query.trim().toLowerCase();
    const shown = skills.filter(
        (x) => !q || x.name.includes(q) || x.when.toLowerCase().includes(q)
    );
    const groups = [
        ["Yours", shown.filter((x) => !x.builtIn)],
        ["Built-in", shown.filter((x) => x.builtIn)],
    ].filter(([, items]) => items.length);
    const list = (
        <div style={col({ gap: 8 })}>
            <SearchInput
                placeholder="Search skills"
                ariaLabel="Search skills"
                value={query}
                onChange={setQuery}
            />
            {suggest ? (
                <AlertBanner
                    variant="info"
                    quiet
                    showIcon={false}
                    animate={false}
                >
                    <span style={row({ gap: 8 })}>
                        <span className="text-xs" style={{ flex: 1 }}>
                            A bot keeps needing the same fix. Make it a skill?
                        </span>
                        <Button3
                            size="sm"
                            title="Review"
                            onClick={() => openMode("suggest")}
                        />
                    </span>
                </AlertBanner>
            ) : null}
            {status ? <Caption>{status}</Caption> : null}
            {groups.map(([label, items]) => (
                <div key={label} style={col({ gap: 0 })}>
                    <div
                        style={{
                            ...row({ justifyContent: "space-between" }),
                            padding: "8px 8px 4px",
                        }}
                    >
                        <SectionLabel text={label} />
                        <Caption>{items.length}</Caption>
                    </div>
                    {items.map((x) => {
                        const tag = x.problems.length
                            ? "Fix"
                            : botCount(x)
                              ? `${botCount(x)} bot${botCount(x) === 1 ? "" : "s"}`
                              : "";
                        return (
                            <ListRow
                                key={x.name}
                                size="sm"
                                leading={<SkillIcon />}
                                title={
                                    <span className="font-mono">{x.name}</span>
                                }
                                ariaLabel={tag ? `${x.name}: ${tag}` : x.name}
                                selected={!mode && x.name === current.name}
                                onClick={() => pick(x.name)}
                                control={
                                    tag ? (
                                        x.problems.length ? (
                                            <StatusBadge
                                                dot={false}
                                                size="xs"
                                                state="warning"
                                            >
                                                Fix
                                            </StatusBadge>
                                        ) : (
                                            <Caption>{tag}</Caption>
                                        )
                                    ) : null
                                }
                            />
                        );
                    })}
                </div>
            ))}
            {!shown.length ? <Caption>No skills match.</Caption> : null}
        </div>
    );

    /* ---- the open skill ---- */
    const usedByRows = (x) => [
        ...x.teams.map((tm) => ({ kind: "team", name: tm, via: "whole team" })),
        ...x.bots.map(([name, via]) => ({
            kind: via === "its own" ? "bot" : "team-bot",
            name,
            via,
        })),
    ];
    let detail;
    if (mode === "frombot") {
        const paras = PARAGRAPHS[fromBot.bot] || [];
        const text = paras
            .filter((_, i) => fromBot.ticked.includes(i))
            .join("\n\n");
        detail = extract ? null : (
            <div style={col({ gap: 12 })}>
                <SubHeading as="h2" title="From a bot" padding={false} />
                {/* The app's size (SkillExtract: text-sm). */}
                <span className={`text-sm ${t.muted}`}>
                    Turn part of one bot&apos;s instructions into a skill: pick
                    the bot, tick the paragraphs, then name it. They leave its
                    instructions when you save.
                </span>
                <SelectInput
                    label="Bot"
                    value={fromBot.bot}
                    onChange={(v) => setFromBot({ bot: v, ticked: [] })}
                    options={[
                        { value: "", label: "Choose a bot…" },
                        ...Object.keys(PARAGRAPHS).map((b) => ({
                            value: b,
                            label: b,
                        })),
                    ]}
                />
                {paras.map((p, i) => (
                    <div
                        key={i}
                        className={`border ${t.hairline}`}
                        style={{
                            ...row({ gap: 8, alignItems: "flex-start" }),
                            borderRadius: 8,
                            padding: 12,
                        }}
                    >
                        <Checkbox
                            ariaLabel={`Paragraph ${i + 1}`}
                            checked={fromBot.ticked.includes(i)}
                            onChange={(on) =>
                                setFromBot({
                                    ...fromBot,
                                    ticked: on
                                        ? [...fromBot.ticked, i]
                                        : fromBot.ticked.filter((x) => x !== i),
                                })
                            }
                        />
                        <span
                            className="text-xs whitespace-pre-wrap"
                            style={{ flex: 1 }}
                        >
                            {p}
                        </span>
                    </div>
                ))}
                {fromBot.bot ? (
                    <div>
                        <Button3
                            size="sm"
                            title="Next"
                            disabled={!text}
                            onClick={() =>
                                setExtract({
                                    body: text,
                                    targets: [fromBot.bot],
                                })
                            }
                        />
                    </div>
                ) : null}
            </div>
        );
    } else if (mode === "shared") {
        detail = extract ? null : (
            <div style={col({ gap: 12 })}>
                <SubHeading as="h2" title="Find shared text" padding={false} />
                <Caption>
                    Paragraphs two or more of your bots carry in their
                    instructions. Make a skill from one to keep one copy and
                    give it to each of them.
                </Caption>
                {SHARED.map((g, i) => (
                    <div
                        key={i}
                        className={`border ${t.hairline}`}
                        style={{
                            ...col({ gap: 8 }),
                            borderRadius: 8,
                            padding: 12,
                        }}
                    >
                        <span style={row({ gap: 8 })}>
                            <span className="text-sm font-medium">
                                {g.bots.length} bots share this
                            </span>
                            <Caption>{g.text.length} characters each</Caption>
                        </span>
                        <Caption>{g.bots.join(", ")}</Caption>
                        <span className="text-xs whitespace-pre-wrap">
                            {g.text}
                        </span>
                        <div>
                            <Button3
                                size="sm"
                                title="Make a skill from it"
                                onClick={() =>
                                    setExtract({
                                        body: g.text,
                                        targets: g.bots,
                                    })
                                }
                            />
                        </div>
                    </div>
                ))}
            </div>
        );
    } else if (mode === "suggest") {
        detail = (
            <div style={col({ gap: 12 })}>
                <SubHeading as="h2" title="Repeat fixes" padding={false} />
                <div
                    className={`border ${t.hairline}`}
                    style={{ ...col({ gap: 8 }), borderRadius: 8, padding: 12 }}
                >
                    <span className="text-sm font-medium">
                        Triage was told the same thing in 3 runs
                    </span>
                    <span className="text-xs whitespace-pre-wrap">
                        &quot;Add the size label before you move the
                        ticket.&quot;
                    </span>
                    <div style={row({ gap: 8 })}>
                        <Button2
                            size="sm"
                            title="Make a skill with AI"
                            onClick={() => {
                                setStatus(
                                    "Dash Lead opens in Create to plan the skill with you."
                                );
                                setSuggest(false);
                                setMode(null);
                            }}
                        />
                        <Button3
                            size="sm"
                            title="Dismiss"
                            onClick={() => {
                                setSuggest(false);
                                setMode(null);
                            }}
                        />
                    </div>
                </div>
            </div>
        );
    } else {
        const x = editing;
        const isNew = mode === "new";
        const rows = isNew ? [] : usedByRows(x);
        const others = TEAMS.filter((tm) => !x.teams.includes(tm));
        const readOnly = !isNew && x.builtIn;
        detail = (
            <div style={col({ gap: 16 })}>
                <div style={row({ gap: 12 })}>
                    <SkillIcon large />
                    <div style={{ ...col({ gap: 4 }), flex: 1, minWidth: 0 }}>
                        <SectionLabel
                            text={
                                isNew
                                    ? "New skill"
                                    : x.builtIn
                                      ? "Built-in skill"
                                      : "Your skill"
                            }
                        />
                        {isNew ? (
                            <div style={col({ gap: 4 })}>
                                <InputText
                                    ariaLabel="Name"
                                    placeholder="e.g. open-a-pull-request"
                                    value={x.name}
                                    onChange={(v) =>
                                        setDraft({ ...draft, name: v })
                                    }
                                />
                                <Caption>
                                    Saved as {toSkillName(x.name) || "…"}:
                                    lowercase letters, digits and hyphens.
                                </Caption>
                            </div>
                        ) : (
                            <span className="text-xl font-semibold font-mono">
                                {x.name}
                            </span>
                        )}
                        {readOnly ? (
                            <Caption>Built-in: read only</Caption>
                        ) : null}
                    </div>
                    {!isNew && !x.builtIn ? (
                        <ButtonIcon3
                            icon="trash"
                            variant="outline"
                            ariaLabel="Delete skill"
                            tooltip="Delete skill"
                            onClick={() =>
                                setAsk({
                                    title: `Delete "${x.name}"?`,
                                    message:
                                        x.teams.length + x.bots.length
                                            ? `It's used by ${x.teams.length + x.bots.length} bot${x.teams.length + x.bots.length === 1 ? "" : "s"} or team${x.teams.length + x.bots.length === 1 ? "" : "s"}; it will be taken off them. Its folder is deleted.`
                                            : "Its folder is deleted. No bot uses it.",
                                    confirmLabel: "Delete",
                                    onConfirm: () => {
                                        setAsk(null);
                                        const rest = skills.filter(
                                            (y) => y.name !== x.name
                                        );
                                        setSkills(rest);
                                        setSel(rest[0].name);
                                        setDraft(null);
                                    },
                                })
                            }
                        />
                    ) : null}
                </div>
                {!isNew && x.problems.length ? (
                    <Section title="Bots can't use it yet">
                        {x.problems.map((p) => (
                            <AlertBanner
                                key={p}
                                variant="warning"
                                size="compact"
                                animate={false}
                                message={p}
                            />
                        ))}
                    </Section>
                ) : null}
                <Section
                    title="When to use it"
                    help="A bot sees only this line until a task needs the skill."
                >
                    <InputText
                        ariaLabel="When to use it"
                        placeholder="When working on a Jira ticket end to end"
                        value={x.when}
                        disabled={readOnly}
                        onChange={(v) =>
                            isNew
                                ? setDraft({ ...draft, when: v })
                                : edit({ when: v })
                        }
                    />
                </Section>
                <Section
                    title="Instructions"
                    help="What a bot reads when it loads this skill."
                >
                    <TextArea
                        ariaLabel="Instructions"
                        rows={8}
                        placeholder="The steps, in Markdown. Team values like {repoUrl} are filled in when a bot loads it."
                        value={x.body}
                        disabled={readOnly}
                        onChange={(v) =>
                            isNew
                                ? setDraft({ ...draft, body: v })
                                : edit({ body: v })
                        }
                    />
                </Section>
                {isNew ? null : (
                    <Section
                        title="Used by"
                        action={
                            !x.problems.length &&
                            others.length &&
                            !x.builtIn ? (
                                <MenuButton
                                    title="Give to a team…"
                                    items={others.map((tm) => [
                                        tm,
                                        () => edit({ teams: [...x.teams, tm] }),
                                    ])}
                                />
                            ) : null
                        }
                    >
                        {rows.length ? (
                            <div>
                                {rows.map((r) => (
                                    <div
                                        key={`${r.kind}-${r.name}`}
                                        className={`border-b ${t.hairline}`}
                                        style={{
                                            ...row({ gap: 12 }),
                                            paddingTop: 6,
                                            paddingBottom: 6,
                                        }}
                                    >
                                        <ChatAvatar size="sm">
                                            {r.name
                                                .split(/\s+/)
                                                .map((w) => w[0])
                                                .join("")
                                                .slice(0, 2)}
                                        </ChatAvatar>
                                        <span
                                            className="text-sm"
                                            style={{ flex: 1, minWidth: 0 }}
                                        >
                                            {r.name}
                                            <Caption> · {r.via}</Caption>
                                        </span>
                                        {x.builtIn ? null : r.kind ===
                                          "team" ? (
                                            <Button3
                                                size="sm"
                                                title="Remove"
                                                ariaLabel={`Remove from ${r.name}`}
                                                onClick={() =>
                                                    edit({
                                                        teams: x.teams.filter(
                                                            (tm) =>
                                                                tm !== r.name
                                                        ),
                                                    })
                                                }
                                            />
                                        ) : r.kind === "bot" ? (
                                            <Button3
                                                size="sm"
                                                title="Remove"
                                                ariaLabel={`Remove from ${r.name}`}
                                                onClick={() =>
                                                    edit({
                                                        bots: x.bots.filter(
                                                            (b) =>
                                                                b[0] !== r.name
                                                        ),
                                                    })
                                                }
                                            />
                                        ) : (
                                            <Button3
                                                size="sm"
                                                title="Open"
                                                ariaLabel={`Open ${r.name}`}
                                                disabled={
                                                    !ALL_BOTS.some(
                                                        (b) => b.name === r.name
                                                    )
                                                }
                                                onClick={() =>
                                                    guard(() =>
                                                        go({ bot: r.name })
                                                    )
                                                }
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Caption>
                                No bot has it yet. Give it to a team, or add it
                                from a bot&apos;s Skills.
                            </Caption>
                        )}
                    </Section>
                )}
            </div>
        );
    }
    if (extract) {
        detail = (
            <ExtractForm
                from={extract}
                onCancel={() => setExtract(null)}
                onSave={({ name, when, body, targets }) =>
                    addSkill(
                        mine(
                            name,
                            when,
                            body,
                            [],
                            targets.map((b) => [b, "its own"])
                        ),
                        `Saved ${name}. It left ${targets.join(" and ")}'s instructions.`
                    )
                }
            />
        );
    }

    const body = (
        // The app's Skills page ends at the list (its scroll has no bottom
        // padding past it): in the xl window the whole list fits, as there.
        <div style={{ ...col({ gap: 16 }), marginBottom: -12 }}>
            <div style={row({ justifyContent: "space-between" })}>
                <SubHeading as="h1" title="Skills" padding={false} />
                <MenuButton
                    primary
                    title="+ New skill ▾"
                    items={[
                        ["Write one", () => openMode("new")],
                        [
                            "Make with AI",
                            () =>
                                guard(() =>
                                    setStatus(
                                        "Dash Lead opens in Create to plan a skill with you."
                                    )
                                ),
                        ],
                        ["From a bot…", () => openMode("frombot")],
                        [
                            "Import folder…",
                            () =>
                                guard(() =>
                                    addSkill(
                                        mine(
                                            "pr-descriptions",
                                            "When writing the body of a pull request",
                                            "Say what changes for the user first, then how it was tested."
                                        ),
                                        "Imported pr-descriptions."
                                    )
                                ),
                        ],
                        ["Find shared text", () => openMode("shared")],
                    ]}
                />
            </div>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "272px minmax(0,1fr)",
                    gap: 24,
                }}
            >
                {list}
                <div
                    className={`border-l ${t.hairline}`}
                    style={{ paddingLeft: 24, ...DETAIL_IN_VIEW }}
                >
                    {detail}
                </div>
            </div>
        </div>
    );
    const showFooter =
        !extract && (mode === "new" || (!mode && !current.builtIn));
    const footer = showFooter ? (
        <SettingsModal.Footer note={SAVE_NOTE}>
            <Caption>
                {dirty ? "Unsaved changes" : "No unsaved changes"}
            </Caption>
            <Button2
                title="Discard"
                disabled={!dirty && mode !== "new"}
                onClick={() => {
                    setDraft(null);
                    if (mode === "new") setMode(null);
                }}
            />
            <Button
                title={mode === "new" ? "Create" : "Save"}
                disabled={
                    mode === "new" ? !toSkillName(draft && draft.name) : !dirty
                }
                onClick={save}
            />
        </SettingsModal.Footer>
    ) : null;
    const modals = ask ? (
        <ConfirmationModal
            isOpen
            setIsOpen={() => setAsk(null)}
            title={ask.title}
            message={ask.message}
            confirmLabel={ask.confirmLabel}
            variant="danger"
            onConfirm={ask.onConfirm}
            onCancel={() => setAsk(null)}
        />
    ) : null;
    return {
        body,
        footer,
        modals,
        guard,
        reset: () => {
            setMode(null);
            setDraft(null);
            setExtract(null);
        },
    };
}
