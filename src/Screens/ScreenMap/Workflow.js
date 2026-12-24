import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { PanelHeader } from "../../Common/Composites/PanelHeader";
import { Panel, Panel2 } from "../../Common/Panel";
import { Modal } from "../../Common/Modal";
import { Card } from "../../Common/Card";
import { ActionMenu } from "../../Common/ActionMenu";
import { AlertBanner } from "../../Common/AlertBanner";
import { Tag } from "../../Common/Tag";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { SelectInput } from "../../Common/Input/SelectInput";
import { InputText } from "../../Common/Input/InputText";
import { Checkbox } from "../../Common/Input/Checkbox";
import { Switch } from "../../Common/Input/Switch";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { AddBotsWindow, TeamBotChoices, choiceFor } from "./Bots";
import {
    CHECKS,
    CheckPicker,
    KindLine,
    MADE_CHECK,
    Runs,
    kickerOf,
} from "./AppChecks";
import {
    BackTo,
    Changed,
    CODE_TEAM,
    H,
    Icon,
    JobCounts,
    LEADS,
    WithDock,
    col,
    row,
} from "./Frame";

/**
 * Place 4 of the screen map: the Workflow, one per dashboard. Its header
 * holds the run controls (Run now, Pause/Resume, Stop), Setup with its
 * status (every element each step's bot needs, checked on its own) and a link to
 * Jobs. "What starts a job" is the only place a job's start is set. The +
 * in the line adds a bot (picked from the team or made new, landing right
 * there), a check, or a stop for your OK. Adapted from Screens/Workflow
 * (DASH-281), which John approved as it is.
 */

// ---- Data ---------------------------------------------------------------------

export const CODE_STEPS = [
    {
        k: "bot",
        name: "Triage",
        soul: "Sorts incoming work: labels, sizes, routes",
        skills: "Ticket sizing",
        tools: "Jira (read, move), Slack (read)",
    },
    {
        k: "check",
        name: "Ticket has a size and a label",
        back: "Triage",
        kind: "lib",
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
    {
        k: "check",
        name: "Lint passes",
        cmd: "npm run lint",
        back: "Coder",
        kind: "cmd",
    },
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
        back: "Coder",
        kind: "bot",
    },
    { k: "stop", name: "You approve opening the PR" },
];

/**
 * Mark 99: a long workflow, John's Code Factory (2026-12-23): 8 bots, 17
 * checks and a stop for his OK. Each check goes back to its bot, unless said.
 */
const checksOf = (back, names, fail) =>
    names.map((name) => ({ k: "check", name, back, fail, kind: "lib" }));
// What a check costs, in the words of the app's checkCost.
const RULE = "Free · instant rule";
const COSTS = {
    "Setup passes": "No AI cost · time not known yet",
    "Validate passes": "No AI cost · time not known yet",
    "Reviewer approves": "AI · cost not known yet",
    "The PR's CI passes": "Free · waits for CI",
    "Lint passes": "No AI cost · time not known yet",
    "Review approved": "AI · cost not known yet",
};
const costText = (st) =>
    st.k === "stop" ? "Free · waits for you" : COSTS[st.name] || RULE;
const worker = (name, soul, tools) => ({
    k: "bot",
    name,
    soul,
    skills: "None",
    tools,
});
export const LONG_STEPS = [
    worker("Ticket Bot", "Picks the ticket and reads it", "Jira (read)"),
    ...checksOf("Ticket Bot", ["The ticket has acceptance items"]),
    worker("Triage", "Picks the repo and plans the fix", "Jira (read)"),
    ...checksOf(
        "Triage",
        ["A repo is picked", "The plan has a cause, a fix and a test"],
        "ask"
    ),
    { k: "stop", name: "Approve the plan" },
    worker("Workspace Bot", "Sets up the ticket's folder", "Commands"),
    ...checksOf("Workspace Bot", ["On the ticket's branch", "Setup passes"]),
    worker("Planner", "Turns the ticket into a short plan", "GitHub (read)"),
    ...checksOf("Planner", ["Every acceptance item has a test"]),
    worker("Coder", "Writes the change and its tests", "GitHub (read, push)"),
    ...checksOf("Coder", [
        "Only the planned files changed",
        "Gates unchanged",
        "Lockfile change is explained",
        "No new debug lines",
        "Changed source has tests",
        "Work is committed",
        "Validate passes",
        "Reviewer approves",
    ]),
    worker("PR Bot", "Opens the PR", "GitHub (push)"),
    ...checksOf("PR Bot", ["The PR's CI passes"], "stop"),
    worker("Merge Bot", "Merges the PR", "GitHub (merge)"),
    worker("Reporter", "Says how it went on the ticket", "Jira (comment)"),
    ...checksOf("Reporter", [
        "The ticket's folder is gone",
        "The ticket got its comment",
    ]),
];

// Only bots are numbered (mark 99): the number of the bot at or before `i`.
const botNo = (steps, i) =>
    steps.slice(0, i + 1).filter((x) => x.k === "bot").length;

/** The bot a check at `i` belongs to. */
const ownerOf = (steps, i) => {
    for (let j = i; j >= 0; j--) if (steps[j].k === "bot") return steps[j];
    return null;
};

/** "Coder · check 2 of 8", "Stop for my OK", "Step 3". */
const placeOf = (steps, i) => {
    const st = steps[i];
    if (st.k === "bot") return `Step ${botNo(steps, i)}`;
    const owner = ownerOf(steps, i);
    if (st.k === "stop")
        return `${owner ? owner.name : "First"} · stop for my OK`;
    const mine = steps
        .map((x, j) => j)
        .filter((j) => steps[j].k === "check" && ownerOf(steps, j) === owner);
    return `${owner ? owner.name : "First"} · check ${mine.indexOf(i) + 1} of ${mine.length}`;
};

/** The checks and stops of the bot at `i`, each with its place on the line. */
const checksAt = (steps, i) => {
    const out = [];
    for (let j = i + 1; j < steps.length && steps[j].k !== "bot"; j++)
        out.push({ st: steps[j], i: j });
    return out;
};

/** Where a failed check goes, as its row says it. */
const failText = (st) =>
    st.fail === "ask"
        ? "⏸ ask me"
        : st.fail === "stop"
          ? "✕ stop"
          : `↺ ${st.back}`;

export const SUMMARY_STEP = {
    k: "bot",
    name: "Mail summarizer",
    soul: "Summarizes my unread email in a few short lines",
    skills: "Summaries",
    tools: "Gmail (read)",
};

