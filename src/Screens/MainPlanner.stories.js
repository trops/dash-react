import { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faArrowUpRightFromSquare,
    faCircle,
    faCog,
    faEllipsis,
    faFlask,
    faMagnifyingGlass,
    faPause,
    faPen,
    faPlay,
    faPlus,
    faStop,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Sidebar } from "../Common/Composites/Sidebar";
import { PanelHeader } from "../Common/Composites/PanelHeader";
import { ListRow } from "../Common/Composites/ListRow";
import { StatusBadge } from "../Common/Composites/StatusBadge";
import {
    ChatAvatar,
    ChatComposer,
    ChatMessage,
} from "../Common/Composites/Chat";
import { Panel } from "../Common/Panel";
import { Card } from "../Common/Card";
import { WidgetChrome } from "../Common/WidgetChrome";
import { Button, Button2, Button3 } from "../Common/Button";
import { ButtonIcon3 } from "../Common/ButtonIcon";
import { SegmentedControl } from "../Common/SegmentedControl";
import { InputText } from "../Common/Input/InputText";
import { SearchInput } from "../Common/Input/SearchInput";
import { SubHeading, SubHeading2, SubHeading3 } from "../Common/Text/Heading";
import { Caption } from "../Common/Text/Caption";
import { Paragraph2 } from "../Common/Text/Paragraph";
import { Code } from "../Common/Code";
import { Tag3 } from "../Common/Tag";
import { useDashTokens } from "../Hooks/useDashTokens";
import "../tailwind.css";

// The package index registers every icon; a story importing files directly
// registers the ones it uses.
library.add(
    faArrowUpRightFromSquare,
    faCircle,
    faCog,
    faEllipsis,
    faFlask,
    faMagnifyingGlass,
    faPause,
    faPen,
    faPlay,
    faPlus,
    faStop,
    faXmark
);

// The "Main screen with the Planner" mockup (DASH-283), composed only from
// existing dash-react components:
//   - the app menu: Sidebar (Header, Group of Items, Footer)
//   - the widgets: WidgetChrome with ListRow + StatusBadge rows
//   - the Planner rail: a Panel with a PanelHeader beside the dashboard
//     (not the modal Drawer), SegmentedControl for its views
//   - the chat: ChatMessage and ChatComposer, suggestions in its `above`
//   - the launcher: a Button2 with the ChatAvatar, fixed bottom right
//   - the job sheet: a Panel with a PanelHeader; steps are ListRows with a
//     StatusBadge
// Plain divs only lay things out.
export default {
    title: "Screens/Main and Planner",
    // The mockups' indigo theme, so the stories compare with them fairly.
    globals: { theme: "indigo" },
};

// The mockup's button density comes from the Buttons' own sizes (DASH-284):
// md 36px, sm 28px (the mockup's 30), xs 24px for suggestion chips.

const W = 1440;
const H = 900;

const row = (extra = {}) => ({
    display: "flex",
    alignItems: "center",
    gap: 8,
    ...extra,
});
const col = (extra = {}) => ({
    display: "flex",
    flexDirection: "column",
    ...extra,
});

const DASHBOARDS = [
    { name: "Code Factory", badge: "inbox", active: true },
    { name: "Probe", badge: "1" },
    { name: "Algolia merchandising" },
    { name: "Code Factory (Dash widgets)" },
];

const TICKETS = [
    { title: "DASH-251 · formatCount(-1200)", job: true },
    { title: "DASH-234 · formatBytes(1024)", state: "success", word: "Done" },
    {
        title: "DASH-263 · Style-check prompt",
        state: "neutral",
        word: "To do",
    },
    {
        title: "DASH-264 · Overnight memory soak",
        state: "neutral",
        word: "To do",
    },
];

const PRS = [
    {
        title: "fix/DASH-251-formatcount",
        state: "info",
        word: "Being written",
    },
    { title: "fix/DASH-234-formatbytes", state: "success", word: "Merged" },
    { title: "fix/DASH-265-ipc-audit", state: "success", word: "Merged" },
];

const RUNS = [30, 55, 40, 85, 65, 20, 10];

const TEAM = ["Tr", "Pl", "Co", "Re", "+2"];

function Dot({ active }) {
    const t = useDashTokens();
    return (
        <FontAwesomeIcon
            icon="circle"
            className={`h-2 w-2 ${active ? t.accent : t.muted}`}
        />
    );
}

