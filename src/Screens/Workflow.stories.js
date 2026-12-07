import React, { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowDown,
    faArrowUp,
    faCheck,
    faChevronDown,
    faDiamond,
    faMinus,
    faPause,
    faPlay,
    faPlus,
    faStop,
} from "@fortawesome/free-solid-svg-icons";
import { mock, MockWrapper } from "../Mock";
import { ListRow } from "../Common/Composites/ListRow";
import { StatusBadge } from "../Common/Composites/StatusBadge";
import { Tooltip } from "../Common/Composites/Tooltip";
import { Panel2 } from "../Common/Panel";
import { Card } from "../Common/Card";
import { ActionMenu } from "../Common/ActionMenu";
import { Toast } from "../Common/Toast";
import { Tag } from "../Common/Tag";
import { Button, Button2, Button3 } from "../Common/Button";
import { ButtonIcon3 } from "../Common/ButtonIcon";
import { SegmentedControl } from "../Common/SegmentedControl";
import { SelectInput } from "../Common/Input/SelectInput";
import { InputText } from "../Common/Input/InputText";
import { Checkbox } from "../Common/Input/Checkbox";
import { RadioGroup } from "../Common/Input/RadioGroup";
import { Switch } from "../Common/Input/Switch";
import { SectionLabel } from "../Common/Text/SectionLabel";
import { SubHeading3 } from "../Common/Text/Heading";
import { Caption } from "../Common/Text/Caption";
import { useDashTokens } from "../Hooks/useDashTokens";
import "../tailwind.css";

// The package index registers every icon; a story importing files directly
// registers the ones it uses.
library.add(
    faArrowDown,
    faArrowUp,
    faCheck,
    faChevronDown,
    faDiamond,
    faMinus,
    faPause,
    faPlay,
    faPlus,
    faStop
);

/**
 * The Workflow mockup (DASH-281), composed only from dash-react components:
 * the steps are ListRows, + between them is an ActionMenu, the detail column
 * is a sticky Panel, its sections are outline Cards, triggers are ListRows
 * with a Switch, and a removal shows a Toast with Undo. Plain divs only lay
 * things out; colors come from the Aurora tokens.
 */
export default {
    title: "Screens/Workflow",
    // The mockups' indigo theme, so the stories compare with them fairly.
    globals: { theme: "indigo" },
    parameters: { layout: "fullscreen" },
};

// ---- The mockup's data -------------------------------------------------------

const CODE_STEPS = [
    {
        k: "bot",
        name: "Triage",
        soul: "Sorts incoming work: labels, sizes, routes",
        skills: "Ticket sizing",
        tools: "Jira (read, move)",
    },
    {
        k: "check",
        name: "Ticket has a size and a label",
        cmd: "rule: size and label set",
        back: "Triage",
    },
    {
        k: "bot",
        name: "Planner",
        soul: "Turns a ticket into a short plan",
        skills: "Dash repo map",
        tools: "GitHub (read)",
    },
    { k: "stop", name: "You approve the plan" },
    {
        k: "bot",
        name: "Coder",
        soul: "Writes the change and its tests",
        skills: "Writing tests",
        tools: "GitHub (read, push)",
    },
    { k: "check", name: "Lint passes", cmd: "npm run lint", back: "Coder" },
    {
        k: "bot",
        name: "Reviewer",
        soul: "Reviews the change like a senior dev",
        skills: "Code review checklist",
        tools: "GitHub (read, comment)",
    },
    {
        k: "check",
        name: "Review approved",
        cmd: "Reviewer's verdict",
        back: "Coder",
    },
    { k: "stop", name: "You approve opening the PR" },
];

const EMAIL_STEPS = [
    {
        k: "bot",
        name: "Mail reader",
        soul: "Reads new mail, picks what matters and says why",
        skills: "Spot important mail",
        tools: "Gmail (read)",
    },
    {
        k: "check",
        name: "Each pick says why it matters",
        cmd: "rule: every pick has a reason",
        back: "Mail reader",
    },
    {
        k: "bot",
        name: "Summarizer",
        soul: "Writes short, plain summaries",
        skills: "Summaries",
        tools: "None",
    },
    {
        k: "check",
        name: "Every summary links its email",
        cmd: "rule: summary has a message link",
        back: "Summarizer",
    },
    {
        k: "bot",
        name: "Note taker",
        soul: "Files notes neatly in a vault",
        skills: "Obsidian notes",
        tools: "Obsidian vault (write)",
    },
    {
        k: "check",
        name: "The note is in the vault",
        cmd: "vault: Daily/today.md exists",
        back: "Note taker",
    },
];

const PRESETS = {
    code: {
        name: "Fix DASH bugs",
        steps: CODE_STEPS,
        trig: { sched: true, "jira.new": true },
        days: [1, 1, 1, 1, 1, 0, 0],
        time: "09:00",
        on: true,
    },
    email: {
        name: "Email digest",
        steps: EMAIL_STEPS,
        trig: { sched: true },
        days: [1, 1, 1, 1, 1, 1, 1],
        time: "07:00",
        on: false,
    },
};

const KINDS = {
    bot: {
        icon: "diamond",
        label: "A bot does work",
        bar: "var(--accent)",
        tile: "var(--accent-soft)",
        ink: "var(--accent-text)",
    },
    check: {
        icon: "check",
        label: "Check the work",
        bar: "var(--green)",
        tile: "var(--green-soft)",
        ink: "var(--green)",
    },
    stop: {
        icon: "pause",
        label: "Stop for my OK",
        bar: "var(--amber)",
        tile: "var(--amber-soft)",
        ink: "var(--amber)",
    },
};