const KINDS = {
    bot: {
        icon: "diamond",
        label: "A bot does work",
        tile: "var(--accent-soft)",
        ink: "var(--accent-text)",
    },
    check: {
        icon: "check",
        label: "Check the work",
        tile: "var(--green-soft)",
        ink: "var(--green)",
    },
    stop: {
        icon: "pause",
        label: "Stop for my OK",
        tile: "var(--amber-soft)",
        ink: "var(--amber)",
    },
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

export const WORKFLOWS = {
    "Code Factory": {
        name: "Fix DASH bugs",
        steps: CODE_STEPS,
        sched: true,
        days: [1, 1, 1, 1, 1, 0, 0],
        time: "09:00",
        byHand: true,
        on: true,
        result: "Open tickets widget",
        item: "DASH-234 · formatBytes(1024)",
    },
    "Inbox summary": {
        name: "Inbox summary",
        steps: [],
        sched: false,
        days: [1, 1, 1, 1, 1, 0, 0],
        time: "08:00",
        byHand: true,
        on: false,
        result: "Unread email summary widget",
        item: "Today's unread email",
    },
};

const scheduleText = (w) => {
    const n = w.days.reduce((a, b) => a + b, 0);
    const days =
        n === 7
            ? "Every day"
            : n === 5 && !w.days[5] && !w.days[6]
              ? "Weekdays"
              : DAYS.filter((d, i) => w.days[i]).join(" ");
    return `${days} at ${w.time}`;
};

const startText = (w) =>
    w.sched
        ? `${scheduleText(w)}${w.byHand ? " · or when you ask" : ""}`
        : "Only when you ask. Click to add a schedule.";

// ---- Small composed parts (from Screens/Workflow) -----------------------------

function KindIcon({ icon, tile, ink }) {
    return (
        <span
            aria-hidden="true"
            className="flex items-center justify-center shrink-0 rounded-lg"
            style={{ width: 28, height: 28, background: tile, color: ink }}
        >
            <FontAwesomeIcon icon={icon} className="h-3 w-3" />
        </span>
    );
}

/** Picked: its outline in the accent, and nothing else (John, 2026-12-24). */
function Block({ dashed = false, selected, children }) {
    return (
        <div
            className="overflow-hidden shrink-0"
            style={{
                border: `1px ${dashed ? "dashed" : "solid"} ${selected ? "var(--accent)" : "var(--hairline-strong)"}`,
                borderRadius: 10,
            }}
        >
            {children}
        </div>
    );
}

/** The gap between blocks: the stem and its inline + (8 + 28 + 8 px). */
function Gap({ label, onAdd, kinds = Object.keys(KINDS) }) {
    return (
        <div style={{ position: "relative", height: 44, flexShrink: 0 }}>
            <div
                style={{
                    position: "absolute",
                    left: 28,
                    top: 0,
                    bottom: 0,
                    borderLeft: "2px solid var(--hairline-strong)",
                }}
            />
            <div style={{ position: "absolute", left: 16, top: 8 }}>
                <ActionMenu
                    variant="outline"
                    label={label}
                    icon="plus"
                    align="left"
                    items={kinds.map((k) => ({
                        key: k,
                        label: KINDS[k].label,
                        onSelect: () => onAdd(k),
                    }))}
                />
            </div>
        </div>
    );
}

function StepRow({ step, n, selected, onPick, checks = [] }) {
    const m = KINDS[step.k];
    const stops = checks.filter(({ st }) => st.k === "stop").length;
    const many = checks.length - stops;
    return (
        <Block selected={selected}>
            <ListRow
                className="rounded-none px-2 py-1"
                onClick={onPick}
                ariaLabel={n ? `Step ${n}: ${step.name}` : step.name}
                ariaCurrent={selected}
                icon={
                    <span style={row({ gap: 12 })}>
                        {n ? (
                            <Tag
                                rounded="rounded-full"
                                padding="p-0"
                                className="w-[22px] h-[22px]"
                            >
                                {n}
                            </Tag>
                        ) : null}
                        <KindIcon icon={m.icon} tile={m.tile} ink={m.ink} />
                    </span>
                }
                title={
                    <span className="font-semibold" style={{ fontSize: 14 }}>
                        {step.name}
                    </span>
                }
                control={
                    checks.length ? (
                        <Changed n="99">
                            <span style={row({ gap: 12, paddingRight: 8 })}>
                                {stops ? (
                                    <StatusBadge
                                        dot={false}
                                        state="warning"
                                        label="⏸ Your OK"
                                    />
                                ) : null}
                                {many ? (
                                    <Caption>
                                        {many === 1
                                            ? "1 check"
                                            : `${many} checks`}
                                    </Caption>
                                ) : null}
                            </span>
                        </Changed>
                    ) : null
                }
            />
        </Block>
    );
}

function Field({ label, children }) {
    const t = useDashTokens();
    return (
        <div style={col({ gap: 4 })}>
            <span className={`text-xs font-semibold ${t.text}`}>{label}</span>
            {children}
        </div>
    );
}

/**
 * One setting to a line: its name, and its − and + at the right. With a
 * default, a small "Dash default" while it's on it, else the way back to it.
 */
function Stepper({ label, value, onChange, min, max, step = 1, byDefault }) {
    const t = useDashTokens();
    return (
        <div style={row({ gap: 12, padding: "8px 12px" })}>
            <span className={`flex-1 text-sm ${t.text}`}>{label}</span>
            {byDefault === undefined ? null : value === byDefault ? (
                <Caption>Dash default</Caption>
            ) : (
                <Button3
                    size="sm"
                    title={`Use Dash default (${byDefault})`}
                    onClick={() => onChange(byDefault)}
                />
            )}
            <div style={row({ gap: 8 })}>
                <ButtonIcon3
                    icon="minus"
                    variant="outline"
                    size="sm"
                    ariaLabel={`Fewer: ${label}`}
                    onClick={() => onChange(Math.max(min, value - step))}
                />
                <span
                    className={`font-mono text-sm text-center ${t.text}`}
                    style={{ minWidth: 32 }}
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
            </div>
        </div>
    );
}

function DetailHead({ kicker, title, action = null, onTitle = null }) {
    return (
        <div
            style={row({
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: 12,
            })}
        >
            <div
                style={{
                    ...col(onTitle ? { gap: 4 } : undefined),
                    minWidth: 0,
                    flex: onTitle ? 1 : undefined,
                }}
            >
                <SectionLabel variant="sans" weight="regular" className="pt-1">
                    {kicker}
                </SectionLabel>
                {onTitle ? (
                    <InputText
                        ariaLabel="Name"
                        value={title}
                        onChange={onTitle}
                    />
                ) : (
                    <SubHeading3 as="h2" padding={false} title={title} />
                )}
            </div>
            {action}
        </div>
    );
}

function StepFooter({
    canUp = true,
    canDown = true,
    onUp,
    onDown,
    onRemove,
    what = "step",
    // Its Discard and Save, at the right; Remove then goes beside ↑ ↓.
    children = null,
}) {
    return (
        <div
            style={row({
                gap: 8,
                paddingTop: 12,
                borderTop: "1px solid var(--hairline)",
                // At the bottom of the full-height panel.
                marginTop: "auto",
            })}
        >
            <ButtonIcon3
                icon="arrow-up"
                variant="outline"
                size="sm"
                ariaLabel="Move up"
                disabled={!canUp}
                onClick={onUp}
            />
            <ButtonIcon3
                icon="arrow-down"
                variant="outline"
                size="sm"
                ariaLabel="Move down"
                disabled={!canDown}
                onClick={onDown}
            />
            {children ? null : <div style={{ flex: 1 }} />}
            <Button3
                title={`Remove ${what}`}
                size="sm"
                danger="text"
                onClick={onRemove}
            />
            {children ? <div style={{ flex: 1 }} /> : null}
            {children}
        </div>
    );
}

function TriggerRow({
    label,
    meta = null,
    on,
    onFlip,
    first = false,
    children,
}) {
    return (
        <div
            style={{
                borderTop: first ? undefined : "1px solid var(--hairline)",
            }}
        >
            <ListRow
                flush
                className="rounded-none py-1"
                title={<span className="text-xs font-normal">{label}</span>}
                meta={meta}
                control={
                    <Switch
                        size="sm"
                        checked={on}
                        onChange={onFlip}
                        ariaLabel={label}
                    />
                }
            />
            {on && children ? (
                <div
                    style={row({ flexWrap: "wrap", gap: 8, paddingBottom: 12 })}
                >
                    {children}
                </div>
            ) : null}
        </div>
    );
}

// ---- Detail panels ------------------------------------------------------------

function StartsWhen({ w, set, call1 }) {
    return (
        <>
            <div style={col()}>
                <SectionLabel variant="sans" weight="regular" className="pt-1">
                    Starts when
                </SectionLabel>
                <SubHeading3
                    as="h2"
                    padding={false}
                    title="What starts a job"
                />
                <Caption>
                    The only place a job&apos;s start is set. Turn on any that
                    should start one.
                </Caption>
            </div>
            {call1 === "B" ? (
                <Changed n="1B" block>
                    <TriggerRow first label="Queue jobs" on onFlip={() => {}} />
                </Changed>
            ) : null}
            <Card variant="outline" padding="px-4 pt-1 pb-2">
                <TriggerRow
                    first
                    label="By hand, or by asking the lead"
                    on={w.byHand}
                    onFlip={(on) => set({ byHand: on })}
                />
                <TriggerRow
                    label="On a schedule"
                    meta={w.sched ? scheduleText(w) : null}
                    on={w.sched}
                    onFlip={(on) => set({ sched: on })}
                >
                    <div style={col({ gap: 12 })}>
                        <div style={row({ gap: 8 })}>
                            {DAYS.map((d, i) => (
                                <ButtonIcon3
                                    key={i}
                                    text={d}
                                    ariaLabel={DAY_NAMES[i]}
                                    ariaPressed={!!w.days[i]}
                                    shape="square"
                                    onClick={() => {
                                        const days = w.days.slice();
                                        days[i] = days[i] ? 0 : 1;
                                        set({ days });
                                    }}
                                />
                            ))}
                        </div>
                        <div style={row({ gap: 8 })}>
                            <Caption>at</Caption>
                            <InputText
                                ariaLabel="Time"
                                value={w.time}
                                onChange={(v) => set({ time: v })}
                                className="w-20"
                                height="h-8"
                                padding="px-2"
                                inputClassName="font-mono text-xs"
                            />
                            {["07:00", "08:00", "09:00", "17:00"].map((x) => (
                                <ButtonIcon3
                                    key={x}
                                    text={x}
                                    ariaLabel={`At ${x}`}
                                    ariaPressed={w.time === x}
                                    shape="square"
                                    onClick={() => set({ time: x })}
                                />
                            ))}
                        </div>
                    </div>
                </TriggerRow>
                <TriggerRow
                    label="An event is published"
                    on={!!w.event}
                    onFlip={(on) => set({ event: on })}
                >
                    <SelectInput
                        size="sm"
                        ariaLabel="Event"
                        value="ticketSelected"
                        options={[
                            "ticketSelected",
                            "prNeedsDocs",
                            "jobFinished",
                        ].map((v) => ({ value: v, label: v }))}
                    />
                </TriggerRow>
                <TriggerRow
                    label="After another workflow finishes"
                    on={!!w.after}
                    onFlip={(on) => set({ after: on })}
                >
                    <SelectInput
                        size="sm"
                        ariaLabel="Workflow to follow"
                        value="Weekly triage"
                        options={[
                            {
                                value: "Weekly triage",
                                label: "Weekly triage · Probe",
                            },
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
            </Card>
        </>
    );
}

/** A part of the bot's panel: its heading, its buttons at the right, its box. */
function Section({ title, actions = null, children }) {
    return (
        <div
            role="group"
            aria-label={title}
            style={{ ...col({ gap: 8 }), paddingTop: 8 }}
        >
            <div
                style={row({
                    justifyContent: "space-between",
                    gap: 12,
                    minHeight: actions ? 32 : undefined,
                })}
            >
                <SubHeading3 as="h3" padding={false} title={title} />
                {actions ? <div style={row({ gap: 8 })}>{actions}</div> : null}
            </div>
            {children}
        </div>
    );
}

/**
 * Mark 99: a bot's checks and stops, in its own step panel, in the order they
 * run: drag or up and down, what each costs, and a trash to remove it.
 * Clicking one opens its settings here, with a way back to the bot.
 */
function BotChecks({
    name,
    checks,
    added = null,
    onPick,
    onMove,
    onRemove,
    onAdd,
}) {
    const [from, setFrom] = useState(null);
    return (
        <Changed n="99" block>
            <Section
                title="Checks"
                actions={
                    <>
                        <Button3 size="sm" onClick={() => onAdd("stop")}>
                            <Icon icon="plus" />
                            Add a stop for my OK
                        </Button3>
                        <Button2 size="sm" onClick={() => onAdd("check")}>
                            <Icon icon="plus" />
                            Add a check
                        </Button2>
                    </>
                }
            >
                <Card variant="outline" padding="p-0">
                    {checks.length ? (
                        <div role="list" aria-label={`${name}'s checks`}>
                            {checks.map(({ st, i }, at) => {
                                const m = KINDS[st.k];
                                return (
                                    <div
                                        role="listitem"
                                        key={`${st.name}-${i}`}
                                        draggable
                                        onDragStart={() => setFrom(i)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => {
                                            if (from !== null) onMove(from, i);
                                            setFrom(null);
                                        }}
                                        onDragEnd={() => setFrom(null)}
                                        style={{
                                            opacity: from === i ? 0.5 : 1,
                                            borderTop: at
                                                ? "1px solid var(--hairline)"
                                                : undefined,
                                        }}
                                    >
                                        <ListRow
                                            size="sm"
                                            className="rounded-none pr-2"
                                            leading={
                                                <span
                                                    title="Drag to reorder"
                                                    aria-hidden="true"
                                                    style={{ cursor: "grab" }}
                                                >
                                                    <Caption>⋮⋮</Caption>
                                                </span>
                                            }
                                            selected={i === added}
                                            onClick={() => onPick(i)}
                                            icon={
                                                <FontAwesomeIcon
                                                    icon={m.icon}
                                                    className="h-3 w-3"
                                                    style={{ color: m.ink }}
                                                />
                                            }
                                            title={
                                                <span className="text-xs font-semibold">
                                                    {st.name}
                                                </span>
                                            }
                                            meta={costText(st)}
                                            control={
                                                <div style={row({ gap: 4 })}>
                                                    {st.k === "check" ? (
                                                        <Caption className="font-mono whitespace-nowrap pr-2">
                                                            {failText(st)}
                                                        </Caption>
                                                    ) : null}
                                                    <ButtonIcon3
                                                        icon="arrow-up"
                                                        size="sm"
                                                        ariaLabel={`Move ${st.name} up`}
                                                        disabled={at === 0}
                                                        onClick={() =>
                                                            onMove(i, i - 1)
                                                        }
                                                    />
                                                    <ButtonIcon3
                                                        icon="arrow-down"
                                                        size="sm"
                                                        ariaLabel={`Move ${st.name} down`}
                                                        disabled={
                                                            at ===
                                                            checks.length - 1
                                                        }
                                                        onClick={() =>
                                                            onMove(i, i + 1)
                                                        }
                                                    />
                                                    <ButtonIcon3
                                                        icon="trash"
                                                        size="sm"
                                                        ariaLabel={`Remove ${st.name}`}
                                                        onClick={() =>
                                                            onRemove(i)
                                                        }
                                                    />
                                                </div>
                                            }
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div style={{ padding: "8px 12px" }}>
                            <Caption block>
                                No checks yet: {name}&apos;s work goes straight
                                on.
                            </Caption>
                        </div>
                    )}
                </Card>
            </Section>
        </Changed>
    );
}

function BotDetail({
    step,
    place,
    footer,
    onEditBot,
    teamBots = [],
    checks = null,
}) {
    const t = useDashTokens();
    const [tries, setTries] = useState(3);
    const [turns, setTurns] = useState(25);
    const summary = [
        ["SOUL.md", step.soul],
        ["Skills", step.skills],
        ["Tools", step.tools],
        ["Model", "Team default · Standard"],
    ];
    return (
        <>
            <DetailHead
                kicker={place}
                title={step.name}
                action={
                    <Button2 title="Edit bot" size="sm" onClick={onEditBot} />
                }
            />
            <Field label="Which bot">
                <SelectInput
                    size="sm"
                    ariaLabel="Which bot"
                    value={step.name}
                    options={[...new Set([step.name, ...teamBots])].map(
                        (v) => ({ value: v, label: v })
                    )}
                />
            </Field>
            <Card variant="outline" padding="px-3 py-3">
                <div
                    className="grid gap-x-3 gap-y-2 text-sm"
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
            <Changed n="99" block>
                <div role="group" aria-label="Limits">
                    <Card variant="outline" padding="p-0">
                        <Stepper
                            label="Number of tries"
                            value={tries}
                            min={1}
                            max={10}
                            onChange={setTries}
                        />
                        <div style={{ borderTop: "1px solid var(--hairline)" }}>
                            <Stepper
                                label="Max turns per try"
                                value={turns}
                                min={5}
                                max={200}
                                step={5}
                                byDefault={25}
                                onChange={setTurns}
                            />
                        </div>
                    </Card>
                </div>
            </Changed>
            {checks}
            {footer}
        </>
    );
}

/** + › A bot does work: pick one of the team's bots, or make a new one. */
/**
 * + › A bot does work: pick a bot from this team, from your other bots or
 * the registry (it joins the team and takes this step), or make a new one.
 */
function NewBotStep({ place, footer, team, onMake, onPick, onFind }) {
    return (
        <>
            <DetailHead kicker={place} title="New step" />
            <Changed n="31" block>
                <div style={col({ gap: 8 })}>
                    <Caption block>
                        Which bot? It lands here, as {place.toLowerCase()}.
                    </Caption>
                    <div style={row({ gap: 8 })}>
                        <Button2 size="sm" onClick={onFind}>
                            Find a bot: yours or the registry
                        </Button2>
                        <Changed n="66">
                            <Button3 size="sm" onClick={onMake}>
                                + Make a new bot
                            </Button3>
                        </Changed>
                    </div>
                    <SectionLabel variant="sans" weight="semibold">
                        On this team
                    </SectionLabel>
                    <TeamBotChoices team={team} onPick={onPick} />
                </div>
            </Changed>
            {footer}
        </>
    );
}

const FAILS = [
    { value: "back", label: "Send back" },
    { value: "ask", label: "Ask me" },
    { value: "keep", label: "Keep going" },
    { value: "stop", label: "Stop the job" },
];

function IfItFails({ fail, onFail, back }) {
    return (
        <Card variant="outline" title="If it fails" padding="px-4 pt-2 pb-4">
            <div style={col({ gap: 12 })}>
                <SegmentedControl
                    ariaLabel="If it fails"
                    size="sm"
                    value={fail}
                    onChange={onFail}
                    options={FAILS}
                />
                {fail === "back" ? (
                    <Field label="To">
                        <SelectInput
                            size="sm"
                            ariaLabel="Send back to"
                            value={back}
                            options={[{ value: back, label: back }]}
                        />
                    </Field>
                ) : null}
            </div>
        </Card>
    );
}

/** A new check's last row: Cancel, and Add check, which puts it on the bot. */
function AddFooter({ why = null, onCancel, onAdd }) {
    return (
        <div
            style={{
                ...row({ justifyContent: "flex-end", gap: 8 }),
                paddingTop: 12,
                borderTop: "1px solid var(--hairline)",
                marginTop: "auto",
            }}
        >
            <Button3 title="Cancel" size="sm" onClick={onCancel} />
            <Button
                title="Add check"
                size="sm"
                disabled={!!why}
                tooltip={why || undefined}
                onClick={onAdd}
            />
        </div>
    );
}

/**
 * A new check's first page (95, 96). Pick a check lists the library: a click
 * opens that check's page. Run a command and A bot's verdict have their
 * settings here. Nothing is on the bot until Add check (John, 2026-12-24).
 */
function AddCheckPanel({ owner, seen, onPick, onMake, onCancel, onAdd }) {
    const [kind, setKind] = useState("lib");
    const [cmd, setCmd] = useState("");
    const [fail, setFail] = useState("back");
    return (
        <>
            <DetailHead
                kicker={`${owner} · new check`}
                title="Add a check"
                action={
                    <Changed n="96">
                        <Button2
                            size="sm"
                            ariaLabel="New check"
                            onClick={onMake}
                        >
                            <Icon icon="plus" />
                            New check
                        </Button2>
                    </Changed>
                }
            />
            <SegmentedControl
                ariaLabel="Kind of check"
                size="sm"
                value={kind}
                onChange={setKind}
                options={[
                    { value: "lib", label: "Pick a check" },
                    { value: "cmd", label: "Run a command" },
                    { value: "bot", label: "A bot's verdict" },
                ]}
            />
            {kind === "lib" ? (
                <CheckPicker seen={seen} onPick={onPick} />
            ) : null}
            {kind === "cmd" ? (
                <InputText
                    ariaLabel="Command"
                    placeholder="npm test"
                    value={cmd}
                    onChange={setCmd}
                    inputClassName="font-mono"
                />
            ) : null}
            {kind === "bot" ? (
                <div style={row({ gap: 8 })}>
                    <SelectInput
                        size="sm"
                        ariaLabel="Bot"
                        value="Reviewer"
                        options={[{ value: "Reviewer", label: "Reviewer" }]}
                    />
                    <Caption>passes when it approves</Caption>
                </div>
            ) : null}
            {kind !== "lib" ? (
                <>
                    <IfItFails fail={fail} onFail={setFail} back={owner} />
                    <AddFooter
                        why={
                            kind === "cmd" && !cmd.trim()
                                ? "Type a command first"
                                : null
                        }
                        onCancel={onCancel}
                        onAdd={() =>
                            onAdd(
                                kind === "cmd"
                                    ? "Command passes"
                                    : "Review approved"
                            )
                        }
                    />
                </>
            ) : null}
        </>
    );
}

/**
 * One check: what it checks, its settings and If it fails. A package's or a
 * built-in one is read only, with Duplicate for a copy of yours. `onAdd`: it's
 * new; else its changes wait for Save (John, 2026-12-24).
 */
function CheckPage({ check, place, back, footer, onAdd = null, onCancel }) {
    const t = useDashTokens();
    const mine = check.source === "yours";
    const [name, setName] = useState(check.name);
    const [fail, setFail] = useState("back");
    const inputs =
        check.kind === "command"
            ? [["command", "Command", check.runs.join("\n")], ...check.inputs]
            : check.inputs;
    const [vals, setVals] = useState(() =>
        Object.fromEntries(inputs.map(([k, , def]) => [k, def]))
    );
    const dirty =
        name !== check.name ||
        fail !== "back" ||
        inputs.some(([k, , def]) => vals[k] !== def);
    const discard = () => {
        setName(check.name);
        setFail("back");
        setVals(Object.fromEntries(inputs.map(([k, , def]) => [k, def])));
    };
    return (
        <>
            <DetailHead
                kicker={place}
                title={name}
                onTitle={mine ? setName : null}
                action={
                    mine ? null : (
                        <Button2 size="sm" ariaLabel="Duplicate">
                            <Icon icon="clone" />
                            Duplicate
                        </Button2>
                    )
                }
            />
            <Card variant="outline" padding="px-4 py-3">
                <div style={col({ gap: 8 })}>
                    <div style={col({ gap: 4 })}>
                        <span className={`text-xs ${t.muted}`}>
                            What it checks
                        </span>
                        <span className={`text-sm ${t.text}`}>
                            {check.what}
                        </span>
                    </div>
                    {["rules", "script"].includes(check.kind) ? (
                        <Runs check={check} />
                    ) : null}
                    <KindLine check={check} />
                    {mine ? null : (
                        <Caption block>
                            {`${kickerOf(check).split(" · ")[0]}: read only. Use it as it is, or duplicate it to change it.`}
                        </Caption>
                    )}
                </div>
            </Card>
            {inputs.length ? (
                <div role="group" aria-label="Settings" style={col({ gap: 8 })}>
                    <SubHeading3 as="h3" padding={false} title="Settings" />
                    <Card variant="outline" padding="p-0">
                        {inputs.map(([k, label], at) => (
                            <div
                                key={k}
                                className="grid items-center gap-3 px-3 py-2"
                                style={{
                                    gridTemplateColumns:
                                        "minmax(0,2fr) minmax(0,3fr)",
                                    borderTop: at
                                        ? "1px solid var(--hairline)"
                                        : undefined,
                                }}
                            >
                                <span className="text-sm">{label}</span>
                                {mine ? (
                                    <InputText
                                        ariaLabel={label}
                                        value={vals[k]}
                                        onChange={(v) =>
                                            setVals((x) => ({ ...x, [k]: v }))
                                        }
                                    />
                                ) : (
                                    <span className={`text-sm ${t.muted}`}>
                                        {vals[k] || "None"}
                                    </span>
                                )}
                            </div>
                        ))}
                    </Card>
                </div>
            ) : null}
            <IfItFails fail={fail} onFail={setFail} back={back} />
            {onAdd ? (
                <AddFooter onCancel={onCancel} onAdd={() => onAdd(name)} />
            ) : (
                <StepFooter {...footer} what="check">
                    <Button3
                        title="Discard"
                        size="sm"
                        disabled={!dirty}
                        onClick={discard}
                    />
                    <Button title="Save" size="sm" disabled={!dirty} />
                </StepFooter>
            )}
        </>
    );
}

function StopDetail({ step, place, footer }) {
    return (
        <>
            <DetailHead kicker={place} title={step.name} />
            <Field label="If nobody answers">
                <SelectInput
                    size="sm"
                    ariaLabel="If nobody answers"
                    value="keep"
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

/**
 * Call 1 B: how jobs run stays on the Workflow. With nothing picked in the
 * line, the right panel is How it runs (mark 57). No standard format row:
 * every team's bots always use the standard handoff; Budget… is the
 * workflow's own budget (both John 2026-12-16).
 */
function HowItRuns() {
    const [askStart, setAskStart] = useState(true);
    const [askMerge, setAskMerge] = useState(true);
    return (
        <Changed n="57" block>
            <div style={col({ gap: 12 })}>
                <DetailHead kicker="The whole workflow" title="How it runs" />
                <Field label="Stop and ask me before">
                    <Card variant="outline" padding="px-4 pt-1 pb-2">
                        <TriggerRow
                            first
                            label="Starting the work"
                            on={askStart}
                            onFlip={setAskStart}
                        />
                        <TriggerRow
                            label="Merging"
                            on={askMerge}
                            onFlip={setAskMerge}
                        />
                    </Card>
                </Field>
                {/* The budget is the workflow's (John 2026-12-16): one per
                    workflow, set here. */}
                <div>
                    <Button2 title="Budget…" size="sm" />
                </div>
            </div>
        </Changed>
    );
}

function EndDetail({ w, call3 }) {
    return (
        <>
            <DetailHead
                kicker="When it ends"
                title="After the last step, pass or fail"
            />
            <Field label="Tell me how it went">
                <SelectInput
                    size="sm"
                    ariaLabel="Tell me how it went"
                    value="lead"
                    options={[{ value: "lead", label: "In the lead's panel" }]}
                />
            </Field>
            <Field label="Show the result in">
                <Changed n={call3 === "B" ? "3B" : "6"} block>
                    <SelectInput
                        size="sm"
                        ariaLabel="Show the result in"
                        value={w.result}
                        options={[{ value: w.result, label: w.result }]}
                    />
                </Changed>
            </Field>
            <Field label="Done when these pass">
                <div style={row({ flexWrap: "wrap", gap: 8 })}>
                    {(w.steps.length > 1
                        ? ["CI is green", "PR links its ticket"]
                        : ["The summary isn't empty"]
                    ).map((d) => (
                        <StatusBadge
                            dot={false}
                            key={d}
                            state="success"
                            label={d}
                        />
                    ))}
                </div>
                <div>
                    <Button2 title="Change in the brief" size="sm" />
                </div>
            </Field>
        </>
    );
}

// ---- Setup: every element each step's bot needs, checked on its own ---------

/**
 * Replaces Test (marks 5, 58–60; owner, 2026-12-15): someone who downloads
 * a workflow has no test data, so there's no test item and no test job.
 * Instead "each element of a bot that is required to actually perform the
 * task" is checked, on its own, when the Workflow opens and whenever the
 * team, its bots or their connections change. The panel lists each step's
 * bot in workflow order (the lead isn't a step) and, under it, one row per
 * thing it needs, each ✓ or ✗ with a plain reason. A ✗ row's button opens
 * the app's own place for it (no forms in the panel; owner, 2026-12-15):
 * Connect → Settings › Providers & tools at that service's setup, Sign in →
 * Settings › AI models, a required value → Dashboard settings › Team.
 * `need` names the problem a row waits on; fixing it once fixes it for
 * every bot that needs it.
 */
const CLAUDE = { label: "AI model: Claude", ok: "Signed in", need: "model" };
const GITHUB = (bot, can) => ({
    label: "GitHub",
    need: "github",
    fix: "connect",
    svc: "GitHub",
    ok: `Connected as trops · ${can}`,
    fail: `Not connected. ${bot} uses it to ${can}.`,
});
const FOLDER = (bot) => ({
    label: "Work folder",
    need: "folder",
    fix: "team",
    ok: "~/Code/dash",
    fail: `Empty. ${bot} works on the code there.`,
});
const REPOS = { label: "Repos", ok: "dash-core, dash-electron, dash-react" };
const BRANCH = { label: "Base branch", ok: "master" };
const REPO_ACCESS = (can) => ({
    label: "Repo access",
    need: "github",
    fix: "connect",
    svc: "GitHub",
    ok: `Can ${can} all 3 repos`,
    fail: "Connect GitHub first",
});

export const SETUP_NEEDS = {
    "Code Factory": [
        {
            bot: "Triage",
            rows: [
                CLAUDE,
                {
                    label: "Jira",
                    need: "jira",
                    fix: "connect",
                    svc: "Jira",
                    entry: "Atlassian (Jira + Confluence)",
                    ok: "Connected as databake · read, move",
                    fail: "Not connected. Triage reads and moves tickets.",
                },
                {
                    label: "Slack",
                    need: "slack",
                    fix: "connect",
                    svc: "Slack",
                    ok: "Connected · read",
                    // John 2026-12-16: nothing says what Triage does with
                    // Slack, so it uses it.
                    fail: "Not connected. Triage uses it.",
                },
                {
                    label: "Ticket source: Jira · DASH",
                    need: "jira",
                    fix: "connect",
                    svc: "Jira",
                    entry: "Atlassian (Jira + Confluence)",
                    ok: "Triage can read and move its tickets",
                    fail: "Connect Jira first",
                },
                { label: "Tracker", ok: "Jira · DASH" },
            ],
        },
        {
            bot: "Planner",
            rows: [
                CLAUDE,
                GITHUB("Planner", "read"),
                FOLDER("Planner"),
                REPOS,
                REPO_ACCESS("read"),
            ],
        },
        {
            bot: "Coder",
            rows: [
                CLAUDE,
                GITHUB("Coder", "read, push"),
                FOLDER("Coder"),
                REPOS,
                BRANCH,
                REPO_ACCESS("read and push to"),
                {
                    label: "Commands for Lint passes",
                    ok: "npm run lint · npm found, package commands on",
                },
            ],
        },
        {
            bot: "Reviewer",
            rows: [
                CLAUDE,
                GITHUB("Reviewer", "read, comment"),
                REPOS,
                BRANCH,
                REPO_ACCESS("read and comment on"),
            ],
        },
    ],
    "Inbox summary": [
        {
            bot: "Mail summarizer",
            rows: [
                CLAUDE,
                {
                    label: "Gmail",
                    need: "gmail",
                    fix: "connect",
                    svc: "Gmail",
                    ok: "Connected as personal · read",
                    fail: "Not connected. Mail summarizer reads your mail.",
                },
            ],
        },
    ],
};

// What a just-downloaded Code Factory still needs (state A): no accounts
// and no Work folder; Claude is already signed in.
export const DOWNLOADED_OPEN = ["jira", "slack", "github", "folder"];

const FIX_WORDS = {
    connect: (r) => `connect ${r.svc}`,
    team: (r) => `set ${r.label} in Team`,
    signin: () => "sign in to Claude",
};

/** The step bots on the line, in order, with their rows. */
export function setupGroups(dash, steps) {
    const all = SETUP_NEEDS[dash] || [];
    const bots = steps.filter((x) => x.k === "bot" && !x.pending);
    return bots.map((b) => all.find((g) => g.bot === b.name)).filter(Boolean);
}

/** Open problems, each once, in workflow order: [{ need, bot, words }]. */
export function setupProblems(groups, open) {
    const seen = [];
    groups.forEach((g) =>
        g.rows.forEach((r) => {
            if (r.need && open.includes(r.need)) {
                if (!seen.some((p) => p.need === r.need)) {
                    seen.push({
                        need: r.need,
                        bot: g.bot,
                        words: (FIX_WORDS[r.fix] || (() => "fix it"))(r),
                    });
                }
            }
        })
    );
    return seen;
}

function Mark({ ok }) {
    return (
        <KindIcon
            icon={ok ? "check" : "xmark"}
            tile={ok ? "var(--green-soft)" : "var(--amber-soft)"}
            ink={ok ? "var(--green)" : "var(--amber)"}
        />
    );
}

/** The header's Setup button with its status (mark 81). */
function SetupButton({ count, disabled, tooltip, onClick }) {
    return (
        <Changed n="81">
            <Button2 disabled={disabled} tooltip={tooltip} onClick={onClick}>
                {disabled ? null : (
                    <span
                        style={{
                            color: count ? "var(--amber)" : "var(--green)",
                        }}
                    >
                        <Icon icon={count ? "triangle-exclamation" : "check"} />
                    </span>
                )}
                {disabled
                    ? "Setup"
                    : `Setup · ${count ? `${count} to fix` : "Ready"}`}
            </Button2>
        </Changed>
    );
}

export function SetupSheet({ groups, open, go }) {
    // Each fix opens the app's own place for it, over the Workflow; Setup
    // stays open behind it and checks again on its own.
    const fixFor = (r) => {
        if (r.fix === "connect")
            return (
                <Button2
                    size="sm"
                    title="Connect"
                    onClick={() =>
                        go({
                            overlay: "appSettings",
                            appPage: "providers",
                            provFlow: "newEntry",
                            provEntry: r.entry || r.svc,
                        })
                    }
                />
            );
        if (r.fix === "team")
            return (
                <Button2
                    size="sm"
                    title="Set in Team"
                    onClick={() =>
                        go({ overlay: "dashSettings", settingsPage: "team" })
                    }
                />
            );
        if (r.fix === "signin")
            return (
                <Button2
                    size="sm"
                    title="Sign in"
                    onClick={() =>
                        go({ overlay: "appSettings", appPage: "ai" })
                    }
                />
            );
        return null;
    };
    const total = setupProblems(groups, open).length;
    return (
        <aside
            aria-label="Setup"
            style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                width: 520,
                zIndex: 5,
            }}
        >
            <Changed n="82" block inside>
                {/* The header is the panel's own (a direct child, as in
                    the app's SetupPanel), so it gets a panel header's size. */}
                <Panel
                    padding={false}
                    spacing="p-0"
                    height=""
                    className="dr-modal-surface flex flex-col"
                >
                    <PanelHeader
                        title="Setup"
                        actions={
                            <ButtonIcon3
                                icon="xmark"
                                ariaLabel="Close setup"
                                onClick={() => go({ setup: false })}
                            />
                        }
                    />
                    <div
                        style={col({
                            gap: 16,
                            padding: 20,
                            overflow: "auto",
                            height: H - 56,
                        })}
                    >
                        <Caption block>
                            {total
                                ? `${total} to fix. Fixing one fixes it for every bot that needs it. `
                                : "Every bot has what it needs for its step. "}
                            Checked on its own when the workflow opens and
                            whenever the team, its bots or their connections
                            change.
                        </Caption>
                        {groups.length ? null : (
                            <Caption block>
                                Add a step: each step&apos;s bot shows here with
                                what it needs.
                            </Caption>
                        )}
                        {groups.map((g) => {
                            const n = setupProblems([g], open).length;
                            return (
                                <Card
                                    key={g.bot}
                                    variant="outline"
                                    padding="px-4 pt-3 pb-2"
                                    title={g.bot}
                                    actions={
                                        <StatusBadge
                                            dot={false}
                                            state={n ? "warning" : "success"}
                                            label={n ? `${n} to fix` : "Ready"}
                                        />
                                    }
                                >
                                    {g.rows.map((r, i) => {
                                        const ok =
                                            !r.need || !open.includes(r.need);
                                        return (
                                            <div
                                                key={`${g.bot}-${i}`}
                                                style={{
                                                    borderTop: i
                                                        ? "1px solid var(--hairline)"
                                                        : undefined,
                                                }}
                                            >
                                                <ListRow
                                                    flush
                                                    className="rounded-none py-1"
                                                    leading={<Mark ok={ok} />}
                                                    title={r.label}
                                                    meta={ok ? r.ok : r.fail}
                                                    control={
                                                        ok ? null : (
                                                            <Changed n="83">
                                                                {fixFor(r)}
                                                            </Changed>
                                                        )
                                                    }
                                                />
                                            </div>
                                        );
                                    })}
                                </Card>
                            );
                        })}
                    </div>
                </Panel>
            </Changed>
        </aside>
    );
}

// ---- Dry run: run the steps you pick, nothing leaves this computer ----------

/**
 * Mark 86 (DASH-349, the owner's design; dash-core DryRunModal draws the
 * same): **Dry run** next to Setup opens one centered window, "Dry run ·
 * <workflow>". A bordered list of every step in order, each with a box, all
 * on at first; an unchecked one is muted and says "skipped". A bot step
 * whose bot has something failing in Setup (other than an empty value)
 * says Needs setup and can't be included. Under each included bot step,
 * only what this run needs: the first one's "What should it work on?"
 * (Ticket when its bot has a ticket source, Link, Text), each value it
 * reads (an empty one is a field here, for this run only; a set one shows
 * its value), and its "Approve plans"-style options; a later one gets the
 * bot before it's handoff. Nothing is created here. The answers are kept
 * for next time; Start dry run opens the job on the Jobs screen.
 */
const DRY_KIND = { bot: "Bot", check: "Check", stop: "Stop for my OK" };
const DRY_VALUES = ["Work folder", "Repos", "Base branch"];
// A stop that a yes/no team value turns on: its option on the bot before.
const DRY_OPTIONS = {
    "You approve the plan": { label: "Approve plans", value: "on" },
};
const ASK_OR_AUTO = [
    { value: "on", label: "Ask me" },
    { value: "off", label: "Auto-approve" },
];
const KIND_CHOICES = [
    { value: "ticket", label: "Ticket" },
    { value: "link", label: "Link" },
    { value: "text", label: "Text" },
];

export function DryRunWindow({ w, groups, open, onClose, onStart }) {
    const [skip, setSkip] = useState([]);
    const [kind, setKind] = useState("ticket");
    const [text, setText] = useState("");
    const [answers, setAnswers] = useState({});
    const byBot = Object.fromEntries(groups.map((g) => [g.bot, g]));
    const steps = w.steps.filter((x) => !x.pending);
    // Each step's bot (a check or stop belongs to the bot before it).
    let owner = null;
    let firstDone = false;
    let lastBot = null;
    const botIn = {};
    const rows = steps.map((st, i) => {
        const id = `${i}`;
        if (st.k === "bot") {
            owner = st.name;
            const g = byBot[st.name];
            const rowsOf = g ? g.rows : [];
            const failing = (r) => r.need && open.includes(r.need);
            const needsSetup = rowsOf.some(
                (r) => failing(r) && !DRY_VALUES.includes(r.label)
            );
            const included = !needsSetup && !skip.includes(id);
            botIn[st.name] = included;
            const options = [];
            const next = steps[i + 1];
            if (next && next.k === "stop" && DRY_OPTIONS[next.name])
                options.push(DRY_OPTIONS[next.name]);
            const r = {
                id,
                n: botNo(steps, i),
                st,
                included,
                locked: needsSetup,
                needsSetup,
                first: included && !firstDone,
                from: included && firstDone ? lastBot : null,
                hasTicket: rowsOf.some((x) => /^Ticket source/.test(x.label)),
                values: rowsOf
                    .filter((x) => DRY_VALUES.includes(x.label))
                    .map((x) => ({
                        label: x.label,
                        value: failing(x) ? "" : x.ok,
                        empty: failing(x),
                    })),
                options,
            };
            if (included) {
                firstDone = true;
                lastBot = st.name;
            }
            return r;
        }
        const botOn = botIn[owner] !== false;
        return {
            id,
            n: null,
            st,
            included: botOn && !skip.includes(id),
            locked: !botOn,
        };
    });
    const count = rows.filter((r) => r.included).length;
    const why = !rows.some((r) => r.st.k === "bot" && r.included)
        ? "Include a bot step"
        : !text.trim()
          ? "Say what the first step works on"
          : "";
    const toggle = (id, on) =>
        setSkip((cur) =>
            on
                ? cur.filter((x) => x !== id)
                : [...cur.filter((x) => x !== id), id]
        );
    const needs = (r) => {
        const firstKind = r.hasTicket
            ? kind
            : kind === "ticket"
              ? "text"
              : kind;
        return (
            <div style={{ ...col({ gap: 12 }), padding: "4px 0 4px 30px" }}>
                {r.first ? (
                    <Field label="What should it work on?">
                        <div style={row({ gap: 8 })}>
                            <div style={{ width: 120, flexShrink: 0 }}>
                                <SelectInput
                                    size="sm"
                                    ariaLabel="What it works on"
                                    value={firstKind}
                                    onChange={(v) => setKind(v)}
                                    options={
                                        r.hasTicket
                                            ? KIND_CHOICES
                                            : KIND_CHOICES.slice(1)
                                    }
                                />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <InputText
                                    ariaLabel="What should it work on?"
                                    height="h-8"
                                    padding="px-2.5 py-1.5"
                                    value={text}
                                    placeholder={
                                        firstKind === "ticket"
                                            ? "DASH-12"
                                            : firstKind === "link"
                                              ? "https://…"
                                              : "What it should do"
                                    }
                                    onChange={(v) => setText(v)}
                                />
                            </div>
                        </div>
                    </Field>
                ) : r.from ? (
                    <Caption block>Gets {r.from}&apos;s handoff.</Caption>
                ) : null}
                {r.values.map((v) =>
                    v.empty ? (
                        <Field key={v.label} label={v.label}>
                            <InputText
                                ariaLabel={v.label}
                                height="h-8"
                                padding="px-2.5 py-1.5"
                                value={answers[v.label] || ""}
                                placeholder="For this run only"
                                onChange={(x) =>
                                    setAnswers((a) => ({ ...a, [v.label]: x }))
                                }
                            />
                        </Field>
                    ) : (
                        <div
                            key={v.label}
                            style={row({ gap: 8, alignItems: "baseline" })}
                        >
                            <span className="font-semibold text-xs">
                                {v.label}
                            </span>
                            <Caption>{v.value}</Caption>
                        </div>
                    )
                )}
                {r.options.map((o) => (
                    <Field key={o.label} label={o.label}>
                        <div style={{ width: 160 }}>
                            <SelectInput
                                size="sm"
                                ariaLabel={o.label}
                                value={answers[o.label] || o.value}
                                onChange={(x) =>
                                    setAnswers((a) => ({ ...a, [o.label]: x }))
                                }
                                options={ASK_OR_AUTO}
                            />
                        </div>
                    </Field>
                ))}
            </div>
        );
    };
    return (
        <Modal
            isOpen
            setIsOpen={(o) => !o && onClose()}
            width="w-auto"
            height="h-auto"
        >
            {/* The app's width (DryRunModal: min(720px, 100vw - 32px)),
                inline: Storybook's prebuilt CSS has no arbitrary class. */}
            <div style={{ width: "min(720px, calc(100vw - 32px))" }}>
                <Changed n="86" block inside>
                    <Panel
                        padding={false}
                        spacing="p-0"
                        className="dr-modal-surface flex flex-col min-h-0"
                    >
                        <div
                            style={{
                                ...col({ gap: 0 }),
                                maxHeight: "calc(100vh - 64px)",
                            }}
                        >
                            <div
                                style={{
                                    ...col({ gap: 4 }),
                                    padding: "20px 24px 16px",
                                }}
                            >
                                <SubHeading
                                    padding={false}
                                    title={`Dry run · ${w.name}`}
                                />
                                <Caption block>
                                    Pick the steps to run and give each one what
                                    it needs. Nothing leaves this computer:
                                    comments, pushes, PRs and merges are skipped
                                    and shown in the job.
                                </Caption>
                            </div>
                            <div
                                style={{
                                    flex: 1,
                                    minHeight: 0,
                                    overflowY: "auto",
                                    padding: "0 24px 16px",
                                }}
                            >
                                <div
                                    role="list"
                                    aria-label="Steps"
                                    style={{
                                        border: "1px solid var(--hairline)",
                                        borderRadius: 6,
                                    }}
                                >
                                    {rows.map((r, i) => (
                                        <div
                                            key={r.id}
                                            role="listitem"
                                            style={{
                                                ...col({ gap: 8 }),
                                                padding: r.n
                                                    ? "12px 16px"
                                                    : "8px 16px 8px 40px",
                                                borderTop: i
                                                    ? "1px solid var(--hairline)"
                                                    : undefined,
                                            }}
                                        >
                                            <div
                                                style={{
                                                    ...row({ gap: 10 }),
                                                    opacity: r.included
                                                        ? 1
                                                        : 0.55,
                                                }}
                                            >
                                                <Checkbox
                                                    ariaLabel={
                                                        r.n
                                                            ? `Run step ${r.n}: ${r.st.name}`
                                                            : `Run ${r.st.name}`
                                                    }
                                                    checked={r.included}
                                                    disabled={r.locked}
                                                    onChange={(on) =>
                                                        toggle(r.id, !!on)
                                                    }
                                                />
                                                <span
                                                    className="text-sm font-semibold"
                                                    style={{
                                                        flex: 1,
                                                        minWidth: 0,
                                                        overflow: "hidden",
                                                        textOverflow:
                                                            "ellipsis",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {r.n ? `${r.n}. ` : ""}
                                                    {r.st.name}
                                                </span>
                                                <Caption>
                                                    {DRY_KIND[r.st.k]}
                                                </Caption>
                                                {r.needsSetup ? (
                                                    <StatusBadge
                                                        dot={false}
                                                        state="warning"
                                                        label="Needs setup"
                                                    />
                                                ) : !r.included ? (
                                                    <Caption>skipped</Caption>
                                                ) : null}
                                            </div>
                                            {r.st.k === "bot" && r.included
                                                ? needs(r)
                                                : null}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div
                                style={{
                                    ...row({ gap: 12, flexWrap: "wrap" }),
                                    padding: "12px 24px",
                                    borderTop: "1px solid var(--hairline)",
                                }}
                            >
                                <div
                                    style={{
                                        ...col({ gap: 0 }),
                                        flex: 1,
                                        minWidth: 0,
                                    }}
                                >
                                    <Caption block>
                                        {count} of {rows.length} steps · your
                                        answers are kept for next time
                                    </Caption>
                                    {why ? (
                                        <Caption block>{why}.</Caption>
                                    ) : null}
                                </div>
                                <Button2 title="Cancel" onClick={onClose} />
                                <Button
                                    title="Start dry run"
                                    disabled={!!why}
                                    tooltip={why || undefined}
                                    onClick={onStart}
                                />
                            </div>
                        </div>
                    </Panel>
                </Changed>
            </div>
        </Modal>
    );
}

// ---- The screen ---------------------------------------------------------------

export function WorkflowScreen({ s, set, go, call1 = "A", call3 = "A" }) {
    const lead = LEADS[s.dash];
    const base = WORKFLOWS[s.dash];
    const [finding, setFinding] = useState(false);
    const [w, setW] = useState(() => ({
        ...base,
        steps:
            s.dash === "Inbox summary" && s.summaryBot
                ? [SUMMARY_STEP]
                : s.pending
                  ? [{ k: "bot", name: "New step", pending: true }]
                  : (s.longFlow ? LONG_STEPS : base.steps).slice(),
        sched: s.dash === "Inbox summary" ? !!s.summaryBot : base.sched,
        on: s.dash === "Inbox summary" ? !!s.summaryBot : base.on,
    }));
    const patch = (p) => setW((x) => ({ ...x, ...p }));
    // Setup is checked on its own (marks 81–85): what's still open here.
    const [open] = useState(() =>
        s.setupFails && s.dash === "Code Factory" ? DOWNLOADED_OPEN : []
    );
    const groups = setupGroups(s.dash, w.steps);
    const problems = setupProblems(groups, open);
    // A new check for the bot before `adding`: `draft` is the one whose page
    // is open. Nothing is on the bot until Add check.
    const [adding, setAdding] = useState(
        typeof s.newCheckAt === "number" ? s.newCheckAt : null
    );
    const [draft, setDraft] = useState(
        s.checkLanded ? { ...MADE_CHECK, name: s.checkLanded } : null
    );
    const [seen, setSeen] = useState(null);
    const [added, setAdded] = useState(null);
    const sel =
        adding !== null
            ? w.steps.indexOf(ownerOf(w.steps, adding - 1))
            : s.sel === undefined
              ? "start"
              : s.sel;
    const pick = (v) => {
        setAdding(null);
        setDraft(null);
        setSeen(null);
        setAdded(null);
        set({ sel: v });
    };
    // Clicking the picked block again picks nothing: the panel shows How it
    // runs (call 1 B).
    const toggle = (v) => pick(sel === v ? null : v);
    const isNew = s.dash === "Inbox summary";
    const empty = !w.steps.some((x) => !x.pending);
    const end = w.steps.length;
    const insert = (i, k) => {
        if (k === "check") {
            pick(w.steps.indexOf(ownerOf(w.steps, i - 1)));
            setAdding(i);
            return;
        }
        const item =
            k === "bot"
                ? { k: "bot", name: "New step", pending: true }
                : { k: "stop", name: "You approve" };
        patch({ steps: [...w.steps.slice(0, i), item, ...w.steps.slice(i)] });
        pick(i);
    };
    const addCheck = (name) => {
        const bot = ownerOf(w.steps, adding - 1);
        const at = adding;
        patch({
            steps: [
                ...w.steps.slice(0, at),
                { k: "check", name, back: bot.name, kind: "lib" },
                ...w.steps.slice(at),
            ],
        });
        pick(w.steps.indexOf(bot));
        setAdded(at);
    };
    const remove = () => {
        if (typeof sel !== "number") return;
        patch({ steps: w.steps.filter((x, j) => j !== sel) });
        // A removed check or stop leaves its bot open (mark 99).
        pick(owner ? w.steps.indexOf(owner) : "start");
    };
    const cur = typeof sel === "number" ? w.steps[sel] : null;
    // A bot picked for the selected step: this team's, yours or the
    // registry's. It joins the team and takes the step.
    const pickBot = (name) => {
        const c = choiceFor(name);
        const found = CODE_STEPS.find((x) => x.name === name) || {
            k: "bot",
            name,
            soul: c ? c.desc : "—",
            skills: c ? c.skills : "—",
            tools: c ? c.tools : "—",
        };
        const steps = w.steps.slice();
        steps[sel] = found;
        patch({ steps });
    };
    // Up and down, as in the app: a check or a stop moves within its bot's
    // list; a bot moves past the next bot, with its checks and stops.
    const canMove = (d) => {
        if (!cur) return false;
        if (cur.k === "bot") {
            const n = botNo(w.steps, sel) + d;
            return n >= 1 && n <= botNo(w.steps, end - 1);
        }
        const other = w.steps[sel + d];
        return !!other && other.k !== "bot";
    };
    const move = (d) => {
        if (!canMove(d)) return;
        if (cur.k !== "bot") {
            const steps = [...w.steps];
            [steps[sel], steps[sel + d]] = [steps[sel + d], steps[sel]];
            patch({ steps });
            pick(sel + d);
            return;
        }
        const groups = [];
        w.steps.forEach((x) => {
            if (x.k === "bot" || !groups.length) groups.push([x]);
            else groups[groups.length - 1].push(x);
        });
        const g = groups.findIndex((x) => x[0] === cur);
        [groups[g], groups[g + d]] = [groups[g + d], groups[g]];
        const steps = groups.flat();
        patch({ steps });
        pick(steps.indexOf(cur));
    };
    const moveCheck = (a, b) => {
        const steps = [...w.steps];
        const [it] = steps.splice(a, 1);
        steps.splice(b, 0, it);
        patch({ steps });
    };
    const mine =
        cur && cur.k === "bot" && !cur.pending ? checksAt(w.steps, sel) : [];
    const owner = cur && cur.k !== "bot" ? ownerOf(w.steps, sel) : null;
    const moves = {
        canUp: canMove(-1),
        canDown: canMove(1),
        onUp: () => move(-1),
        onDown: () => move(1),
        onRemove: remove,
    };
    const footer = (
        <StepFooter {...moves} what={cur && cur.k !== "bot" ? cur.k : "step"} />
    );
    const newFor = adding !== null ? w.steps[sel] : null;
    const goBack = (label, onClick) => (
        <div>
            <Button3 size="sm" ariaLabel={`Back to ${label}`} onClick={onClick}>
                <Icon icon="arrow-left" />
                {label}
            </Button3>
        </div>
    );
    const disabledWhy = empty ? "Add a step first" : undefined;
    return (
        <WithDock lead={lead} s={s} set={set} go={go}>
            <div
                style={col({
                    flex: "1 1 0",
                    minWidth: 0,
                    height: H,
                    position: "relative",
                })}
            >
                <div
                    style={row({
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "12px 24px",
                        minHeight: 64,
                        borderBottom: "1px solid var(--hairline)",
                    })}
                >
                    <div style={row({ gap: 12, minWidth: 0 })}>
                        <BackTo name={s.dash} go={go} />
                        <Changed n="8">
                            <SubHeading padding={false} title={w.name} />
                        </Changed>
                        <span style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
                            <StatusBadge
                                dot={false}
                                state={
                                    empty || !w.on
                                        ? "neutral"
                                        : s.paused
                                          ? "warning"
                                          : "success"
                                }
                                label={
                                    empty
                                        ? "No steps yet"
                                        : !w.on
                                          ? "Off"
                                          : s.paused
                                            ? "Paused"
                                            : "On"
                                }
                            />
                        </span>
                    </div>
                    <Changed n="4">
                        <div style={row({ gap: 12 })}>
                            <Button
                                disabled={empty}
                                tooltip={disabledWhy}
                                onClick={() => go({ jobs: true })}
                            >
                                <Icon icon="play" />
                                Run now
                            </Button>
                            {s.paused ? (
                                <Changed n="85">
                                    <span style={row({ gap: 8 })}>
                                        <Button2
                                            disabled={
                                                empty || !!problems.length
                                            }
                                            tooltip={
                                                problems.length
                                                    ? "Fix setup first"
                                                    : disabledWhy
                                            }
                                            onClick={() =>
                                                set({ paused: false })
                                            }
                                        >
                                            <Icon icon="play" />
                                            Resume
                                        </Button2>
                                        {problems.length ? (
                                            <Caption>Fix setup first</Caption>
                                        ) : null}
                                    </span>
                                </Changed>
                            ) : (
                                <ButtonIcon3
                                    icon="pause"
                                    variant="outline"
                                    disabled={empty}
                                    ariaLabel="Pause the workflow"
                                    onClick={() => set({ paused: true })}
                                />
                            )}
                            <Button2 disabled={empty} tooltip={disabledWhy}>
                                <Icon icon="stop" />
                                Stop
                            </Button2>
                            <SetupButton
                                count={problems.length}
                                disabled={empty}
                                tooltip={disabledWhy}
                                onClick={() => go({ setup: true })}
                            />
                            <Changed n="86">
                                <Button2
                                    disabled={empty}
                                    tooltip={
                                        disabledWhy ||
                                        "Run the steps you pick, nothing leaves Dash"
                                    }
                                    onClick={() => set({ dryRun: true })}
                                >
                                    <Icon icon="flask" />
                                    Dry run
                                </Button2>
                            </Changed>
                            <Button3 onClick={() => go({ jobs: true })}>
                                <Icon icon="clock" />
                                Jobs
                                {isNew ? null : (
                                    <JobCounts planDone={s.planDone} />
                                )}
                            </Button3>
                        </div>
                    </Changed>
                </div>
                {problems.length ? (
                    <div style={{ padding: "12px 24px 0" }}>
                        <Changed n="84" block>
                            <AlertBanner
                                variant="warning"
                                quiet
                                animate={false}
                                title="This team can't take work yet"
                            >
                                <span style={row({ gap: 8 })}>
                                    <span
                                        className="text-xs"
                                        style={{ flex: 1 }}
                                    >
                                        {`${problems[0].bot}: ${problems[0].words}`}
                                        {problems.length > 1
                                            ? `, and ${problems.length - 1} more. Setup shows each.`
                                            : "."}
                                    </span>
                                    <Button3
                                        size="sm"
                                        onClick={() => go({ setup: true })}
                                    >
                                        Setup
                                    </Button3>
                                </span>
                            </AlertBanner>
                        </Changed>
                    </div>
                ) : null}
                <div
                    style={row({
                        alignItems: "stretch",
                        flex: 1,
                        minHeight: 0,
                        gap: 0,
                    })}
                >
                    <section
                        aria-label="Steps"
                        style={col({
                            flex: "1 1 0",
                            minWidth: 0,
                            padding: "16px 24px",
                            overflow: "auto",
                        })}
                    >
                        <Block dashed selected={sel === "start"}>
                            <ListRow
                                className="rounded-none px-2 py-1"
                                onClick={() => toggle("start")}
                                ariaCurrent={sel === "start"}
                                icon={
                                    <KindIcon
                                        icon="play"
                                        tile="var(--hairline-strong)"
                                        ink="var(--text)"
                                    />
                                }
                                title={startText(w)}
                            />
                        </Block>
                        {/* Mark 99: the line is its bots; a bot's checks and
                            stops are in its panel. */}
                        {w.steps.map((st, i) =>
                            st.k !== "bot" ? null : (
                                <React.Fragment key={`${st.name}-${i}`}>
                                    <Gap
                                        label={`Add a step before step ${botNo(w.steps, i)}`}
                                        kinds={i ? undefined : ["bot"]}
                                        onAdd={(k) => insert(i, k)}
                                    />
                                    <StepRow
                                        step={st}
                                        n={botNo(w.steps, i)}
                                        checks={checksAt(w.steps, i)}
                                        selected={
                                            typeof sel === "number" &&
                                            ownerOf(w.steps, sel) === st
                                        }
                                        onPick={() => toggle(i)}
                                    />
                                </React.Fragment>
                            )
                        )}
                        <Changed n={empty ? "9" : "10"} block>
                            <Gap
                                label={
                                    empty
                                        ? "Add the first step"
                                        : "Add a step at the end"
                                }
                                kinds={empty ? ["bot"] : undefined}
                                onAdd={(k) => insert(end, k)}
                            />
                        </Changed>
                        <Block dashed selected={sel === "end"}>
                            <ListRow
                                className="rounded-none px-2 py-1"
                                onClick={() => toggle("end")}
                                ariaCurrent={sel === "end"}
                                icon={
                                    <KindIcon
                                        icon="stop"
                                        tile="var(--hairline-strong)"
                                        ink="var(--text)"
                                    />
                                }
                                title={
                                    empty
                                        ? "Tell me how it went"
                                        : `Tell me how it went · show the result in the ${w.result}`
                                }
                            />
                        </Block>
                    </section>
                    <aside
                        aria-label="Details"
                        style={{
                            flex: "1 1 0",
                            minWidth: 0,
                            minHeight: 0,
                            borderLeft: "1px solid var(--hairline)",
                            overflow: "hidden",
                            padding: "16px 24px",
                        }}
                    >
                        {/* Always the full height; it scrolls when what's
                                in it is taller (John, 2026-12-23). */}
                        <Panel2 height="h-full" scrollable defaultPadding="p-4">
                            <div
                                style={{
                                    ...col({ gap: 12 }),
                                    flex: "1 0 auto",
                                }}
                            >
                                {newFor && draft ? (
                                    <>
                                        {goBack("All checks", () => {
                                            setSeen(draft.name);
                                            setDraft(null);
                                        })}
                                        <CheckPage
                                            key={draft.name}
                                            check={draft}
                                            place={`${newFor.name} · new check`}
                                            back={newFor.name}
                                            onAdd={addCheck}
                                            onCancel={() => pick(sel)}
                                        />
                                    </>
                                ) : null}
                                {newFor && !draft ? (
                                    <>
                                        {goBack(newFor.name, () => pick(sel))}
                                        <AddCheckPanel
                                            owner={newFor.name}
                                            seen={seen}
                                            onPick={setDraft}
                                            onCancel={() => pick(sel)}
                                            onAdd={addCheck}
                                            onMake={() =>
                                                go({
                                                    create: {
                                                        making: "check",
                                                        from: "step",
                                                        step: adding,
                                                        owner: newFor.name,
                                                    },
                                                })
                                            }
                                        />
                                    </>
                                ) : null}
                                {sel === null ? <HowItRuns /> : null}
                                {sel === "start" ? (
                                    <StartsWhen
                                        w={w}
                                        set={patch}
                                        call1={call1}
                                    />
                                ) : null}
                                {sel === "end" ? (
                                    <EndDetail w={w} call3={call3} />
                                ) : null}
                                {cur && cur.k === "bot" && cur.pending ? (
                                    <NewBotStep
                                        place={placeOf(w.steps, sel)}
                                        footer={footer}
                                        team={s.dash}
                                        onMake={() =>
                                            go({
                                                create: {
                                                    making: "bot",
                                                    from: "step",
                                                    step: sel,
                                                    no: botNo(w.steps, sel),
                                                },
                                            })
                                        }
                                        onFind={() => setFinding(true)}
                                        onPick={pickBot}
                                    />
                                ) : null}
                                {!newFor &&
                                cur &&
                                cur.k === "bot" &&
                                !cur.pending ? (
                                    <BotDetail
                                        key={sel}
                                        teamBots={
                                            s.dash === "Code Factory"
                                                ? CODE_TEAM.slice(1).map(
                                                      (b) => b.name
                                                  )
                                                : []
                                        }
                                        step={cur}
                                        place={placeOf(w.steps, sel)}
                                        footer={footer}
                                        onEditBot={() => go({ bot: cur.name })}
                                        checks={
                                            <BotChecks
                                                name={cur.name}
                                                checks={mine}
                                                added={added}
                                                onPick={pick}
                                                onMove={moveCheck}
                                                onRemove={(i) =>
                                                    patch({
                                                        steps: w.steps.filter(
                                                            (x, j) => j !== i
                                                        ),
                                                    })
                                                }
                                                onAdd={(k) =>
                                                    insert(
                                                        sel + 1 + mine.length,
                                                        k
                                                    )
                                                }
                                            />
                                        }
                                    />
                                ) : null}
                                {owner
                                    ? goBack(owner.name, () =>
                                          pick(w.steps.indexOf(owner))
                                      )
                                    : null}
                                {cur && cur.k === "check" ? (
                                    <CheckPage
                                        key={sel}
                                        check={
                                            CHECKS.find(
                                                (x) => x.name === cur.name
                                            ) || {
                                                ...MADE_CHECK,
                                                name: cur.name,
                                            }
                                        }
                                        place={placeOf(w.steps, sel)}
                                        back={cur.back}
                                        footer={moves}
                                    />
                                ) : null}
                                {cur && cur.k === "stop" ? (
                                    <StopDetail
                                        key={sel}
                                        step={cur}
                                        place={placeOf(w.steps, sel)}
                                        footer={footer}
                                    />
                                ) : null}
                            </div>
                        </Panel2>
                    </aside>
                </div>
                {s.setup ? (
                    <SetupSheet groups={groups} open={open} go={go} />
                ) : null}
                {s.dryRun ? (
                    <DryRunWindow
                        w={w}
                        groups={groups}
                        open={open}
                        onClose={() => set({ dryRun: false })}
                        onStart={() => go({ dryRun: false, jobs: true })}
                    />
                ) : null}
                {finding && typeof sel === "number" ? (
                    <AddBotsWindow
                        team={s.dash}
                        mode="step"
                        step={botNo(w.steps, sel) - 1}
                        onClose={() => setFinding(false)}
                        onMake={() => {
                            setFinding(false);
                            go({
                                create: {
                                    making: "bot",
                                    from: "step",
                                    step: sel,
                                    no: botNo(w.steps, sel),
                                },
                            });
                        }}
                        onUse={(name) => {
                            pickBot(name);
                            setFinding(false);
                        }}
                    />
                ) : null}
            </div>
        </WithDock>
    );
}