function AppMenu({ inboxCount }) {
    return (
        <Sidebar width="w-full">
            <Sidebar.Header>
                <div style={{ padding: "8px 8px 15px" }}>
                    <SubHeading3
                        padding={false}
                        title="Dash"
                        className="font-bold"
                    />
                </div>
                <SearchInput
                    placeholder="Search or run…"
                    ariaLabel="Search or run"
                />
            </Sidebar.Header>
            <Sidebar.Content className="px-3 pt-0">
                <Sidebar.Group label="Dashboards">
                    {DASHBOARDS.map((d) => (
                        <Sidebar.Item
                            key={d.name}
                            icon={<Dot active={d.active} />}
                            active={!!d.active}
                            badge={
                                d.badge ? (
                                    <StatusBadge
                                        dot={false}
                                        state="warning"
                                        size="xs"
                                    >
                                        {d.badge === "inbox"
                                            ? String(inboxCount)
                                            : d.badge}
                                    </StatusBadge>
                                ) : null
                            }
                        >
                            {d.name}
                        </Sidebar.Item>
                    ))}
                    <Sidebar.Item icon={<FontAwesomeIcon icon="plus" />}>
                        New dashboard
                    </Sidebar.Item>
                </Sidebar.Group>
            </Sidebar.Content>
            <Sidebar.Footer border={false}>
                <Sidebar.Item>Settings</Sidebar.Item>
            </Sidebar.Footer>
        </Sidebar>
    );
}

function TeamStrip({ paused, onRun, onPause, onStop }) {
    return (
        <Card variant="outline" padding="px-4 py-3">
            <div
                style={row({
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px 16px",
                })}
            >
                <div style={row({ gap: 12 })}>
                    <div style={row({ gap: 2 })}>
                        {TEAM.map((a) => (
                            <ChatAvatar
                                key={a}
                                variant="soft"
                                className="h-[30px] w-[30px] rounded-full text-xs"
                            >
                                {a}
                            </ChatAvatar>
                        ))}
                    </div>
                    <div style={col()}>
                        <SubHeading3
                            padding={false}
                            title="Code Factory team · 6 bots"
                        />
                        <Caption>Next run weekdays 09:00</Caption>
                    </div>
                    {paused ? (
                        <StatusBadge dot={false} state="neutral">
                            Paused
                        </StatusBadge>
                    ) : (
                        <StatusBadge dot={false} state="info">
                            1 job running
                        </StatusBadge>
                    )}
                </div>
                <div style={row()}>
                    <Button onClick={onRun}>
                        <FontAwesomeIcon icon="play" className="h-3 w-3" />
                        Run now
                    </Button>
                    <ButtonIcon3
                        variant="outline"
                        icon={paused ? "play" : "pause"}
                        ariaLabel={paused ? "Resume" : "Pause"}
                        onClick={onPause}
                    />
                    <Button2 onClick={onStop}>
                        <FontAwesomeIcon icon="stop" className="h-3 w-3" />
                        Stop
                    </Button2>
                    <Button2>
                        <FontAwesomeIcon icon="flask" className="h-3 w-3" />
                        Test
                    </Button2>
                    <Button2>
                        <StatusBadge compact state="success" />
                        Setup 5/5
                    </Button2>
                    <Button3>
                        <FontAwesomeIcon icon="plus" className="h-3 w-3" />
                        Add bot
                    </Button3>
                </div>
            </div>
        </Card>
    );
}

function WidgetMenu({ name }) {
    return (
        <ButtonIcon3
            icon="ellipsis"
            ariaLabel={`${name} widget menu`}
            tooltip="Widget menu"
        />
    );
}

function Bars() {
    const t = useDashTokens();
    // dash-react has no chart; the widget's bars are layout boxes filled
    // with the theme's accent-soft role.
    return (
        <div
            aria-hidden="true"
            style={row({ alignItems: "flex-end", height: 96, paddingTop: 4 })}
        >
            {RUNS.map((h, i) => (
                <div
                    key={i}
                    className={`rounded-t ${t.accentSoft}`}
                    style={{ flex: 1, height: `${h}%` }}
                />
            ))}
        </div>
    );
}