const FAIL_MARK = {
    back: (s) => `↺ ${s.back}`,
    ask: () => "⏸ ask me",
    keep: () => "⚠ keep going",
    stop: () => "✕ stop",
};

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_NAMES = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const SERVICES = {
    Jira: [
        [
            "jira.new",
            "A new ticket is created",
            [
                ["DASH", "HOME"],
                ["Only bugs", "Any type"],
            ],
        ],
        [
            "jira.status",
            "A ticket moves to a status",
            [
                ["DASH", "HOME"],
                ["To Do", "Ready", "In Review"],
            ],
        ],
        ["jira.comment", "Someone comments on a ticket", [["DASH", "HOME"]]],
    ],
    GitHub: [
        [
            "gh.pr",
            "A pull request is opened",
            [["Any repo", "dash-core", "dash-electron"]],
        ],
        [
            "gh.ci",
            "CI fails on main",
            [["Any repo", "dash-core", "dash-electron"]],
        ],
        [
            "gh.review",
            "A review is requested from you",
            [["Any repo", "dash-core"]],
        ],
    ],
    Gmail: [
        [
            "mail.new",
            "A new email arrives",
            [
                ["Inbox", "Label: Work"],
                ["Unread only", "All"],
            ],
        ],
    ],
};

const WORKS_IN = {
    GitHub: [
        "Repos",
        [
            "dash-core",
            "dash-electron",
            "dash-react",
            "dash-registry",
            "dash-docs",
            "my-kanban-space",
        ],
        ["dash-core", "dash-electron", "dash-react"],
    ],
    Jira: ["Jira projects", ["DASH", "HOME"], ["DASH"]],
    Gmail: [
        "Mailboxes",
        ["Inbox", "Label: Work", "Label: Receipts"],
        ["Inbox"],
    ],
    Obsidian: ["Vaults", ["Home", "Work"], ["Home"]],
};

const CHECK_LIBRARY = [
    [
        "Jira",
        [
            ["size", "Ticket has a size and a label"],
            ["status", "Ticket is in a given status"],
            ["linked", "Ticket is linked to its epic"],
        ],
    ],
    [
        "GitHub",
        [
            ["ci", "CI is green"],
            ["prlink", "PR links its ticket"],
            ["inplan", "Only files the plan named changed"],
            ["threads", "No unresolved review comments"],
        ],
    ],
    [
        "Files and notes",
        [
            ["exists", "A file or note exists"],
            ["links", "Every item links its source"],
            ["reasons", "Every pick says why"],
        ],
    ],
];

const MAX_TURNS = {
    Triage: 15,
    Planner: 25,
    Coder: 60,
    Reviewer: 30,
    "Mail reader": 20,
    Summarizer: 10,
    "Note taker": 15,
};

const serviceOf = (step) =>
    step && step.k === "bot"
        ? (String(step.tools || "").match(/^(GitHub|Jira|Gmail|Obsidian)/) ||
              [])[1]
        : undefined;

const checkKind = (c) =>
    c.kind ||
    (/^(rule|vault):/.test(c.cmd || "")
        ? "lib"
        : /verdict/.test(c.cmd || "")
          ? "bot"
          : "cmd");

const libGuess = (c) =>
    c.libId ||
    (/size/.test(c.cmd)
        ? "size"
        : /vault/.test(c.cmd)
          ? "exists"
          : /link/.test(c.cmd)
            ? "links"
            : /reason/.test(c.cmd)
              ? "reasons"
              : "");

const triggerText = (st) => {
    const used = st.steps.map(serviceOf);
    const dayCount = st.days.reduce((a, b) => a + b, 0);
    const dayText =
        dayCount === 7
            ? "Every day"
            : dayCount === 5 && !st.days[5] && !st.days[6]
              ? "Weekdays"
              : dayCount === 0
                ? "No days picked"
                : DAYS.filter((d, i) => st.days[i]).join(" ");
    const parts = [];
    if (st.trig.sched) parts.push(`${dayText} at ${st.time}`);
    if (st.trig["jira.new"] && used.includes("Jira"))
        parts.push("a new DASH bug");
    if (st.trig["jira.status"] && used.includes("Jira"))
        parts.push("a ticket reaches To Do");
    if (st.trig["gh.pr"] && used.includes("GitHub"))
        parts.push("a PR is opened");
    if (st.trig["gh.ci"] && used.includes("GitHub"))
        parts.push("CI fails on main");
    if (st.trig["gh.review"] && used.includes("GitHub"))
        parts.push("a review is requested");
    if (st.trig["mail.new"] && used.includes("Gmail"))
        parts.push("a new email");
    if (st.trig.event) parts.push("on prNeedsDocs");
    if (st.trig.other) parts.push("after another workflow");
    return {
        line: parts.length
            ? `${parts.join(" · ")} · or when you ask`
            : "Only when you ask. Click to add a schedule or trigger.",
        schedule: `${dayText} at ${st.time}`,
    };
};

const fresh = (key, sel = "start") => ({
    preset: key,
    ...PRESETS[key],
    steps: PRESETS[key].steps.slice(),
    sel,
    removed: null,
    sug: key === "code" ? "open" : "no",
    queue: true,
    par: "2",
    win: {},
});

// ---- Small composed parts ----------------------------------------------------

/** The kind's icon on its tinted square (the mockup's `.ic`). */
function KindIcon({ icon, tile, ink }) {
    return (
        <span
            aria-hidden="true"
            className="flex items-center justify-center shrink-0 rounded-lg"
            style={{ width: 30, height: 30, background: tile, color: ink }}
        >
            <FontAwesomeIcon icon={icon} className="h-3 w-3" />
        </span>
    );
}

