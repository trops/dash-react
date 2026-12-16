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
            ["Coder · tests failed 3 times", "error", "Failed"],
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

/** A step's log lines (the conversation view's Build log, as the app draws it). */
const LOGS = {
    Setup: {
        why: "Started by the job",
        lines: [
            ["11:38", "Setup was told: make the workspace for DASH-251", true],
            ["11:38", "Cloned dash-core into ~/DashFactory/DASH-251"],
            ["11:38", "Made branch fix/251"],
        ],
        said: "Setup said: the workspace is ready on fix/251.",
    },
    Triage: {
        why: "Started by the ticket DASH-251",
        lines: [
            ["11:38", "Triage was told: size DASH-251 and label it", true],
            ["11:38", "Read the ticket DASH-251"],
            ["11:38", "Set size S and label bug"],
        ],
        said: "Triage said: picked up DASH-251 (bug, size S).",
    },
    Planner: {
        why: "Started by Triage's handoff",
        lines: [
            [
                "11:38",
                "Planner was told: plan DASH-251 from Triage's handoff",
                true,
            ],
            ["11:39", "Read src/utils/format.js"],
            ["11:39", "Read test/format.test.js"],
            ["11:40", "Wrote the plan: 3 steps"],
        ],
        said: "Planner said: the plan is ready. Format the absolute value, then put the sign back; add tests for -999, -1200 and -1,500,000; open a pull request.",
    },
};

/**
 * One step's log, opened from its row (John, 2026-12-16: "the logs in an
 * accordion view for each bot"): what it was told, what it did, Copy log,
 * What this bot was given, and its earlier runs. A step still to come says
 * so.
 */
function StepLog({ bot }) {
    const log = LOGS[bot];
    if (!log) {
        return <Caption block>{`${bot} hasn't started yet.`}</Caption>;
    }
    const link = (text) => (
        <button type="button" className="underline">
            {text}
        </button>
    );
    return (
        <div style={col({ gap: 8 })}>
            <Caption block>{log.why}</Caption>
            <div
                className="font-mono text-xs"
                style={col({
                    gap: 4,
                    borderLeft: "2px solid var(--hairline)",
                    paddingLeft: 10,
                })}
            >
                {log.lines.map(([at, text, told]) => (
                    <span key={text}>
                        {`${at} · ${text}`}
                        {told ? <> · {link("see what it was told")}</> : null}
                    </span>
                ))}
            </div>
            <span style={row({ gap: 8 })}>
                <Caption>Its activity</Caption>
                {link("Copy log")}
            </span>
            <span className="text-sm">{log.said}</span>
            <span className="text-xs">{link("What this bot was given")}</span>
            <div>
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
    const [opened, setOpened] = React.useState({ Planner: true });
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
                                        <StepLog bot={title.split(" · ")[0]} />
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
                            <JobView s={s} set={set} go={go} />
                        )}
                    </section>
                </div>
            </div>
        </WithDock>
    );
}