function Widgets({ jobStatus, onOpenJob }) {
    const t = useDashTokens();
    // 1px lines between a widget's rows (the mockup's `.li`).
    const line = (i) => (i ? `rounded-none border-t ${t.hairline}` : "");
    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 16,
            }}
        >
            <WidgetChrome
                divider={false}
                title="Open tickets"
                actions={<WidgetMenu name="Open tickets" />}
            >
                <div style={{ margin: "0 -8px" }}>
                    {TICKETS.map((tk, i) => (
                        <ListRow
                            key={tk.title}
                            className={line(i)}
                            title={tk.title}
                            onClick={tk.job ? onOpenJob : null}
                            control={
                                tk.job ? (
                                    <StatusBadge
                                        dot={false}
                                        state={jobStatus.state}
                                    >
                                        {jobStatus.ticket}
                                    </StatusBadge>
                                ) : (
                                    <StatusBadge dot={false} state={tk.state}>
                                        {tk.word}
                                    </StatusBadge>
                                )
                            }
                        />
                    ))}
                </div>
            </WidgetChrome>
            <WidgetChrome
                divider={false}
                title="Pull requests"
                actions={<WidgetMenu name="Pull requests" />}
            >
                <div style={{ margin: "0 -8px" }}>
                    {PRS.map((pr, i) => (
                        <ListRow
                            key={pr.title}
                            className={line(i)}
                            title={pr.title}
                            control={
                                <StatusBadge dot={false} state={pr.state}>
                                    {pr.word}
                                </StatusBadge>
                            }
                        />
                    ))}
                </div>
            </WidgetChrome>
            <WidgetChrome
                divider={false}
                title="Runs this week"
                actions={<WidgetMenu name="Runs this week" />}
            >
                <Bars />
                <Caption block className="mt-2.5">
                    16 jobs · 13 done · 2 failed · 1 stopped
                </Caption>
            </WidgetChrome>
        </div>
    );
}

function JobSheet({ planDone, onApprove, onClose }) {
    const steps = [
        {
            title: "Setup · workspace ready on fix/DASH-251-formatcount",
            state: "success",
            word: "Done",
            time: "4 s",
        },
        {
            title: "Triage · picked up DASH-251",
            state: "success",
            word: "Done",
            time: "21 s",
        },
        planDone
            ? {
                  title: "Planner · plan approved",
                  state: "success",
                  word: "Done",
              }
            : {
                  title: "Planner · plan ready",
                  state: "warning",
                  word: "Needs you",
              },
        planDone
            ? {
                  title: "Coder · writing the fix",
                  state: "info",
                  word: "Working",
              }
            : { title: "Coder", state: "neutral", word: "To do" },
        { title: "Reviewer", state: "neutral", word: "To do" },
        { title: "Teardown", state: "neutral", word: "To do" },
    ];
    return (
        <aside
            aria-label="Job 12"
            style={{
                position: "absolute",
                top: 0,
                right: 0,
                bottom: 0,
                width: 560,
                zIndex: 5,
            }}
        >
            <Panel padding={false} spacing="p-0" className="dr-modal-surface">
                <div style={col({ height: "100%" })}>
                    <PanelHeader
                        title={
                            <span style={row()}>
                                <StatusBadge
                                    dot={false}
                                    state={planDone ? "info" : "warning"}
                                    live
                                >
                                    {planDone ? "Working" : "Waiting on you"}
                                </StatusBadge>
                                <Caption>
                                    Job #12 · Code Factory · try 1
                                </Caption>
                            </span>
                        }
                        actions={
                            <>
                                <Button3 size="sm">
                                    <FontAwesomeIcon
                                        icon="arrow-up-right-from-square"
                                        className="h-3 w-3"
                                    />
                                    Pop out
                                </Button3>
                                <ButtonIcon3
                                    icon="xmark"
                                    ariaLabel="Close job"
                                    onClick={onClose}
                                />
                            </>
                        }
                    />
                    <div
                        style={col({
                            flex: 1,
                            overflow: "auto",
                            padding: "16px 20px",
                            gap: 14,
                        })}
                    >
                        <SubHeading2
                            padding={false}
                            title={
                                'DASH-251 · formatCount(-1200) shows "-1200" instead of "-1.2K"'
                            }
                        />
                        <div>
                            {steps.map((s) => (
                                <ListRow
                                    key={s.title}
                                    title={s.title}
                                    leading={
                                        <StatusBadge compact state={s.state} />
                                    }
                                    control={
                                        s.time ? (
                                            <Caption>{s.time}</Caption>
                                        ) : (
                                            <StatusBadge
                                                dot={false}
                                                state={s.state}
                                            >
                                                {s.word}
                                            </StatusBadge>
                                        )
                                    }
                                />
                            ))}
                        </div>
                        {planDone ? (
                            <Card variant="outline">
                                <StatusBadge dot={false} state="success">
                                    Plan approved · Coder started
                                </StatusBadge>
                            </Card>
                        ) : (
                            <Card
                                className="dr-chat-answer"
                                padding="px-3 py-2.5"
                                title="Fix negative numbers in formatCount"
                                actions={
                                    <StatusBadge dot={false} state="warning">
                                        Needs you
                                    </StatusBadge>
                                }
                            >
                                <ol
                                    style={{
                                        margin: 0,
                                        paddingLeft: 18,
                                        listStyleType: "decimal",
                                    }}
                                    className="text-sm"
                                >
                                    <li style={{ listStyleType: "decimal" }}>
                                        Format the absolute value, then put the
                                        sign back
                                    </li>
                                    <li style={{ listStyleType: "decimal" }}>
                                        Add tests for -999, -1200 and -1,500,000
                                    </li>
                                    <li style={{ listStyleType: "decimal" }}>
                                        Open a pull request on dash-core
                                    </li>
                                </ol>
                                <div style={row({ marginTop: 12 })}>
                                    <Button onClick={onApprove}>
                                        Approve plan
                                    </Button>
                                    <Button2>Change something…</Button2>
                                    <Button3 danger="text">Deny</Button3>
                                </div>
                            </Card>
                        )}
                        <div style={col({ gap: 6 })}>
                            <Caption>Files</Caption>
                            <Code>
                                src/utils/format.js · test/format.test.js
                            </Code>
                        </div>
                        <div style={col({ gap: 6 })}>
                            <Caption>Message the team</Caption>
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
                        <Button3 danger="text">
                            <FontAwesomeIcon icon="stop" className="h-3 w-3" />
                            Stop job
                        </Button3>
                        <Button2>Run again from here</Button2>
                    </div>
                </div>
            </Panel>
        </aside>
    );
}