/** One block in the line: a ListRow in a bordered box (`.blk`). */
function Block({ bar = null, dashed = false, selected, children }) {
    return (
        <div
            className="overflow-hidden"
            style={{
                border: `1px ${dashed ? "dashed" : "solid"} ${selected ? "var(--accent)" : "var(--hairline-strong)"}`,
                borderLeft: bar ? `3px solid ${bar}` : undefined,
                borderRadius: 10,
                boxShadow: selected
                    ? "0 0 0 3px var(--accent-soft)"
                    : undefined,
            }}
        >
            {children}
        </div>
    );
}

/** The gap between blocks: the stem and its inline + (rule 13). */
function Gap({ label, onAdd, stem = "var(--hairline-strong)", plus = true }) {
    return (
        <div className="relative" style={{ height: 44 }}>
            <div
                className="absolute"
                style={{
                    left: 28,
                    top: 0,
                    bottom: 0,
                    borderLeft: `2px solid ${stem}`,
                }}
            />
            {plus ? (
                <div className="absolute" style={{ left: 15, top: 8 }}>
                    <ActionMenu
                        variant="outline"
                        label={label}
                        icon="plus"
                        align="left"
                        items={Object.entries(KINDS).map(([k, m]) => ({
                            key: k,
                            label: m.label,
                            onSelect: () => onAdd(k),
                        }))}
                    />
                </div>
            ) : null}
        </div>
    );
}

/** A step in the line. */
function StepRow({ step, n, selected, onPick }) {
    const m = KINDS[step.k];
    const fail = step.fail || "back";
    const failInk = {
        back: undefined,
        ask: "var(--amber)",
        keep: "var(--amber)",
        stop: "var(--red)",
    }[fail];
    return (
        <Block bar={m.bar} selected={selected}>
            <ListRow
                className="rounded-none px-1.5 py-0.5"
                onClick={onPick}
                ariaLabel={`Step ${n}: ${step.name}`}
                ariaCurrent={selected}
                icon={
                    <span className="flex items-center gap-3">
                        <Tag
                            rounded="rounded-full"
                            padding="p-0"
                            className="w-[22px] h-[22px]"
                        >
                            {n}
                        </Tag>
                        <KindIcon icon={m.icon} tile={m.tile} ink={m.ink} />
                    </span>
                }
                title={
                    <span className="text-xs font-semibold">{step.name}</span>
                }
                control={
                    step.k === "check" ? (
                        <Caption
                            className="font-mono pr-2"
                            style={failInk ? { color: failInk } : undefined}
                        >
                            {FAIL_MARK[fail](step)}
                        </Caption>
                    ) : null
                }
            />
        </Block>
    );
}

/** A labelled field: the label above its control (`.field`). */
function Field({ label, children }) {
    const t = useDashTokens();
    return (
        <div className="flex flex-col gap-1">
            <span className={`text-xs font-semibold ${t.text}`}>{label}</span>
            {children}
        </div>
    );
}

/** − value + (`.stepper`). */
function Stepper({ label, value, onChange, min, max, step = 1, after = null }) {
    const t = useDashTokens();
    return (
        <Field label={label}>
            <div className="flex items-center gap-2.5">
                <ButtonIcon3
                    icon="minus"
                    variant="outline"
                    size="sm"
                    ariaLabel={`Fewer: ${label}`}
                    onClick={() => onChange(Math.max(min, value - step))}
                />
                <span
                    className={`font-mono text-sm text-center ${t.text}`}
                    style={{ minWidth: 22 }}
                >
                    {value}
                </span>
                <ButtonIcon3
                    icon="plus"
                    variant="outline"
                    size="sm"
                    ariaLabel={`More: ${label}`}
                    onClick={() => onChange(Math.min(max, value + step))}
                />
                {after}
            </div>
        </Field>
    );
}

/** Heading of the detail panel: kind label, title, optional action. */
function DetailHead({ kicker, title, action = null }) {
    return (
        <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col">
                <SectionLabel variant="sans" weight="regular" className="pt-1">
                    {kicker}
                </SectionLabel>
                <SubHeading3 as="h2" padding={false} title={title} />
            </div>
            {action}
        </div>
    );
}

/** ↑ ↓ and Remove step (rules 7 and 11). */
function StepFooter({ onUp, onDown, onRemove }) {
    return (
        <div
            className="flex items-center gap-1.5 pt-2.5"
            style={{ borderTop: "1px solid var(--hairline)" }}
        >
            <ButtonIcon3
                icon="arrow-up"
                variant="outline"
                size="sm"
                ariaLabel="Move up"
                onClick={onUp}
            />
            <ButtonIcon3
                icon="arrow-down"
                variant="outline"
                size="sm"
                ariaLabel="Move down"
                onClick={onDown}
            />
            <div className="flex-1" />
            <Button3
                title="Remove step"
                size="sm"
                danger="text"
                onClick={onRemove}
            />
        </div>
    );
}

/** A trigger: its name and a Switch at the right, details under it. */
function TriggerRow({
    label,
    meta = null,
    on,
    onFlip,
    disabled = false,
    first = false,
    tight = false,
    children = null,
}) {
    return (
        <div
            style={{
                borderTop: first ? undefined : "1px solid var(--hairline)",
            }}
        >
            {/* ListRow pads its text by 8px; the mockup's rows run flush. */}
            <div style={{ marginLeft: -8 }}>
                <ListRow
                    className={`rounded-none ${tight ? "" : "py-0.5"}`}
                    title={<span className="text-xs font-normal">{label}</span>}
                    meta={meta}
                    control={
                        <Switch
                            size="sm"
                            checked={on}
                            onChange={disabled ? () => {} : onFlip}
                            ariaLabel={label}
                        />
                    }
                />
            </div>
            {on && children ? (
                <div className="flex flex-wrap items-center gap-2 pb-2.5">
                    {children}
                </div>
            ) : null}
        </div>
    );
}

