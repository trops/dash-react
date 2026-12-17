import React from "react";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { PanelHeader } from "../../Common/Composites/PanelHeader";
import { EmptyState } from "../../Common/Composites/EmptyState";
import { Panel } from "../../Common/Panel";
import { Card } from "../../Common/Card";
import { ActionMenu } from "../../Common/ActionMenu";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { SearchInput } from "../../Common/Input/SearchInput";
import { InputText } from "../../Common/Input/InputText";
import { SubHeading, SubHeading2 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { Code } from "../../Common/Code";
import {
    BackTo,
    Changed,
    H,
    Icon,
    JOBS,
    JobRows,
    LEADS,
    WithDock,
    col,
    row,
} from "./Frame";

/**
 * Place 5 of the screen map: Jobs, this dashboard's work, opened by the
 * dashboard's Jobs button (John's call 2, 2026-12-11): the list on the left,
 * the picked job on the right. A job picked in the lead panel's Running or
 * History opens here too.
 */

const DONE = (title, time) => [title, "success", time];
const TODO = (title) => [title, "neutral", "To do"];

/** The picked job's steps. Every job shows the same sections. */
const stepsFor = (n, planDone) => {
    const setup = DONE("Setup · workspace ready", "4 s");
    if (n === 12)
        return [
            setup,
            DONE("Triage · picked up DASH-251", "21 s"),
            planDone
                ? DONE("Planner · plan approved", "Done")
                : ["Planner · plan ready", "warning", "Needs you"],
            planDone
                ? ["Coder · writing the fix", "info", "Working"]
                : TODO("Coder"),
            TODO("Reviewer"),
            TODO("Teardown"),
        ];
    if (n === 13)
        return [
            setup,
            DONE("Triage · sized DASH-234", "18 s"),
            DONE("Planner · plan approved", "1 min"),
            ["Coder · writing the fix", "info", "Working"],
            TODO("Reviewer"),
            TODO("Teardown"),
        ];
    if (n === 10)
        return [
            setup,
            DONE("Triage · sized DASH-247", "20 s"),
            DONE("Planner · plan approved", "2 min"),
            ["Coder · Lint passes failed 3 times", "error", "Failed"],
            ["Reviewer", "neutral", "Skipped"],
            DONE("Teardown", "3 s"),
        ];
    if (n === 9)
        return [
            setup,
            DONE("Triage · sized DASH-246", "15 s"),
            ["Planner", "neutral", "Stopped by you"],
            ["Coder", "neutral", "Skipped"],
            ["Reviewer", "neutral", "Skipped"],
            DONE("Teardown", "2 s"),
        ];
    return [
        setup,
        DONE("Triage · picked up DASH-251", "21 s"),
        DONE("Planner · plan approved", "1 min"),
        DONE("Coder · fix and tests written", "6 min"),
        DONE("Reviewer · approved", "2 min"),
        DONE("Teardown", "3 s"),
    ];
};

const FILES = {
    12: "src/utils/format.js · test/format.test.js",
    13: "src/utils/bytes.js",
    11: "src/utils/format.js · test/format.test.js",
    10: "src/utils/format.js",
};

/**
 * Each step's log, as the app shows a bot in a job today (JobBuildLog's
 * StepBody, BuildLogRows, CheckList, HandoffCard, StepGiven), keyed by
 * job number and bot. Nothing the app shows is left out (John, 2026-12-16:
 * "the checks and the handoff are also missing"): what it was told, its
 * activity, what it said, its checks (each with pass or fail, who judged
 * it, why, its output, earlier tries and what happened then), its handoff
 * (every field), the files it changed, and its earlier runs.
 */
const told = (bot, what, at) => ({
    at,
    text: `${bot} was told: ${what}`,
    told: true,
});
const STEP_LOGS = {
    "12:Setup": {
        started: "11:38 · 4 s",
        why: "Started by the job",
        lines: [
            told("Setup", "make the workspace for DASH-251", "11:38"),
            {
                at: "11:38",
                text: "Cloned dash-core into ~/DashFactory/DASH-251",
            },
            { at: "11:38", text: "Made the branch fix/251 from master" },
        ],
        said: "The workspace is ready on fix/251.",
        given: "the program setup-workspace with repo dash-core, base branch master",
        checks: null,
        handoff: [
            ["Status", "Done"],
            ["Workspace", "~/DashFactory/DASH-251 on fix/251"],
        ],
        files: null,
    },
    "12:Triage": {
        started: "11:38 · 21 s",
        why: "Started by the ticket DASH-251 (Open tickets › ticketSelected)",
        lines: [
            told("Triage", "size DASH-251 and label it", "11:38"),
            { at: "11:38", text: "Read the ticket DASH-251" },
            { at: "11:38", text: "Set size S and the label bug" },
        ],
        said: "Picked up DASH-251: a bug, size S. formatCount drops the sign's place for negative numbers.",
        given: "its prompt (Triage's instructions, the ticket, the team's shared values)",
        checks: {
            title: "Checks · try 1 of 3",
            rows: [
                {
                    name: "Ticket has a size and a label",
                    who: "a script",
                    pass: true,
                    reason: "size S, label bug",
                },
            ],
        },
        handoff: [
            ["Status", "Done"],
            ["Ticket", "DASH-251"],
            ["Summary", 'Bug, size S: formatCount(-1200) shows "-1200"'],
        ],
        files: null,
    },
    "12:Planner": {
        started: "11:38 · 1 min · waiting on you",
        why: "Started by Triage's handoff",
        lines: [
            told("Planner", "plan DASH-251 from Triage's handoff", "11:38"),
            { at: "11:39", text: "Read src/utils/format.js" },
            { at: "11:39", text: "Read test/format.test.js" },
            { at: "11:40", text: "Wrote the plan: 3 steps" },
        ],
        said: "The plan is ready: format the absolute value, then put the sign back; add tests for -999, -1200 and -1,500,000; open a pull request on dash-core.",
        given: "its prompt (Planner's instructions, Triage's handoff, the skill plan-format)",
        checks: {
            title: "Checks · try 1 of 3",
            rows: [
                {
                    name: "Plan has steps and tests",
                    who: "Plan Reviewer",
                    pass: true,
                    reason: "3 steps, each testable; tests named for -999, -1200 and -1,500,000",
                },
                {
                    name: "You approve the plan",
                    who: "you",
                    waiting: true,
                    reason: "waiting on you since 11:40 (Approve plan, below)",
                },
            ],
            said: "Plan Reviewer: the plan covers the ticket.",
        },
        // As the app's handoff card: what it handed on, then what every
        // bot gets from the job.
        handoff: [
            ["Handed on", "OK"],
            ["Title", "Fix negative numbers in formatCount"],
            ["", "From the job: Dash gives these to every bot in it"],
            [
                "Item",
                "DASH-251",
                ' · formatCount(-1200) shows "-1200" instead of "-1.2K" · from the job',
            ],
            [
                "Workspace",
                "…/factory on fix/DASH-251-formatcount · from the job",
            ],
        ],
        files: "None yet (it plans; Coder changes files)",
    },
    "10:Coder": {
        started: "10:12 · 1 min 20 s · failed",
        why: "Started by Planner's handoff (plan approved by you)",
        lines: [
            told("Coder", "do the approved plan for DASH-247", "10:12"),
            { at: "10:12", text: "Edited src/utils/format.js" },
            { at: "10:13", text: "Ran npm run lint: 2 errors" },
            { at: "10:13", text: "Edited src/utils/format.js" },
        ],
        said: "Changed formatCount to round 999999 to 1M. Lint still reports an unused variable.",
        given: "its prompt (Coder's instructions, Planner's handoff, the skills dash-core-style and jest)",
        checks: {
            title: "Checks · try 3 of 3",
            earlier: [
                {
                    name: "Lint passes",
                    try: 1,
                    reason: "3 errors in src/utils/format.js",
                    then: "Coder was sent back with it",
                },
                {
                    name: "Lint passes",
                    try: 2,
                    reason: "2 errors in src/utils/format.js",
                    then: "Coder was sent back with it",
                },
            ],
            rows: [
                {
                    name: "Lint passes",
                    who: "a script (npm run lint)",
                    pass: false,
                    reason: "2 errors in src/utils/format.js: 'rounded' is assigned a value but never used (no-unused-vars)",
                    output: "src/utils/format.js\n  14:9  error  'rounded' is assigned a value but never used  no-unused-vars\n  22:3  error  Unexpected console statement  no-console\n\n✖ 2 problems (2 errors, 0 warnings)",
                },
            ],
            after: "No more tries: the job failed at Coder.",
        },
        handoff: [
            ["Status", "Failed"],
            ["Ticket", "DASH-247"],
            ["Workspace", "~/DashFactory/DASH-247 on fix/247"],
            ["Summary", "Round 999999 to 1M in formatCount"],
        ],
        files: "src/utils/format.js",
    },
};

/** The small uppercase label of one part of a step's log. */
const Part = ({ label, children }) => (
    <div style={col({ gap: 6 })}>
        <SectionLabel>{label}</SectionLabel>
        {children}
    </div>
);

/** The app's TextLink: accent, semibold, small. */
function Link({ text }) {
    const t = useDashTokens();
    return (
        <button
            type="button"
            className={`inline text-left text-xs font-semibold hover:underline ${t.accent}`}
        >
            {text}
        </button>
    );
}
const link = (text) => <Link text={text} />;
/** The app's work item link (its handoff's Item): underlined, accent. */
function ItemLink({ text }) {
    const t = useDashTokens();
    return (
        <button
            type="button"
            className={`underline hover:underline ${t.accent}`}
        >
            {text}
        </button>
    );
}

/** label / value rows (the handoff card's look). */
function Grid({ rows, framed }) {
    const t = useDashTokens();
    return (
        <div
            className="text-sm"
            style={{
                display: "grid",
                gridTemplateColumns: "auto minmax(0, 1fr)",
                gap: "6px 12px",
                ...(framed ? {} : { paddingTop: 4 }),
            }}
        >
            {rows.map(([k, v, after]) => (
                <React.Fragment key={k}>
                    {/* The app's label: small, muted. */}
                    <span
                        className={`text-xs ${t.muted}`}
                        style={{ paddingTop: 2 }}
                    >
                        {k}
                    </span>
                    <span>
                        {/^DASH-\d+$/.test(v) ? (
                            // The app's work item: a link to the ticket.
                            <ItemLink text={v} />
                        ) : (
                            v
                        )}
                        {after || null}
                    </span>
                </React.Fragment>
            ))}
        </div>
    );
}

/**
 * The handoff card: its rows, then (after a line like ["", "From the
 * job: …"]) what every bot gets from the job, in a grid of its own as the
 * app's card has.
 */
const Rows = ({ rows }) => {
    const cut = rows.findIndex(([k]) => k === "");
    const own = cut < 0 ? rows : rows.slice(0, cut);
    const job = cut < 0 ? [] : rows.slice(cut + 1);
    return (
        <div
            style={{
                padding: "8px 12px",
                border: "1px solid var(--hairline)",
                borderRadius: 6,
            }}
        >
            <Grid rows={own} framed />
            {cut < 0 ? null : (
                <div
                    style={{
                        marginTop: 8,
                        paddingTop: 6,
                        borderTop: "1px dashed var(--hairline)",
                    }}
                >
                    <Caption block>{rows[cut][1]}</Caption>
                    {/* Each of the job's rows on its own, as the app's. */}
                    {job.map((r) => (
                        <Grid key={r[0]} rows={[r]} />
                    ))}
                </div>
            )}
        </div>
    );
};

/**
 * One step's log, opened from its row (John, 2026-12-16): told →
 * activity → what it said → checks → handoff → files → earlier runs.
 */
function StepLog({ n, bot }) {
    const log = STEP_LOGS[`${n}:${bot}`];
    if (!log) {
        return <Caption block>{`${bot} hasn't started yet.`}</Caption>;
    }
    return (
        <div style={col({ gap: 14 })}>
            <Caption block>{`Started ${log.started} · ${log.why}`}</Caption>
            <Part label="What it was told">
                <span className="font-mono text-xs">
                    {`${log.lines[0].at} · ${log.lines[0].text} · `}
                    {link("see what it was told")}
                </span>
                <span>
                    <button
                        type="button"
                        className="self-start text-xs underline"
                    >
                        What this bot was given
                    </button>
                </span>
            </Part>
            <Part label="Its activity">
                <div
                    className="font-mono text-xs"
                    style={col({
                        gap: 4,
                        borderLeft: "2px solid var(--hairline)",
                        paddingLeft: 10,
                    })}
                >
                    {log.lines
                        .filter((l) => !l.told)
                        .map((l, i) => (
                            <span key={`${i}${l.text}`}>
                                {`${l.at} · ${l.text}`}
                                {/^Edited /.test(l.text) ? (
                                    <>
                                        {" +1 −1 · "}
                                        {link("show change")}
                                    </>
                                ) : null}
                            </span>
                        ))}
                </div>
                <span style={row({ gap: 12 })}>{link("Copy log")}</span>
            </Part>
            <Part label={`What ${bot} said`}>
                <div style={col({ gap: 4, alignItems: "flex-start" })}>
                    <div
                        // The app's StepProse classes.
                        className="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 leading-relaxed break-words"
                    >
                        <p>{log.said}</p>
                    </div>
                </div>
            </Part>
            <Part label={log.checks ? log.checks.title : "Checks"}>
                {log.checks ? (
                    <div style={col({ gap: 8 })}>
                        {(log.checks.earlier || []).map((e) => (
                            <div key={e.try} style={col({ gap: 2 })}>
                                <span
                                    className="text-sm"
                                    style={row({ gap: 8 })}
                                >
                                    <StatusBadge compact state="error" />
                                    {`Try ${e.try}: ${e.name} · ${e.reason}`}
                                </span>
                                <Caption block>{e.then}</Caption>
                                <span style={{ paddingLeft: 24 }}>
                                    {link("Show its output")}
                                </span>
                            </div>
                        ))}
                        {log.checks.rows.map((c) => (
                            // As the app's CheckList row: mark, name · why,
                            // and its state on the right.
                            <div key={c.name} style={col({ gap: 4 })}>
                                <div
                                    // As the app's check line: a passed
                                    // check's whole line opens its output.
                                    role={c.pass ? "button" : undefined}
                                    tabIndex={c.pass ? 0 : undefined}
                                    aria-expanded={c.pass ? false : undefined}
                                    style={row({
                                        gap: 8,
                                        alignItems: "flex-start",
                                    })}
                                >
                                    <StatusBadge
                                        compact
                                        state={
                                            c.waiting
                                                ? "warning"
                                                : c.pass
                                                  ? "success"
                                                  : "error"
                                        }
                                    />
                                    <span
                                        className="text-xs"
                                        style={{ flex: 1, minWidth: 0 }}
                                    >
                                        <span className="font-semibold">
                                            {c.name}
                                        </span>
                                        {c.pass ? "" : ` · ${c.reason}`}
                                    </span>
                                    <span className="text-xs font-mono">
                                        {c.waiting
                                            ? "waits for your look"
                                            : c.pass
                                              ? "passed"
                                              : "failed"}
                                    </span>
                                </div>
                                {c.output ? (
                                    <div
                                        style={col({ gap: 4, paddingLeft: 24 })}
                                    >
                                        <Code className="block whitespace-pre-wrap">
                                            {c.output}
                                        </Code>
                                        <span>{link("Copy")}</span>
                                    </div>
                                ) : c.waiting ? null : (
                                    <span style={{ paddingLeft: 24 }}>
                                        {/* The app's words for a passed check's output. */}
                                        {link("Show its full output")}
                                    </span>
                                )}
                            </div>
                        ))}
                        {log.checks.said ? (
                            <Caption
                                block
                            >{`Its checks: ${log.checks.said}`}</Caption>
                        ) : null}
                        {log.checks.after ? (
                            <Caption block>{log.checks.after}</Caption>
                        ) : null}
                    </div>
                ) : (
                    <Caption block>It has no checks.</Caption>
                )}
            </Part>
            <Part label="Its handoff (what it passed on)">
                <Rows rows={log.handoff} />
                <div>
                    <Button3 size="sm" title="Show handoff JSON" />
                </div>
            </Part>
            <Part label="Files it changed">
                {log.files ? (
                    <Code>{log.files}</Code>
                ) : (
                    <Caption block>No files changed.</Caption>
                )}
            </Part>
            <div style={row({ gap: 8 })}>
                <Button3 size="sm" title="See checks" />
                <Button3 size="sm" title={`${bot}'s earlier runs`} />
            </div>
        </div>
    );
}

/** One job: its steps, what needs you, its files, and Stop / Run again. */
export function JobView({ s, set, onClose = null }) {
    const n = s.job || 12;
    const job = JOBS.find((j) => j.n === n) || JOBS[0];
    const planDone = !!s.planDone;
    // Each step opens to its bot's log; the one that needs you is open.
    const [opened, setOpened] = React.useState(
        n === 10 ? { Coder: true } : { Planner: true }
    );
    const ticket = (job.title.match(/DASH-\d+/) || ["DASH-251"])[0];
    const live = job.group === "running";
    const needsYou = n === 12 && !planDone;
    const state = n === 12 ? (planDone ? "info" : "warning") : job.state;
    const word =
        n === 12
            ? planDone
                ? "Working"
                : "Waiting on you"
            : job.word.split(" · ")[0];
    return (
        <Panel padding={false} spacing="p-0" className="dr-modal-surface">
            <div style={col({ height: "100%" })}>
                <PanelHeader
                    title={
                        <span style={row()}>
                            <StatusBadge dot={false} state={state}>
                                {word}
                            </StatusBadge>
                            <Caption>{`Job #${n} · Code Factory · try 1`}</Caption>
                        </span>
                    }
                    actions={
                        <>
                            <Button3 size="sm" title={`Open ${ticket}`} />
                            <ActionMenu
                                label="Job actions"
                                items={[
                                    {
                                        key: "copy",
                                        label: "Copy log",
                                        onSelect: () => {},
                                    },
                                    {
                                        key: "del",
                                        label: "Delete job",
                                        danger: true,
                                        onSelect: () => {},
                                    },
                                ]}
                            />
                            {onClose ? (
                                <ButtonIcon3
                                    icon="xmark"
                                    ariaLabel="Close job"
                                    onClick={onClose}
                                />
                            ) : null}
                        </>
                    }
                />
                <div
                    style={col({
                        flex: 1,
                        overflow: "auto",
                        padding: "16px 20px",
                        gap: 16,
                    })}
                >
                    <SubHeading2
                        padding={false}
                        title={
                            n === 12
                                ? 'DASH-251 · formatCount(-1200) shows "-1200" instead of "-1.2K"'
                                : job.title
                        }
                    />
                    <Changed n="87" block>
                        <div>
                            {stepsFor(n, planDone).map(([title, st, w]) => (
                                <ListRow
                                    key={title}
                                    title={title}
                                    expanded={!!opened[title.split(" · ")[0]]}
                                    onToggle={(v) =>
                                        setOpened({
                                            ...opened,
                                            [title.split(" · ")[0]]: v,
                                        })
                                    }
                                    expandLabel={`${title.split(" · ")[0]}'s log`}
                                    details={
                                        <StepLog
                                            n={n}
                                            bot={title.split(" · ")[0]}
                                        />
                                    }
                                    leading={<StatusBadge compact state={st} />}
                                    control={
                                        /\d (s|min)$/.test(w) ? (
                                            <Caption>{w}</Caption>
                                        ) : (
                                            <StatusBadge dot={false} state={st}>
                                                {w}
                                            </StatusBadge>
                                        )
                                    }
                                />
                            ))}
                        </div>
                    </Changed>
                    {needsYou ? (
                        <Card
                            className="dr-chat-answer"
                            padding="px-3 py-3"
                            title="Fix negative numbers in formatCount"
                            actions={
                                <StatusBadge dot={false} state="warning">
                                    Needs you
                                </StatusBadge>
                            }
                        >
                            <ol
                                style={{ margin: 0, paddingLeft: 16 }}
                                className="text-sm"
                            >
                                <li style={{ listStyleType: "decimal" }}>
                                    Format the absolute value, then put the sign
                                    back
                                </li>
                                <li style={{ listStyleType: "decimal" }}>
                                    Add tests for -999, -1200 and -1,500,000
                                </li>
                                <li style={{ listStyleType: "decimal" }}>
                                    Open a pull request on dash-core
                                </li>
                            </ol>
                            <div style={row({ marginTop: 12 })}>
                                <Button onClick={() => set({ planDone: true })}>
                                    Approve plan
                                </Button>
                                <Button2>Send back…</Button2>
                            </div>
                        </Card>
                    ) : (
                        <Card variant="outline" padding="px-3 py-3">
                            <Caption block>
                                {n === 12
                                    ? "Plan approved · Coder started"
                                    : "Nothing needs you on this job."}
                            </Caption>
                        </Card>
                    )}
                    <div style={col({ gap: 8 })}>
                        <Caption>Files</Caption>
                        {FILES[n] ? (
                            <Code>{FILES[n]}</Code>
                        ) : (
                            <Caption block>No files changed.</Caption>
                        )}
                    </div>
                    <div>
                        <Button3
                            size="sm"
                            title="▸ What the bots know (5 bots)"
                        />
                    </div>
                    <div style={col({ gap: 8 })}>
                        <Caption>Message the team (through its lead)</Caption>
                        <div style={row()}>
                            <div style={{ flex: 1 }}>
                                <InputText
                                    ariaLabel="Message the team"
                                    value=""
                                    onChange={() => {}}
                                />
                            </div>
                            <Button2>Send</Button2>
                        </div>
                    </div>
                </div>
                <div
                    style={row({
                        justifyContent: "space-between",
                        padding: "12px 20px",
                    })}
                >
                    <Button3 danger="text" disabled={!live && n !== 12}>
                        <Icon icon="stop" />
                        Stop job
                    </Button3>
                    <Button2>Run again from here</Button2>
                </div>
            </div>
        </Panel>
    );
}

/** Jobs as this dashboard's own screen. */
export function JobsScreen({ s, set, go }) {
    const lead = LEADS[s.dash];
    const isNew = s.dash === "Inbox summary";
    const [filter, setFilter] = React.useState("all");
    const jobs = isNew
        ? []
        : JOBS.filter((j) =>
              filter === "all"
                  ? true
                  : filter === "needs"
                    ? j.state === "warning"
                    : j.group === filter
          );
    return (
        <WithDock lead={lead} s={s} set={set} go={go}>
            <div style={col({ flex: "1 1 0", minWidth: 0, height: H })}>
                <div
                    style={row({
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "12px 24px",
                        minHeight: 64,
                        borderBottom: "1px solid var(--hairline)",
                    })}
                >
                    <div style={row({ gap: 12 })}>
                        <BackTo name={s.dash} go={go} />
                        <Changed n="2">
                            <SubHeading padding={false} title="Jobs" />
                        </Changed>
                    </div>
                    <Button3
                        onClick={() => go({ jobs: false, screen: "workflow" })}
                    >
                        <Icon icon="bars-staggered" />
                        Workflow
                    </Button3>
                </div>
                <div
                    style={row({
                        alignItems: "stretch",
                        flex: 1,
                        minHeight: 0,
                        gap: 0,
                    })}
                >
                    <section
                        aria-label="Jobs list"
                        style={col({
                            width: 520,
                            flex: "none",
                            gap: 12,
                            padding: "16px 24px",
                        })}
                    >
                        <SearchInput
                            placeholder="Search jobs"
                            ariaLabel="Search jobs"
                        />
                        <SegmentedControl
                            size="sm"
                            ariaLabel="Show"
                            value={filter}
                            onChange={setFilter}
                            options={[
                                { value: "all", label: "All" },
                                { value: "needs", label: "Needs you" },
                                { value: "running", label: "Running" },
                                { value: "done", label: "Done" },
                                { value: "failed", label: "Failed" },
                            ]}
                        />
                        {jobs.length ? (
                            <JobRows
                                jobs={jobs}
                                go={go}
                                selected={s.job || 12}
                            />
                        ) : (
                            <Card variant="outline" padding="p-2">
                                <EmptyState
                                    title="No jobs yet"
                                    description="Run the workflow, or Test it first."
                                />
                            </Card>
                        )}
                    </section>
                    <section
                        aria-label="Job"
                        style={{
                            flex: "1 1 0",
                            minWidth: 0,
                            borderLeft: "1px solid var(--hairline)",
                        }}
                    >
                        {isNew ? (
                            <EmptyState
                                title="No job picked"
                                description="Pick a job to see its steps."
                            />
                        ) : (
                            <JobView
                                key={s.job || 12}
                                s={s}
                                set={set}
                                go={go}
                            />
                        )}
                    </section>
                </div>
            </div>
        </WithDock>
    );
}