const SUGGESTIONS = [
    { key: "la", label: "Work on DASH-271" },
    { key: "lb", label: "Look at PR #1094" },
    { key: "lc", label: "Check docs for broken links" },
];

function LeadChat({ s, set, onOpenJob }) {
    return (
        <div style={col({ gap: 8 })}>
            <div style={row({ gap: 10, marginBottom: 4 })}>
                <ChatAvatar className="h-9 w-9 rounded-full text-xs">
                    Pl
                </ChatAvatar>
                <SubHeading3 padding={false} title="Planner" />
            </div>
            <ChatMessage avatar={false}>
                Morning. DASH-251 came in overnight. Triage picked it up and
                I&apos;ve written a plan.
            </ChatMessage>
            {s.planDone ? (
                <ChatMessage role="note">
                    Plan approved · Coder has started on #12
                </ChatMessage>
            ) : (
                <Card className="dr-chat-answer" padding="px-3 py-2.5">
                    <div style={col({ gap: 8 })}>
                        <div style={row()}>
                            <StatusBadge dot={false} state="warning">
                                Plan
                            </StatusBadge>
                            <Caption>Job #12</Caption>
                        </div>
                        <Paragraph2
                            padding={false}
                            text="Fix negative numbers in formatCount (3 steps)"
                        />
                        <div style={row()}>
                            <Button
                                size="sm"
                                onClick={() => set({ planDone: true })}
                            >
                                Approve
                            </Button>
                            <Button2 size="sm" onClick={onOpenJob}>
                                Open plan
                            </Button2>
                        </div>
                    </div>
                </Card>
            )}
            <ChatMessage role="you">What&apos;s left on DASH-264?</ChatMessage>
            <ChatMessage avatar={false}>
                Nothing started yet. Want me to queue it after #12, or run it
                tonight?
            </ChatMessage>
            <div style={row()}>
                <Button2
                    size="sm"
                    onClick={() =>
                        set({
                            chat: s.chat.concat([
                                {
                                    you: true,
                                    text: "Queue DASH-264 after #12.",
                                },
                                {
                                    text: "Done. Job #14 will start when #12 finishes. It is in Running as Queued.",
                                },
                            ]),
                        })
                    }
                >
                    Queue after #12
                </Button2>
                <Button2 size="sm">Tonight</Button2>
            </div>
            {s.chat.map((m, i) => (
                <ChatMessage
                    key={i}
                    role={m.you ? "you" : "reply"}
                    avatar={false}
                >
                    {m.text}
                </ChatMessage>
            ))}
            {s.la ? (
                <>
                    <ChatMessage role="you">Work on DASH-271</ChatMessage>
                    <Card
                        className="dr-chat-answer"
                        padding="px-3 py-2.5"
                        title="Fix DASH bugs · DASH-271"
                    >
                        <div style={col({ gap: 8 })}>
                            <Caption>
                                formatBytes rounds 1023 wrong. Bug, size S.
                            </Caption>
                            <div style={row({ flexWrap: "wrap", gap: 4 })}>
                                {[
                                    ["Triage", "success", "size"],
                                    ["Planner", "warning", "you approve plan"],
                                    ["Coder", "success", "tests"],
                                    ["Reviewer", "warning", "you approve PR"],
                                ].map(([bot, state, gate]) => (
                                    <StatusBadge
                                        dot={false}
                                        key={bot}
                                        state={state}
                                        size="xs"
                                    >
                                        {bot} · {gate}
                                    </StatusBadge>
                                ))}
                            </div>
                            {s.laStarted ? (
                                <span style={{ alignSelf: "flex-start" }}>
                                    <StatusBadge dot={false} state="info">
                                        Started · job #14
                                    </StatusBadge>
                                </span>
                            ) : (
                                <div style={row()}>
                                    <Button
                                        size="sm"
                                        onClick={() => set({ laStarted: true })}
                                    >
                                        Start job
                                    </Button>
                                    <Button2
                                        size="sm"
                                        onClick={() =>
                                            set({
                                                laStarted: true,
                                                laSkip: true,
                                            })
                                        }
                                    >
                                        Skip Triage
                                    </Button2>
                                    <Button3 size="sm">Other workflow</Button3>
                                </div>
                            )}
                        </div>
                    </Card>
                    {s.laStarted ? (
                        <ChatMessage avatar={false}>
                            Job #14 started
                            {s.laSkip ? ", skipping Triage" : ""}. It&apos;s
                            queued after #12 and will show on the Job run
                            widget. I&apos;ll bring the plan here for your OK.
                        </ChatMessage>
                    ) : null}
                </>
            ) : null}
            {s.lb ? (
                <>
                    <ChatMessage role="you">
                        Can someone look at PR #1094?
                    </ChatMessage>
                    <ChatMessage avatar={false}>
                        Two workflows could do that. Which one?
                    </ChatMessage>
                    <Card variant="outline" padding="p-2">
                        <ListRow
                            title="Review a PR"
                            onClick={() => set({ lbPicked: true })}
                        />
                        <ListRow
                            title="Fix DASH bugs, from Reviewer on"
                            onClick={() => set({ lbPicked: true })}
                        />
                    </Card>
                    {s.lbPicked ? (
                        <ChatMessage avatar={false}>
                            Started &quot;Review a PR&quot; on #1094. I&apos;ll
                            post the verdict here.
                        </ChatMessage>
                    ) : null}
                </>
            ) : null}
            {s.lc ? (
                <>
                    <ChatMessage role="you">
                        Check our docs for broken links
                    </ChatMessage>
                    <ChatMessage avatar={false}>
                        No workflow here does that yet. Run it once, or lay it
                        out so it runs every week?
                    </ChatMessage>
                    <Card className="dr-chat-answer" padding="px-3 py-2.5">
                        <div style={col({ gap: 8 })}>
                            <div style={row({ gap: 4, flexWrap: "wrap" })}>
                                <StatusBadge
                                    dot={false}
                                    state="success"
                                    size="xs"
                                >
                                    Docs · every link answers
                                </StatusBadge>
                                <StatusBadge
                                    dot={false}
                                    state="warning"
                                    size="xs"
                                >
                                    You approve the PR
                                </StatusBadge>
                            </div>
                            <div style={row()}>
                                <Button
                                    size="sm"
                                    onClick={() => set({ lcOnce: true })}
                                >
                                    Run it once
                                </Button>
                                <Button2 size="sm">
                                    Lay it out as a workflow
                                </Button2>
                            </div>
                            {s.lcOnce ? (
                                <span style={{ alignSelf: "flex-start" }}>
                                    <StatusBadge dot={false} state="info">
                                        Running once · Docs bot
                                    </StatusBadge>
                                </span>
                            ) : null}
                        </div>
                    </Card>
                </>
            ) : null}
        </div>
    );
}