/** A service's triggers in one outline Card with a bold heading (rule 8). */
function ServiceCard({ name, children }) {
    return (
        <Card
            variant="outline"
            padding="px-3.5 pt-0.5 pb-1.5"
            title={
                <span className="flex items-center gap-2">
                    <Tag
                        rounded="rounded-full"
                        padding="p-0"
                        className="w-[22px] h-[22px]"
                    >
                        {name.slice(0, 1)}
                    </Tag>
                    {name}
                </span>
            }
        >
            {children}
        </Card>
    );
}

// ---- Detail panels -----------------------------------------------------------

function StartsWhen({ st, set }) {
    const t = useDashTokens();
    const used = st.steps.map(serviceOf).filter(Boolean);
    const flip = (k) => (on) => set({ trig: { ...st.trig, [k]: on } });
    const { schedule } = triggerText(st);
    return (
        <>
            <div className="flex flex-col">
                <SectionLabel variant="sans" weight="regular" className="pt-1">
                    Starts when
                </SectionLabel>
                <SubHeading3
                    as="h2"
                    padding={false}
                    title="What starts a job"
                />
                <Caption>Turn on any that should start a job.</Caption>
            </div>
            <TriggerRow
                first
                tight
                label="Queue jobs"
                on={st.queue}
                onFlip={(on) => set({ queue: on })}
            >
                {null}
            </TriggerRow>
            {!st.queue ? (
                <div className="flex items-center gap-2">
                    <Caption>Up to</Caption>
                    {["2", "3", "5", "No limit"].map((o) => (
                        <ButtonIcon3
                            key={o}
                            text={o}
                            ariaPressed={st.par === o}
                            onClick={() => set({ par: o })}
                        />
                    ))}
                </div>
            ) : null}
            <ServiceCard name="Dash">
                <TriggerRow
                    first
                    label="By hand, or by asking the lead"
                    on
                    disabled
                />
                <TriggerRow
                    label="On a schedule"
                    meta={st.trig.sched ? schedule : null}
                    on={!!st.trig.sched}
                    onFlip={flip("sched")}
                >
                    <div className="flex flex-col gap-2.5">
                        <div className="flex items-center gap-1.5">
                            {DAYS.map((d, i) => (
                                <ButtonIcon3
                                    key={i}
                                    text={d}
                                    ariaLabel={DAY_NAMES[i]}
                                    ariaPressed={!!st.days[i]}
                                    shape="square"
                                    onClick={() => {
                                        const days = st.days.slice();
                                        days[i] = days[i] ? 0 : 1;
                                        set({ days });
                                    }}
                                />
                            ))}
                        </div>
                        <div className="flex items-center gap-2">
                            <Caption>at</Caption>
                            <InputText
                                ariaLabel="Time"
                                value={st.time}
                                onChange={(v) => set({ time: v })}
                                className="w-20"
                                height="h-8"
                                padding="px-2.5"
                                inputClassName="font-mono text-xs"
                            />
                            {["07:00", "09:00", "17:00"].map((x) => (
                                <Button2
                                    key={x}
                                    title={x}
                                    size="sm"
                                    onClick={() => set({ time: x })}
                                />
                            ))}
                        </div>
                    </div>
                </TriggerRow>
                <TriggerRow
                    label="An event is published"
                    on={!!st.trig.event}
                    onFlip={flip("event")}
                >
                    <SelectInput
                        size="sm"
                        ariaLabel="Event"
                        value="prNeedsDocs"
                        options={[
                            "prNeedsDocs",
                            "ticketSelected",
                            "jobFinished",
                        ].map((v) => ({ value: v, label: v }))}
                    />
                </TriggerRow>
                <TriggerRow
                    label="After another workflow finishes"
                    on={!!st.trig.other}
                    onFlip={flip("other")}
                >
                    <SelectInput
                        size="sm"
                        ariaLabel="Workflow to follow"
                        className="flex-1"
                        value="Release notes"
                        options={[
                            { value: "Release notes", label: "Release notes" },
                        ]}
                    />
                    <SelectInput
                        size="sm"
                        ariaLabel="When"
                        value="passed"
                        options={[
                            { value: "passed", label: "If it passed" },
                            { value: "always", label: "Always" },
                        ]}
                    />
                </TriggerRow>
            </ServiceCard>
            {Object.keys(SERVICES)
                .filter((s) => used.includes(s))
                .map((s) => (
                    <ServiceCard key={s} name={s}>
                        {SERVICES[s].map(([k, label, fields], i) => (
                            <TriggerRow
                                key={k}
                                first={i === 0}
                                label={label}
                                on={!!st.trig[k]}
                                onFlip={flip(k)}
                            >
                                {fields.map((opts, j) => (
                                    <SelectInput
                                        size="sm"
                                        key={j}
                                        ariaLabel={`${label}: option ${j + 1}`}
                                        value={opts[0]}
                                        options={opts.map((o) => ({
                                            value: o,
                                            label: o,
                                        }))}
                                    />
                                ))}
                            </TriggerRow>
                        ))}
                    </ServiceCard>
                ))}
        </>
    );
}

