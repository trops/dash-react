import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { PanelHeader } from "../../Common/Composites/PanelHeader";
import { Panel, Panel2 } from "../../Common/Panel";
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
import { CHECKS, CheckPicker, MADE_CHECK } from "./AppChecks";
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
 * holds the run controls (Run now, Pause/Resume, Stop, Test) and a link to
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

function Block({ bar = null, dashed = false, selected, children }) {
    return (
        <div
            className="overflow-hidden"
            style={{
                border: `1px ${dashed ? "dashed" : "solid"} ${selected ? "var(--accent)" : "var(--hairline-strong)"}`,
                borderLeft: bar ? `3px solid ${bar}` : undefined,
                borderRadius: 10,
                boxShadow: selected
                    ? "0 0 0 4px var(--accent-soft)"
                    : undefined,
            }}
        >
            {children}
        </div>
    );
}

/** The gap between blocks: the stem and its inline + (8 + 28 + 8 px). */
function Gap({ label, onAdd }) {
    return (
        <div style={{ position: "relative", height: 44 }}>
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
                    items={Object.entries(KINDS).map(([k, m]) => ({
                        key: k,
                        label: m.label,
                        onSelect: () => onAdd(k),
                    }))}
                />
            </div>
        </div>
    );
}

function StepRow({ step, n, selected, onPick }) {
    const m = KINDS[step.k];
    return (
        <Block bar={m.bar} selected={selected}>
            <ListRow
                className="rounded-none px-2 py-1"
                onClick={onPick}
                ariaLabel={`Step ${n}: ${step.name}`}
                ariaCurrent={selected}
                icon={
                    <span style={row({ gap: 12 })}>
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
                        <Caption className="font-mono pr-2">
                            {`↺ ${step.back}`}
                        </Caption>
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

function Stepper({ label, value, onChange, min, max, step = 1 }) {
    const t = useDashTokens();
    return (
        <Field label={label}>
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
                    style={{ minWidth: 24 }}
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
        </Field>
    );
}

function DetailHead({ kicker, title, action = null }) {
    return (
        <div style={row({ justifyContent: "space-between", gap: 12 })}>
            <div style={col()}>
                <SectionLabel variant="sans" weight="regular" className="pt-1">
                    {kicker}
                </SectionLabel>
                <SubHeading3 as="h2" padding={false} title={title} />
            </div>
            {action}
        </div>
    );
}

function StepFooter({ onUp, onDown, onRemove }) {
    return (
        <div
            style={row({
                gap: 8,
                paddingTop: 12,
                borderTop: "1px solid var(--hairline)",
            })}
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
            <div style={{ flex: 1 }} />
            <Button3
                title="Remove step"
                size="sm"
                danger="text"
                onClick={onRemove}
            />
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

function BotDetail({ step, idx, footer, onEditBot, teamBots = [] }) {
    const t = useDashTokens();
    const [tries, setTries] = useState(3);
    const [turns, setTurns] = useState(40);
    const summary = [
        ["SOUL.md", step.soul],
        ["Skills", step.skills],
        ["Tools", step.tools],
        ["Model", "Team default · Standard"],
    ];
    const repos = /GitHub/.test(step.tools || "");
    return (
        <>
            <DetailHead
                kicker={`Step ${idx + 1}`}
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
            <div style={row({ alignItems: "flex-end", gap: 16 })}>
                <Stepper
                    label="Number of tries"
                    value={tries}
                    min={0}
                    max={9}
                    onChange={setTries}
                />
                <Stepper
                    label="Max turns per try"
                    value={turns}
                    min={5}
                    max={200}
                    step={5}
                    onChange={setTurns}
                />
            </div>
            {repos ? (
                <Field label="Repos it works in">
                    <Card variant="outline" padding="p-0">
                        {["dash-core", "dash-electron", "dash-react"].map(
                            (name, i) => (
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
                                        chosen
                                        leading={
                                            <Checkbox
                                                checked
                                                onChange={() => {}}
                                                ariaLabel={name}
                                            />
                                        }
                                        title={name}
                                    />
                                </div>
                            )
                        )}
                    </Card>
                </Field>
            ) : null}
            {footer}
        </>
    );
}

/** + › A bot does work: pick one of the team's bots, or make a new one. */
/**
 * + › A bot does work: pick a bot from this team, from your other bots or
 * the registry (it joins the team and takes this step), or make a new one.
 */
function NewBotStep({ idx, footer, team, onMake, onPick, onFind }) {
    return (
        <>
            <DetailHead kicker={`Step ${idx + 1}`} title="New step" />
            <Changed n="31" block>
                <div style={col({ gap: 8 })}>
                    <Caption block>
                        Which bot? It lands here, as step {idx + 1}.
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

/**
 * A check step. 86 (DASH-350, a change to the approved DASH-337 board):
 * Pick a check lists the library (Settings › Workflow checks) grouped by
 * source, and a new check step starts on it. Run a command and A bot's verdict are
 * as drawn. 87 (John, 2026-12-16): Make with AI in the panel's header opens
 * Create straight at Describe it; the check lands on this step.
 */
function CheckDetail({ step, idx, footer, onMake, landed = null }) {
    const [kind, setKind] = useState(step.kind || "lib");
    const [fail, setFail] = useState("back");
    const inLib = CHECKS.some((x) => x.name === step.name);
    const [picked, setPicked] = useState(landed || (inLib ? step.name : null));
    return (
        <>
            <DetailHead
                kicker={`Step ${idx + 1}`}
                title={kind === "lib" && picked ? picked : step.name}
                action={
                    <Changed n="87">
                        <Button2 size="sm" onClick={onMake}>
                            <Icon icon="wand-magic-sparkles" />
                            Make with AI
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
            {kind === "cmd" ? (
                <InputText
                    ariaLabel="Command"
                    value={step.cmd || "npm test"}
                    onChange={() => {}}
                    inputClassName="font-mono"
                />
            ) : null}
            {kind === "lib" ? (
                <CheckPicker
                    picked={picked}
                    onPick={setPicked}
                    extra={landed ? { ...MADE_CHECK, name: landed } : null}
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
            <Card
                variant="outline"
                title="If it fails"
                padding="px-4 pt-2 pb-4"
            >
                <div style={col({ gap: 12 })}>
                    <SegmentedControl
                        ariaLabel="If it fails"
                        size="sm"
                        value={fail}
                        onChange={setFail}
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
                                options={[
                                    { value: step.back, label: step.back },
                                ]}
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
    return (
        <>
            <DetailHead kicker={`Step ${idx + 1}`} title={step.name} />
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
 * line, the right panel is How it runs (mark 57).
 */
function HowItRuns() {
    const [standard, setStandard] = useState(true);
    const [askStart, setAskStart] = useState(true);
    const [askMerge, setAskMerge] = useState(true);
    return (
        <Changed n="57" block>
            <div style={col({ gap: 12 })}>
                <DetailHead kicker="The whole workflow" title="How it runs" />
                <Card variant="outline" padding="px-4 pt-1 pb-2">
                    <TriggerRow
                        first
                        label="Bots pass work in a standard format"
                        on={standard}
                        onFlip={setStandard}
                    />
                </Card>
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

// ---- Test (call 5): the setup checks and a test job, in one place --------------

/**
 * Call 5 A: no Team setup sheet. Test holds the setup checks (each failing
 * one with Go to it), the repos' state and a test job, which waits until
 * every check passes (marks 58–60). `failing` draws a team that can't take
 * work yet: Triage reads Slack, which has no account, and package commands
 * are off.
 */
export function TestSheet({ w, go, dash, failing = false }) {
    const code = dash === "Code Factory";
    const [commandsOn, setCommandsOn] = useState(!failing);
    const [item, setItem] = useState("item");
    const [other, setOther] = useState("");
    const toConnections = (svc) =>
        go({
            test: false,
            overlay: "dashSettings",
            settingsPage: "connections",
            connSvc: svc,
        });
    // [label, ok, fix label, fix]
    const checks = code
        ? [
              [
                  failing
                      ? "Connections: Triage has no Slack account"
                      : "Connections: GitHub, Jira",
                  !failing,
                  "Go to it",
                  () => toConnections("Slack"),
              ],
              ["Work folder · ~/Code/dash", true],
              ["Every step's bot has the tools it needs", true],
              ["The lead takes tasks", true],
              [
                  commandsOn
                      ? "Package commands are on"
                      : "Package commands are off",
                  commandsOn,
                  "Review and turn on",
                  () => setCommandsOn(true),
              ],
          ]
        : [
              ["Connections: Gmail", true],
              ["Every step's bot has the tools it needs", true],
              ["The result has a widget to show in", true],
          ];
    const repos = code
        ? [
              "dash-core: clean, on master",
              "dash-electron: clean, on master",
              "dash-react: clean, on master",
          ]
        : [];
    const fails = checks.filter((c) => !c[1]).length;
    const why = fails
        ? `${fails} setup check${fails > 1 ? "s fail" : " fails"}. Fix ${fails > 1 ? "them" : "it"} above first.`
        : null;
    const checkRow = ([label, ok, fixLabel, fix]) => (
        <ListRow
            key={label}
            leading={<StatusBadge compact state={ok ? "success" : "warning"} />}
            title={label}
            control={
                !ok && fix ? (
                    <Changed n="58">
                        <Button3 size="sm" title={fixLabel} onClick={fix} />
                    </Changed>
                ) : null
            }
        />
    );
    return (
        <aside
            aria-label="Test"
            style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                width: 520,
                zIndex: 5,
            }}
        >
            <Changed n="5" block inside>
                <Panel
                    padding={false}
                    spacing="p-0"
                    className="dr-modal-surface"
                >
                    <div style={col({ height: H })}>
                        <PanelHeader
                            title={`Test ${w.name}`}
                            actions={
                                <ButtonIcon3
                                    icon="xmark"
                                    ariaLabel="Close test"
                                    onClick={() => go({ test: false })}
                                />
                            }
                        />
                        <div
                            style={col({
                                gap: 16,
                                padding: 20,
                                overflow: "auto",
                            })}
                        >
                            <Card
                                variant="outline"
                                title="Setup"
                                actions={
                                    <Button3 size="sm">Check again</Button3>
                                }
                            >
                                <Changed n="58" block>
                                    <div>{checks.map(checkRow)}</div>
                                </Changed>
                                {repos.length ? (
                                    <Changed n="58" block>
                                        <div>
                                            {repos.map((r) =>
                                                checkRow([r, true])
                                            )}
                                        </div>
                                    </Changed>
                                ) : null}
                            </Card>
                            <Card variant="outline" title="Run a test job">
                                <div style={col({ gap: 12 })}>
                                    <Field label="Item to run">
                                        <Changed n="59" block>
                                            <div style={col({ gap: 8 })}>
                                                <SelectInput
                                                    size="sm"
                                                    ariaLabel="Item to run"
                                                    value={item}
                                                    onChange={setItem}
                                                    options={[
                                                        {
                                                            value: "item",
                                                            label: w.item,
                                                        },
                                                        {
                                                            value: "other",
                                                            label: code
                                                                ? "Another ticket…"
                                                                : "Another item…",
                                                        },
                                                    ]}
                                                />
                                                {item === "other" ? (
                                                    <InputText
                                                        ariaLabel={
                                                            code
                                                                ? "Ticket"
                                                                : "Item"
                                                        }
                                                        placeholder={
                                                            code
                                                                ? "e.g. DASH-240"
                                                                : "What to run it on"
                                                        }
                                                        value={other}
                                                        onChange={setOther}
                                                    />
                                                ) : null}
                                            </div>
                                        </Changed>
                                    </Field>
                                    <Caption block>
                                        A self-test runs every step but takes no
                                        outward action: no PR, comment, merge or
                                        message.
                                    </Caption>
                                    <Changed n="60" block>
                                        <div style={col({ gap: 4 })}>
                                            <div>
                                                <Button
                                                    disabled={!!why}
                                                    tooltip={why || undefined}
                                                    onClick={() =>
                                                        go({
                                                            test: false,
                                                            jobs: true,
                                                        })
                                                    }
                                                >
                                                    <Icon icon="flask" />
                                                    Run a test job
                                                </Button>
                                            </div>
                                            {why ? (
                                                <Caption block>{why}</Caption>
                                            ) : null}
                                        </div>
                                    </Changed>
                                </div>
                            </Card>
                        </div>
                    </div>
                </Panel>
            </Changed>
        </aside>
    );
}

// ---- The screen ---------------------------------------------------------------

/** A new check step at s.newCheckAt (87: the one a new check lands on). */
const withNewCheck = (steps, s) =>
    typeof s.newCheckAt === "number"
        ? [
              ...steps.slice(0, s.newCheckAt),
              {
                  k: "check",
                  name: s.checkLanded || "New check",
                  back: steps[s.newCheckAt - 1]
                      ? steps[s.newCheckAt - 1].name
                      : "the bot before it",
                  kind: "lib",
              },
              ...steps.slice(s.newCheckAt),
          ]
        : steps.slice();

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
                  : withNewCheck(base.steps, s),
        sched: s.dash === "Inbox summary" ? !!s.summaryBot : base.sched,
        on: s.dash === "Inbox summary" ? !!s.summaryBot : base.on,
    }));
    const patch = (p) => setW((x) => ({ ...x, ...p }));
    const sel = s.sel === undefined ? "start" : s.sel;
    const pick = (v) => set({ sel: v });
    // Clicking the picked block again picks nothing: the panel shows How it
    // runs (call 1 B).
    const toggle = (v) => pick(sel === v ? null : v);
    const isNew = s.dash === "Inbox summary";
    const empty = !w.steps.some((x) => !x.pending);
    const end = w.steps.length;
    const insert = (i, k) => {
        const item =
            k === "bot"
                ? { k: "bot", name: "New step", pending: true }
                : k === "check"
                  ? {
                        k: "check",
                        name: "New check",
                        back: "the bot before it",
                        // 86: a new check starts on Pick a check.
                        kind: "lib",
                    }
                  : { k: "stop", name: "You approve" };
        patch({ steps: [...w.steps.slice(0, i), item, ...w.steps.slice(i)] });
        pick(i);
    };
    const remove = () => {
        if (typeof sel !== "number") return;
        patch({ steps: w.steps.filter((x, j) => j !== sel) });
        pick("start");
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
    const footer = (
        <StepFooter onUp={() => {}} onDown={() => {}} onRemove={remove} />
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
                                <Changed n="62">
                                    <span style={row({ gap: 8 })}>
                                        <Button2
                                            disabled={empty || !!s.setupFails}
                                            tooltip={
                                                s.setupFails
                                                    ? "Test must pass first"
                                                    : disabledWhy
                                            }
                                            onClick={() =>
                                                set({ paused: false })
                                            }
                                        >
                                            <Icon icon="play" />
                                            Resume
                                        </Button2>
                                        {s.setupFails ? (
                                            <Caption>
                                                Test must pass first
                                            </Caption>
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
                            <Button2
                                disabled={empty}
                                tooltip={disabledWhy}
                                onClick={() => go({ test: true })}
                            >
                                <Icon icon="flask" />
                                Test
                            </Button2>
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
                {s.setupFails ? (
                    <div style={{ padding: "12px 24px 0" }}>
                        <Changed n="61" block>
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
                                        Triage has no Slack account, and package
                                        commands are off. Test shows what to
                                        fix.
                                    </span>
                                    <Button3
                                        size="sm"
                                        onClick={() => go({ test: true })}
                                    >
                                        <Icon icon="flask" />
                                        Test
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
                        {w.steps.map((st, i) => (
                            <React.Fragment key={`${st.name}-${i}`}>
                                <Gap
                                    label={`Add a step before step ${i + 1}`}
                                    onAdd={(k) => insert(i, k)}
                                />
                                <StepRow
                                    step={st}
                                    n={i + 1}
                                    selected={sel === i}
                                    onPick={() => toggle(i)}
                                />
                            </React.Fragment>
                        ))}
                        <Changed n={empty ? "9" : "10"} block>
                            <Gap
                                label={
                                    empty
                                        ? "Add the first step"
                                        : "Add a step at the end"
                                }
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
                                title={`Tell me how it went · show the result in the ${w.result}`}
                            />
                        </Block>
                    </section>
                    <aside
                        aria-label="Details"
                        style={{
                            flex: "1 1 0",
                            minWidth: 0,
                            borderLeft: "1px solid var(--hairline)",
                            overflow: "auto",
                        }}
                    >
                        <div
                            style={{
                                position: "sticky",
                                top: 0,
                                padding: "16px 24px",
                            }}
                        >
                            <Panel2
                                height=""
                                scrollable={false}
                                defaultPadding="p-4"
                            >
                                <div style={col({ gap: 12 })}>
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
                                            idx={sel}
                                            footer={footer}
                                            team={s.dash}
                                            onMake={() =>
                                                go({
                                                    create: {
                                                        making: "bot",
                                                        from: "step",
                                                        step: sel,
                                                    },
                                                })
                                            }
                                            onFind={() => setFinding(true)}
                                            onPick={pickBot}
                                        />
                                    ) : null}
                                    {cur && cur.k === "bot" && !cur.pending ? (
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
                                            idx={sel}
                                            footer={footer}
                                            onEditBot={() =>
                                                go({ bot: cur.name })
                                            }
                                        />
                                    ) : null}
                                    {cur && cur.k === "check" ? (
                                        <CheckDetail
                                            key={sel}
                                            step={cur}
                                            idx={sel}
                                            footer={footer}
                                            landed={
                                                sel === s.newCheckAt
                                                    ? s.checkLanded
                                                    : null
                                            }
                                            onMake={() =>
                                                go({
                                                    create: {
                                                        making: "check",
                                                        from: "step",
                                                        step: sel,
                                                        way: "describe",
                                                    },
                                                })
                                            }
                                        />
                                    ) : null}
                                    {cur && cur.k === "stop" ? (
                                        <StopDetail
                                            key={sel}
                                            step={cur}
                                            idx={sel}
                                            footer={footer}
                                        />
                                    ) : null}
                                </div>
                            </Panel2>
                        </div>
                    </aside>
                </div>
                {s.test ? (
                    <TestSheet
                        w={w}
                        go={go}
                        dash={s.dash}
                        failing={!!s.setupFails}
                    />
                ) : null}
                {finding && typeof sel === "number" ? (
                    <AddBotsWindow
                        team={s.dash}
                        mode="step"
                        step={sel}
                        onClose={() => setFinding(false)}
                        onMake={() => {
                            setFinding(false);
                            go({
                                create: {
                                    making: "bot",
                                    from: "step",
                                    step: sel,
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