function InboxView({ s, set, onOpenJob }) {
    return (
        <div style={col({ gap: 8 })}>
            {s.toolAnswer ? (
                <StatusBadge dot={false} state="success">
                    {s.toolAnswer}
                </StatusBadge>
            ) : (
                <Card
                    className="dr-chat-answer"
                    padding="px-3 py-2.5"
                    title="Coder · Job #12 · Code Factory"
                    actions={
                        <StatusBadge dot={false} state="warning">
                            Permission
                        </StatusBadge>
                    }
                >
                    <Code>npm test -- format</Code>
                    <div style={row({ marginTop: 8 })}>
                        <Button
                            size="sm"
                            onClick={() =>
                                set({
                                    toolAnswer:
                                        "Allowed once · npm test -- format",
                                })
                            }
                        >
                            Allow once
                        </Button>
                        <Button2
                            size="sm"
                            onClick={() =>
                                set({
                                    toolAnswer:
                                        "Always allowed for Code Factory · npm test",
                                })
                            }
                        >
                            Always for this team
                        </Button2>
                        <Button3
                            size="sm"
                            danger="text"
                            onClick={() =>
                                set({
                                    toolAnswer: "Denied · Coder was told why",
                                })
                            }
                        >
                            Deny
                        </Button3>
                    </div>
                </Card>
            )}
            {s.planDone ? (
                <StatusBadge dot={false} state="success">
                    Plan approved · Job #12 continues
                </StatusBadge>
            ) : (
                <Card
                    className="dr-chat-answer"
                    padding="px-3 py-2.5"
                    title="Planner · Job #12 · Code Factory"
                    actions={
                        <StatusBadge dot={false} state="warning">
                            Plan
                        </StatusBadge>
                    }
                >
                    <Paragraph2
                        padding={false}
                        text="Fix negative numbers in formatCount (3 steps)"
                    />
                    <div style={row({ marginTop: 8 })}>
                        <Button
                            size="sm"
                            onClick={() => set({ planDone: true })}
                        >
                            Approve
                        </Button>
                        <Button2 size="sm" onClick={onOpenJob}>
                            Open plan
                        </Button2>
                    </div>
                </Card>
            )}
            <Card
                variant="outline"
                title="Probe lead · Probe"
                actions={
                    <StatusBadge dot={false} state="warning">
                        Question
                    </StatusBadge>
                }
            >
                <Paragraph2
                    padding={false}
                    text="Which branch should the probe run against?"
                />
                <div style={row({ marginTop: 8 })}>
                    <Button2 size="sm">Answer here</Button2>
                    <Button3 size="sm">Go to Probe</Button3>
                </div>
            </Card>
        </div>
    );
}