function BotDetail({ st, set, step, idx, footer }) {
    const t = useDashTokens();
    const def = MAX_TURNS[step.name] || 40;
    const turns = step.mt != null ? step.mt : def;
    const tries = step.redos != null ? step.redos : 3;
    const patch = (p) => {
        const steps = st.steps.slice();
        steps[idx] = { ...step, ...p };
        set({ steps });
    };
    const sv = serviceOf(step);
    const works = sv ? WORKS_IN[sv] : null;
    const chosen = works ? st.win[idx] || works[2] : [];
    const summary = [
        ["SOUL.md", step.soul],
        ["Skills", step.skills],
        ["Tools", step.tools],
        ["Model", "Team default · Standard"],
    ];
    return (
        <>
            <DetailHead
                kicker={`Step ${idx + 1}`}
                title={step.name}
                action={
                    <Button2 title="Edit bot" size="sm" onClick={() => {}} />
                }
            />
            <Field label="Which bot">
                <SelectInput
                    size="sm"
                    ariaLabel="Which bot"
                    value={step.name}
                    options={[step.name, "Docs", "Security scan"].map((v) => ({
                        value: v,
                        label: v,
                    }))}
                />
                <Caption>
                    Any of your bots, or make a new one for this step.
                </Caption>
            </Field>
            <Card variant="outline" padding="px-3 py-2.5">
                <div
                    className="grid gap-x-2.5 gap-y-1.5 text-sm"
                    style={{ gridTemplateColumns: "80px minmax(0,1fr)" }}
                >
                    {summary.map(([k, v]) => (
                        <React.Fragment key={k}>
                            <span className={`text-xs ${t.muted}`}>{k}</span>
                            <span className={t.text}>{v}</span>
                        </React.Fragment>
                    ))}
                </div>
            </Card>
            <div className="flex items-end gap-4">
                <Stepper
                    label="Number of tries"
                    value={tries}
                    min={0}
                    max={9}
                    onChange={(v) => patch({ redos: v })}
                />
                <Stepper
                    label="Max turns per try"
                    value={turns}
                    min={5}
                    max={200}
                    step={5}
                    onChange={(v) => patch({ mt: v })}
                    after={
                        turns === def ? (
                            <Caption>bot default</Caption>
                        ) : (
                            <Button3
                                title={`Use bot default (${def})`}
                                size="sm"
                                onClick={() => patch({ mt: null })}
                            />
                        )
                    }
                />
            </div>
            {works ? (
                <Field label={`${works[0]} it works in`}>
                    <Caption>
                        {step.name} uses {sv} (from its tools), so this step
                        asks where. The list comes from {sv}.
                    </Caption>
                    <Card variant="outline" padding="p-0">
                        {works[1].map((name, i) => {
                            const on = chosen.includes(name);
                            const flip = (next) =>
                                set({
                                    win: {
                                        ...st.win,
                                        [idx]: next
                                            ? [...chosen, name]
                                            : chosen.filter((x) => x !== name),
                                    },
                                });
                            return (
                                <div
                                    key={name}
                                    style={{
                                        borderTop: i
                                            ? "1px solid var(--hairline)"
                                            : undefined,
                                    }}
                                >
                                    <ListRow
                                        className="rounded-none"
                                        chosen={on}
                                        leading={
                                            <Checkbox
                                                checked={on}
                                                onChange={flip}
                                                ariaLabel={name}
                                            />
                                        }
                                        title={
                                            <span className="block font-normal leading-tight">
                                                {name}
                                            </span>
                                        }
                                        onClick={() => flip(!on)}
                                    />
                                </div>
                            );
                        })}
                    </Card>
                </Field>
            ) : (
                <Caption>
                    {step.name} uses no outside services, so there&apos;s
                    nothing to point it at.
                </Caption>
            )}
            {footer}
        </>
    );
}