function RunningView({ s, onOpenJob }) {
    return (
        <Card variant="outline" padding="p-2">
            <ListRow
                title="DASH-251 · formatCount(-1200)"
                onClick={onOpenJob}
                control={
                    <StatusBadge
                        dot={false}
                        state={s.planDone ? "info" : "warning"}
                    >
                        {s.planDone
                            ? "Coder · step 3 of 4"
                            : "Planner · waiting on you"}
                    </StatusBadge>
                }
            />
            <ListRow
                title="Self-test with DASH-234"
                onClick={onOpenJob}
                control={
                    <StatusBadge dot={false} state="info">
                        Coder · step 3 of 4
                    </StatusBadge>
                }
            />
        </Card>
    );
}

function HistoryView() {
    return (
        <Card variant="outline" padding="p-2">
            <ListRow
                title="Job #11 · DASH-251 · formatCount(-1200)"
                control={
                    <StatusBadge dot={false} state="success">
                        Done · 30 s
                    </StatusBadge>
                }
            />
            <ListRow
                title="Job #10 · DASH-247 · formatCount(999999)"
                control={
                    <StatusBadge dot={false} state="error">
                        Failed at Coder
                    </StatusBadge>
                }
                trailing={<Button2 size="sm">Retry</Button2>}
            />
            <ListRow
                title="Job #9 · DASH-246 · README links"
                control={
                    <StatusBadge dot={false} state="neutral">
                        Stopped by you
                    </StatusBadge>
                }
            />
        </Card>
    );
}

function PlannerRail({ s, set, inboxCount, onClose, onPause, onOpenJob }) {
    const [draft, setDraft] = useState("");
    return (
        <Panel padding={false} spacing="p-0">
            <div style={col({ height: "100%" })}>
                <PanelHeader
                    title="Planner and activity"
                    actions={
                        <>
                            <Button2 size="sm" onClick={onPause}>
                                <FontAwesomeIcon
                                    icon={s.paused ? "play" : "pause"}
                                    className="h-3 w-3"
                                />
                                {s.paused ? "Resume all" : "Pause all"}
                            </Button2>
                            <ButtonIcon3
                                icon="xmark"
                                ariaLabel="Close"
                                onClick={onClose}
                            />
                        </>
                    }
                />
                <div style={{ padding: "4px 16px 0" }}>
                    <SegmentedControl
                        block
                        size="md"
                        ariaLabel="Planner views"
                        className="w-full"
                        value={s.tab}
                        onChange={(tab) => set({ tab })}
                        options={[
                            { value: "chat", label: "Lead" },
                            {
                                value: "inbox",
                                label: (
                                    <span style={row({ gap: 6 })}>
                                        Inbox
                                        {inboxCount ? (
                                            <Tag3 text={String(inboxCount)} />
                                        ) : null}
                                    </span>
                                ),
                            },
                            { value: "running", label: "Running" },
                            { value: "history", label: "History" },
                        ]}
                    />
                </div>
                <div
                    style={col({
                        flex: 1,
                        minHeight: 0,
                        overflow: "auto",
                        padding: "12px 16px",
                    })}
                >
                    {s.tab === "chat" ? (
                        <LeadChat s={s} set={set} onOpenJob={onOpenJob} />
                    ) : null}
                    {s.tab === "inbox" ? (
                        <InboxView s={s} set={set} onOpenJob={onOpenJob} />
                    ) : null}
                    {s.tab === "running" ? (
                        <RunningView s={s} onOpenJob={onOpenJob} />
                    ) : null}
                    {s.tab === "history" ? <HistoryView /> : null}
                </div>
                <ChatComposer
                    value={draft}
                    onChange={setDraft}
                    onSend={(text) => {
                        set({
                            tab: "chat",
                            chat: s.chat.concat([{ you: true, text }]),
                        });
                        setDraft("");
                    }}
                    placeholder="Message Planner"
                    rows={1}
                    hint={null}
                    above={
                        <div style={row({ flexWrap: "wrap", gap: 6 })}>
                            {SUGGESTIONS.map((sg) => (
                                <Button2
                                    size="xs"
                                    shape="pill"
                                    padding="px-2.5 py-0.5"
                                    key={sg.key}
                                    onClick={() =>
                                        set({ tab: "chat", [sg.key]: true })
                                    }
                                >
                                    {sg.label}
                                </Button2>
                            ))}
                        </div>
                    }
                />
            </div>
        </Panel>
    );
}

function Launcher({ unread, last, onOpen }) {
    return (
        <div style={{ position: "absolute", right: 20, bottom: 20, zIndex: 4 }}>
            <Button2
                onClick={onOpen}
                ariaLabel="Open Planner"
                spacing="pl-2 pr-3.5 py-2"
            >
                <ChatAvatar className="h-8 w-8 rounded-lg text-xs">
                    Pl
                </ChatAvatar>
                <span style={col({ alignItems: "flex-start", minWidth: 0 })}>
                    <span>Planner</span>
                    {unread > 0 ? <Caption>{last}</Caption> : null}
                </span>
                {unread > 0 ? (
                    <StatusBadge dot={false} state="warning">
                        {String(unread)}
                    </StatusBadge>
                ) : null}
            </Button2>
        </div>
    );
}