function CheckDetail({ st, set, step, idx, footer }) {
    const kind = checkKind(step);
    const fail = step.fail || "back";
    const patch = (p) => {
        const steps = st.steps.slice();
        steps[idx] = { ...step, ...p };
        set({ steps });
    };
    const bots = st.steps.filter((x) => x.k === "bot").map((x) => x.name);
    const before = st.steps.slice(0, idx);
    const vars = [];
    if (st.trig["jira.new"]) vars.push(["{ticket}", "From the trigger (Jira)"]);
    const gh = before
        .map((x, i) => [x, i])
        .filter(([x]) => /^GitHub/.test(x.tools || ""))
        .pop();
    if (gh)
        vars.push(["{repo}", `From ${gh[0].name}'s repos (step ${gh[1] + 1})`]);
    const push = before
        .map((x, i) => [x, i])
        .filter(([x]) => /push/.test(x.tools || ""))
        .pop();
    if (push)
        vars.push(["{branch}", `From ${push[0].name} (step ${push[1] + 1})`]);
    vars.push([
        "{workspace}",
        "From Dash: the folder it prepared for this job",
    ]);
    const cmd = kind === "cmd" ? step.cmd : "";
    return (
        <>
            <DetailHead kicker={`Step ${idx + 1}`} title={step.name} />
            <SegmentedControl
                ariaLabel="Kind of check"
                size="sm"
                value={kind}
                onChange={(v) =>
                    patch({
                        kind: v,
                        cmd:
                            v === "cmd" && kind !== "cmd"
                                ? "npm test"
                                : step.cmd,
                    })
                }
                options={[
                    { value: "lib", label: "Pick a check" },
                    { value: "cmd", label: "Run a command" },
                    { value: "bot", label: "A bot's verdict" },
                ]}
            />
            {kind === "lib" ? (
                <Card variant="outline" padding="p-0">
                    {CHECK_LIBRARY.map(([group, items], g) => (
                        <div
                            key={group}
                            style={{
                                borderTop: g
                                    ? "1px solid var(--hairline-strong)"
                                    : undefined,
                            }}
                        >
                            <SectionLabel
                                variant="sans"
                                weight="semibold"
                                className="px-3 pt-2.5 pb-1"
                            >
                                {group}
                            </SectionLabel>
                            {items.map(([value, label]) => (
                                // One option per row, so the rows can be
                                // split by hairlines; the shared name keeps
                                // them one radio group.
                                <div
                                    key={value}
                                    className="px-3 py-1"
                                    style={{
                                        borderTop: "1px solid var(--hairline)",
                                        background:
                                            libGuess(step) === value
                                                ? "var(--accent-soft)"
                                                : undefined,
                                    }}
                                >
                                    <RadioGroup
                                        name={`check-${idx}`}
                                        value={libGuess(step)}
                                        onChange={(v) =>
                                            patch({
                                                kind: "lib",
                                                libId: v,
                                                cmd: `check: ${v}`,
                                            })
                                        }
                                        options={[{ value, label }]}
                                    />
                                </div>
                            ))}
                        </div>
                    ))}
                </Card>
            ) : null}
            {kind === "cmd" ? (
                <>
                    <InputText
                        ariaLabel="Command"
                        placeholder="e.g. npm test"
                        value={cmd}
                        onChange={(v) => patch({ cmd: v })}
                        inputClassName="font-mono"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                        <Caption>Insert:</Caption>
                        {vars.map(([v, src]) => (
                            <Tooltip key={v} content={src}>
                                <Button2
                                    title={v}
                                    size="sm"
                                    className="font-mono"
                                    onClick={() =>
                                        patch({ cmd: `${cmd} ${v}`.trim() })
                                    }
                                />
                            </Tooltip>
                        ))}
                    </div>
                </>
            ) : null}
            {kind === "bot" ? (
                <div className="flex items-center gap-2">
                    <SelectInput
                        size="sm"
                        ariaLabel="Bot"
                        value={step.back === "Coder" ? "Reviewer" : step.back}
                        options={bots.map((b) => ({ value: b, label: b }))}
                    />
                    <Caption>passes when it</Caption>
                    <SelectInput
                        size="sm"
                        ariaLabel="Passes when"
                        value="approves"
                        options={[
                            { value: "approves", label: "approves" },
                            { value: "clean", label: "finds no problems" },
                        ]}
                    />
                </div>
            ) : null}
            <Card
                variant="outline"
                title="If it fails"
                padding="px-3.5 pt-2.5 pb-3.5"
            >
                <div className="flex flex-col gap-2.5">
                    <SegmentedControl
                        ariaLabel="If it fails"
                        size="sm"
                        value={fail}
                        onChange={(v) => patch({ fail: v })}
                        options={[
                            { value: "back", label: "Send back" },
                            { value: "ask", label: "Ask me" },
                            { value: "keep", label: "Keep going" },
                            { value: "stop", label: "Stop the job" },
                        ]}
                    />
                    {fail === "back" ? (
                        <Field label="To">
                            <SelectInput
                                size="sm"
                                ariaLabel="Send back to"
                                value={step.back}
                                onChange={(v) => patch({ back: v })}
                                options={bots.map((b) => ({
                                    value: b,
                                    label: b,
                                }))}
                            />
                        </Field>
                    ) : null}
                </div>
            </Card>
            {footer}
        </>
    );
}

function StopDetail({ step, idx, footer }) {
    const [wait, setWait] = useState("keep");
    return (
        <>
            <DetailHead kicker={`Step ${idx + 1}`} title={step.name} />
            <Field label="If nobody answers">
                <SelectInput
                    size="sm"
                    ariaLabel="If nobody answers"
                    value={wait}
                    onChange={setWait}
                    options={[
                        { value: "keep", label: "Keep waiting" },
                        { value: "day", label: "Stop the job after a day" },
                    ]}
                />
            </Field>
            {footer}
        </>
    );
}

function EndDetail({ st }) {
    const email = st.preset === "email";
    const done = email
        ? ["Note exists in the vault", "Every summary links its email"]
        : ["CI is green", "PR links its ticket", "Ticket is in Review"];
    const shows = email ? "Notes widget" : "Job run widget";
    return (
        <>
            <DetailHead
                kicker="When it ends"
                title="After the last step, pass or fail"
            />
            {!email ? (
                <Field label="Clean up">
                    <SelectInput
                        size="sm"
                        ariaLabel="Clean up"
                        value="remove"
                        options={[
                            { value: "remove", label: "Remove the workspace" },
                            {
                                value: "keep",
                                label: "Keep it a day if the job failed",
                            },
                        ]}
                    />
                </Field>
            ) : null}
            <Field label="Done when these pass">
                <Caption>
                    Set in the dashboard brief. Dash checks them after the last
                    step; a failure goes back to the step that can fix it.
                </Caption>
                <div className="flex flex-wrap gap-2">
                    {done.map((d) => (
                        <StatusBadge
                            dot={false}
                            key={d}
                            state="success"
                            label={d}
                        />
                    ))}
                </div>
                <div>
                    <Button2
                        title="Change in the brief"
                        size="sm"
                        onClick={() => {}}
                    />
                </div>
            </Field>
            <Field label="Tell me how it went">
                <SelectInput
                    size="sm"
                    ariaLabel="Tell me how it went"
                    value="rail"
                    options={[
                        { value: "rail", label: "In the Activity rail" },
                        { value: "slack", label: "In Slack" },
                        { value: "fail", label: "Only if it failed" },
                    ]}
                />
            </Field>
            <Field label="Show the result in">
                <SelectInput
                    size="sm"
                    ariaLabel="Show the result in"
                    value={shows}
                    options={[{ value: shows, label: shows }]}
                />
                <div className="flex items-center gap-2">
                    <Caption>
                        The {shows} isn&apos;t on this dashboard yet.
                    </Caption>
                    <Button2 title="Add it here" size="sm" onClick={() => {}} />
                </div>
            </Field>
        </>
    );
}

// ---- The screen --------------------------------------------------------------