const INITIAL = {
    rail: false,
    unread: 2,
    last: "Plan for job #12 needs your OK",
    tab: "chat",
    sheet: false,
    planDone: false,
    toolAnswer: "",
    paused: false,
    chat: [],
    la: false,
    lb: false,
    lc: false,
    laStarted: false,
    laSkip: false,
    lbPicked: false,
    lcOnce: false,
};

function MainPlannerScreen({ initial = {} }) {
    const [s, setS] = useState({ ...INITIAL, ...initial });
    const set = (o) => setS((p) => ({ ...p, ...o }));
    const inboxCount = 1 + (s.planDone ? 0 : 1) + (s.toolAnswer ? 0 : 1);
    const note = (text) =>
        setS((p) => ({
            ...p,
            chat: p.chat.concat([{ text }]),
            unread: p.rail ? 0 : p.unread + 1,
            last: text,
        }));
    const togglePause = () => {
        note(s.paused ? "Bots resumed." : "All bots paused.");
        set({ paused: !s.paused });
    };
    const jobStatus = s.planDone
        ? { state: "info", ticket: "Job #12 working" }
        : { state: "warning", ticket: "Job #12 needs you" };
    const openJob = () => set({ sheet: true });
    return (
        <div
            data-testid="main-planner"
            style={{
                position: "relative",
                display: "flex",
                width: W,
                // The theme frame pads by 20px; the screen runs edge to edge
                // like the mockup (as Workflow's does).
                margin: -20,
                // In a narrower window the screen narrows with it rather
                // than spilling out of its theme frame.
                maxWidth: "100%",
                height: H,
                overflow: "hidden",
            }}
        >
            <div style={{ width: 212, flex: "none" }}>
                <AppMenu inboxCount={inboxCount} />
            </div>
            <div
                style={col({
                    position: "relative",
                    flex: "1 1 0",
                    minWidth: 0,
                    padding: "20px 24px",
                    gap: 16,
                    overflow: "hidden",
                })}
            >
                <div style={row({ justifyContent: "space-between" })}>
                    <div style={row({ gap: 14 })}>
                        <SubHeading padding={false} title="Code Factory" />
                        <ButtonIcon3
                            icon="cog"
                            variant="outline"
                            ariaLabel="Dashboard settings"
                        />
                    </div>
                    <Button3>
                        <FontAwesomeIcon icon="pen" className="h-3 w-3" />
                        Edit layout
                    </Button3>
                </div>
                <TeamStrip
                    paused={s.paused}
                    onRun={() => note("Started job #14.")}
                    onPause={togglePause}
                    onStop={() => {}}
                />
                <Widgets jobStatus={jobStatus} onOpenJob={openJob} />
                {s.sheet ? (
                    <JobSheet
                        planDone={s.planDone}
                        onApprove={() => set({ planDone: true })}
                        onClose={() => set({ sheet: false })}
                    />
                ) : null}
            </div>
            {s.rail ? (
                <aside
                    aria-label="Planner and activity"
                    style={{ width: 400, flex: "none" }}
                >
                    <PlannerRail
                        s={s}
                        set={set}
                        inboxCount={inboxCount}
                        onClose={() => set({ rail: false })}
                        onPause={togglePause}
                        onOpenJob={openJob}
                    />
                </aside>
            ) : (
                <Launcher
                    unread={s.unread}
                    last={s.last}
                    onOpen={() => set({ rail: true, unread: 0 })}
                />
            )}
        </div>
    );
}

// Rail closed: the dashboard and the Planner launcher, bottom right.
export const RailClosed = () => <MainPlannerScreen />;
RailClosed.parameters = { portalMode: "dark" };

export const RailClosedLight = () => <MainPlannerScreen />;
RailClosedLight.parameters = { portalMode: "light" };

// Rail open: the Planner's chat beside the dashboard, with a job it laid out.
export const RailOpen = () => (
    <MainPlannerScreen initial={{ rail: true, unread: 0, la: true }} />
);
RailOpen.parameters = { portalMode: "dark" };

export const RailOpenLight = () => (
    <MainPlannerScreen initial={{ rail: true, unread: 0, la: true }} />
);
RailOpenLight.parameters = { portalMode: "light" };

// The job sheet: job #12's steps and the plan waiting on you.
export const JobOpen = () => (
    <MainPlannerScreen
        initial={{ rail: true, unread: 0, la: true, sheet: true }}
    />
);
JobOpen.parameters = { portalMode: "dark" };