function Workflow({ initialSel = "start", preset = "code" }) {
    const [st, setSt] = useState(() => fresh(preset, initialSel));
    const set = (p) => setSt((s) => ({ ...s, ...p }));
    const t = useDashTokens();
    const end = st.steps.length;

    const insert = (i, k) => {
        const lastBot = st.steps
            .slice(0, i)
            .filter((x) => x.k === "bot")
            .pop();
        const item =
            k === "bot"
                ? {
                      k: "bot",
                      name: "New step",
                      soul: "—",
                      skills: "—",
                      tools: "—",
                  }
                : k === "check"
                  ? {
                        k: "check",
                        name: "New check",
                        cmd: "",
                        back: lastBot ? lastBot.name : "the bot before it",
                    }
                  : { k: "stop", name: "You approve" };
        set({
            steps: [...st.steps.slice(0, i), item, ...st.steps.slice(i)],
            sel: i,
        });
    };
    const move = (d) => {
        const i = st.sel;
        const j = i + d;
        if (typeof i !== "number" || j < 0 || j >= end) return;
        const steps = st.steps.slice();
        [steps[i], steps[j]] = [steps[j], steps[i]];
        set({ steps, sel: j });
    };
    const remove = () => {
        const i = st.sel;
        const item = st.steps[i];
        let steps = st.steps.filter((x, j) => j !== i);
        let fixed = "";
        if (item.k === "bot") {
            const prev = steps
                .slice(0, i)
                .filter((x) => x.k === "bot")
                .pop();
            const to = prev ? prev.name : "the next bot";
            let n = 0;
            steps = steps.map((x) => {
                if (x.k === "check" && x.back === item.name) {
                    n += 1;
                    return { ...x, back: to };
                }
                return x;
            });
            if (n)
                fixed = ` ${n} ${n > 1 ? "checks" : "check"} that sent work back to ${item.name} now send it to ${to}.`;
        }
        set({
            steps,
            sel: "start",
            removed: { item, idx: i, prev: st.steps, fixed },
        });
    };
    const undo = () =>
        set({ steps: st.removed.prev, sel: st.removed.idx, removed: null });
    const acceptSuggestion = () => {
        const i = st.steps.findIndex((x) => x.cmd === "npm run lint");
        const steps = [
            ...st.steps.slice(0, i + 1),
            { k: "check", name: "Tests pass", cmd: "npm test", back: "Coder" },
            ...st.steps.slice(i + 1),
        ];
        set({ steps, sug: "added", sel: i + 1 });
    };

    const cur = typeof st.sel === "number" ? st.steps[st.sel] : null;
    const footer = (
        <StepFooter
            onUp={() => move(-1)}
            onDown={() => move(1)}
            onRemove={remove}
        />
    );
    const { line } = triggerText(st);
    const hasSug = st.preset === "code" && st.sug === "open";

    return (
        // The preview frame pads its story by 20px; the screen fills it edge
        // to edge like the mockup.
        <div className="flex flex-col" style={{ minHeight: 900, margin: -20 }}>
            <div
                className="flex items-center gap-2.5 px-6 py-3"
                style={{
                    borderBottom: "1px solid var(--hairline)",
                    minHeight: 66,
                }}
            >
                <Button3 title="← Code Factory" onClick={() => {}} />
                <Caption>Workflows /</Caption>
                <SelectInput
                    variant="heading"
                    ariaLabel="Workflow"
                    value={st.preset}
                    onChange={(v) => setSt(fresh(v))}
                    options={[
                        { value: "code", label: "Fix DASH bugs" },
                        { value: "email", label: "Email digest" },
                    ]}
                />
                <StatusBadge
                    dot={false}
                    state={st.on ? "success" : "warning"}
                    label={st.on ? "On" : "Draft · off"}
                />
                {hasSug ? (
                    <StatusBadge dot={false} state="info">
                        1 suggestion · shown in the line
                    </StatusBadge>
                ) : null}
            </div>
            <div className="flex flex-1">
                <section
                    className="flex-1 min-w-0 flex flex-col px-6 py-4"
                    aria-label="Steps"
                >
                    <Block dashed selected={st.sel === "start"}>
                        <ListRow
                            className="rounded-none px-1.5 py-0.5"
                            onClick={() => set({ sel: "start" })}
                            ariaCurrent={st.sel === "start"}
                            icon={
                                <KindIcon
                                    icon="play"
                                    tile="var(--hairline-strong)"
                                    ink="var(--text)"
                                />
                            }
                            title={line}
                        />
                    </Block>
                    {st.removed ? (
                        <Toast className="mt-2.5">
                            <div className="flex items-center gap-2.5">
                                <span className="flex-1 text-sm">
                                    Removed step {st.removed.idx + 1}:{" "}
                                    {st.removed.item.name}.{st.removed.fixed}
                                </span>
                                <Button2
                                    title="Undo"
                                    size="sm"
                                    onClick={undo}
                                />
                            </div>
                        </Toast>
                    ) : null}
                    {st.steps.map((s, i) => (
                        <React.Fragment key={`${s.name}-${i}`}>
                            <Gap
                                label={`Add a step before step ${i + 1}`}
                                onAdd={(k) => insert(i, k)}
                            />
                            <StepRow
                                step={s}
                                n={i + 1}
                                selected={st.sel === i}
                                onPick={() => set({ sel: i })}
                            />
                            {hasSug && s.cmd === "npm run lint" ? (
                                <>
                                    <Gap plus={false} stem="var(--accent)" />
                                    {/* A suggestion in the line (rule 15):
                                        a ghost step, dashed in the accent. */}
                                    <div
                                        className="px-3.5 py-2.5"
                                        style={{
                                            border: "1.5px dashed var(--accent)",
                                            background: "var(--accent-soft)",
                                            borderRadius: 10,
                                        }}
                                    >
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-center justify-between">
                                                <SectionLabel variant="sans">
                                                    Suggested by Planner · from
                                                    the last 3 jobs
                                                </SectionLabel>
                                                <Caption>
                                                    would be step {i + 2}
                                                </Caption>
                                            </div>
                                            <ListRow
                                                className="rounded-none"
                                                icon={
                                                    <KindIcon
                                                        {...KINDS.check}
                                                    />
                                                }
                                                title="Tests pass"
                                                meta="npm test · Fails → back to Coder · up to 3 tries"
                                            />
                                            <span
                                                className={`text-sm ${t.text}`}
                                            >
                                                Why: Reviewer sent back 3 PRs
                                                this week because tests failed.
                                                Checking here, right after
                                                Coder, catches that before
                                                Reviewer spends time on it.
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    title="Add this step"
                                                    size="sm"
                                                    onClick={acceptSuggestion}
                                                />
                                                <Button2
                                                    title="Change it first"
                                                    size="sm"
                                                    onClick={acceptSuggestion}
                                                />
                                                <Button3
                                                    title="Not now"
                                                    size="sm"
                                                    onClick={() =>
                                                        set({ sug: "no" })
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : null}
                        </React.Fragment>
                    ))}
                    <Gap
                        label="Add a step at the end"
                        onAdd={(k) => insert(end, k)}
                    />
                    <Block dashed selected={st.sel === "end"}>
                        <ListRow
                            className="rounded-none px-1.5 py-0.5"
                            onClick={() => set({ sel: "end" })}
                            ariaCurrent={st.sel === "end"}
                            icon={
                                <KindIcon
                                    icon="stop"
                                    tile="var(--hairline-strong)"
                                    ink="var(--text)"
                                />
                            }
                            title={
                                st.preset === "email"
                                    ? "Tell me how it went · show today's note in the Notes widget"
                                    : "Clean up the workspace · tell me how it went"
                            }
                        />
                    </Block>
                    {/* A success-tinted box from the tokens (the mockup's
                        `.runbox`): this runs for real. */}
                    <div
                        className="mt-4 flex flex-col gap-2"
                        style={{
                            border: "1px solid color-mix(in srgb, var(--green) 45%, transparent)",
                            background: "var(--green-soft)",
                            borderRadius: 12,
                            padding: "12px 14px",
                        }}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <SubHeading3
                                as="h3"
                                padding={false}
                                title="Try it for real"
                            />
                            <Caption>then turn it on</Caption>
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                <SelectInput
                                    size="sm"
                                    ariaLabel="Sample to run"
                                    className="flex-1"
                                    value="sample"
                                    options={[
                                        {
                                            value: "sample",
                                            label:
                                                st.preset === "email"
                                                    ? "Today's inbox"
                                                    : "DASH-234 · formatBytes(1024)",
                                        },
                                    ]}
                                />
                                <Button
                                    title="Run a first job"
                                    onClick={() => {}}
                                />
                            </div>
                            <Caption>
                                A real job. It stops at every &quot;Stop for my
                                OK&quot; step, so nothing leaves Dash until you
                                say so.
                            </Caption>
                        </div>
                    </div>
                </section>
                <aside
                    className="flex-1 min-w-0"
                    style={{ borderLeft: "1px solid var(--hairline)" }}
                    aria-label="Details"
                >
                    <div
                        style={{
                            position: "sticky",
                            top: 0,
                            padding: "18px 22px",
                        }}
                    >
                        <Panel2
                            height=""
                            scrollable={false}
                            defaultPadding="px-4 py-3.5"
                        >
                            <div className="flex flex-col gap-3">
                                {st.sel === "start" ? (
                                    <StartsWhen st={st} set={set} />
                                ) : null}
                                {st.sel === "end" ? (
                                    <EndDetail st={st} />
                                ) : null}
                                {cur && cur.k === "bot" ? (
                                    <BotDetail
                                        st={st}
                                        set={set}
                                        step={cur}
                                        idx={st.sel}
                                        footer={footer}
                                    />
                                ) : null}
                                {cur && cur.k === "check" ? (
                                    <CheckDetail
                                        st={st}
                                        set={set}
                                        step={cur}
                                        idx={st.sel}
                                        footer={footer}
                                    />
                                ) : null}
                                {cur && cur.k === "stop" ? (
                                    <StopDetail
                                        key={st.sel}
                                        step={cur}
                                        idx={st.sel}
                                        footer={footer}
                                    />
                                ) : null}
                            </div>
                        </Panel2>
                    </div>
                </aside>
            </div>
        </div>
    );
}

// ---- Stories -----------------------------------------------------------------

const screen = (sel, mode, preset = "code") => {
    const Story = () => (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Workflow initialSel={sel} preset={preset} />
        </MockWrapper>
    );
    Story.parameters = { portalMode: mode };
    return Story;
};

/** "Starts when": the trigger picked (the mockup's first view). */
export const StartsWhenStep = screen("start", "dark");
/** A bot step: which bot, its summary, tries, where it works. */
export const BotStep = screen(0, "dark");
/** A check step: the kind of check and what happens if it fails. */
export const CheckStep = screen(1, "dark");
/** A "Stop for my OK" step. */
export const StopStep = screen(3, "dark");
/** "When it ends". */
export const WhenItEnds = screen("end", "dark");
/** The email digest, built from the same parts. */
export const EmailDigest = screen("start", "dark", "email");

export const StartsWhenStepLight = screen("start", "light");
export const BotStepLight = screen(0, "light");
export const CheckStepLight = screen(1, "light");
export const StopStepLight = screen(3, "light");
