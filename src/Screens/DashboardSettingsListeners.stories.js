import { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faPlay,
    faTableCellsLarge,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { mock, MockWrapper } from "../Mock";
import { SettingsModal } from "../Common/Composites/SettingsModal";
import { Sidebar } from "../Common/Composites/Sidebar";
import { ListRow } from "../Common/Composites/ListRow";
import { PanelHeader } from "../Common/Composites/PanelHeader";
import { StatusBadge } from "../Common/Composites/StatusBadge";
import { AlertBanner } from "../Common/AlertBanner";
import { Card } from "../Common/Card";
import { Button, Button2 } from "../Common/Button";
import { Checkbox } from "../Common/Input/Checkbox";
import { Caption } from "../Common/Text/Caption";
import { Icon3 } from "../Common/Icon";
import { SubHeading } from "../Common/Text/Heading";
import { useDashTokens } from "../Hooks/useDashTokens";
import "../tailwind.css";

// The package index registers every icon; a story importing files directly
// registers the ones it uses.
library.add(faPlay, faTableCellsLarge, faXmark);

export default {
    title: "Screens/Dashboard settings › Listeners",
    // The mockups' indigo theme, so the story compares with them fairly.
    globals: { theme: "indigo" },
};

// The Dashboard settings › Listeners mockup (DASH-282), composed from
// existing components only: SettingsModal for the window, Sidebar for the
// menu, one outline Card split into two columns (PanelHeader + ListRows),
// Caption for the sender line, StatusBadge for the removed-sender dot,
// Checkbox for the ticks, AlertBanner + Button2 for the warning.
const TABS = [
    "Providers",
    "Listeners",
    "Notifications",
    "Widgets",
    "Permissions",
    "Bots",
    "Dependencies",
];
// [event, sender, sender removed]
const EVENTS = [
    ["ticketSelected", "Open tickets"],
    ["prSelected", "Pull requests"],
    ["prNeedsDocs", "Reviewer (bot)"],
    ["jobFinished", "Fix DASH bugs"],
    ["sprintSelected", "Sprint chart", true],
];
// [kind, name, events it accepts ("*" = any)]
const LISTENERS = [
    ["widget", "Pull requests", ["ticketSelected", "prSelected"]],
    ["widget", "Open tickets", ["sprintSelected"]],
    ["widget", "Runs this week", ["jobFinished"]],
    ["widget", "Docs queue", ["prNeedsDocs"]],
    [
        "widget",
        "Bot activity",
        ["jobFinished", "prNeedsDocs", "ticketSelected"],
    ],
    ["workflow", "Fix DASH bugs", "*"],
    ["workflow", "Update docs", "*"],
];
const WIRED = [
    "ticketSelected|Pull requests",
    "ticketSelected|Fix DASH bugs",
    "prNeedsDocs|Docs queue",
    "jobFinished|Runs this week",
    "sprintSelected|Open tickets",
];

const handlerName = (ev) => "on" + ev.charAt(0).toUpperCase() + ev.slice(1);
const wiredTo = (wired, ev) => wired.filter((w) => w.startsWith(ev + "|"));

function Listeners({ wired, setWired, ev, setEv }) {
    const t = useDashTokens();
    const [curEv, curSrc, curRemoved] = EVENTS[ev];
    const removed = curRemoved && wiredTo(wired, curEv).length > 0;
    const listeners = LISTENERS.filter(
        ([, name, accepts]) =>
            (accepts === "*" || accepts.includes(curEv)) && name !== curSrc
    );
    const row = `rounded-none pl-1.5 pr-3.5 py-0.5 border-b ${t.hairline}`;

    return (
        <Card
            variant="outline"
            padding="p-0"
            className="flex-1 min-h-0 overflow-hidden"
        >
            <div className="grid grid-cols-2 h-full">
                <div className="flex flex-col min-w-0">
                    <PanelHeader title="Events" className="py-3" />
                    {EVENTS.map(([name, src, gone], i) => {
                        const n = wiredTo(wired, name).length;
                        return (
                            <ListRow
                                key={name}
                                testId={`event-${name}`}
                                className={row}
                                selected={i === ev}
                                onClick={() => setEv(i)}
                                mono
                                title={name}
                                meta={
                                    <Caption>
                                        {gone ? `${src} (removed)` : src}
                                    </Caption>
                                }
                                control={
                                    <div className="flex items-center gap-2.5">
                                        {gone && n > 0 && (
                                            <StatusBadge
                                                compact
                                                state="warning"
                                            />
                                        )}
                                        <Caption>{n || ""}</Caption>
                                        <Caption aria-hidden="true">›</Caption>
                                    </div>
                                }
                            />
                        );
                    })}
                </div>
                <div className={`flex flex-col min-w-0 border-l ${t.hairline}`}>
                    <PanelHeader
                        title={`Listening to ${curEv}`}
                        className="py-3"
                    />
                    {removed && (
                        <AlertBanner
                            variant="error"
                            quiet
                            showIcon={false}
                            animate={false}
                            className="mx-3.5 my-2.5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span>
                                    {curSrc} was removed, so nothing sends this.
                                </span>
                                <Button2
                                    title="Unwire all"
                                    size="sm"
                                    onClick={() =>
                                        setWired(
                                            wired.filter(
                                                (w) =>
                                                    !w.startsWith(curEv + "|")
                                            )
                                        )
                                    }
                                />
                            </div>
                        </AlertBanner>
                    )}
                    {listeners.map(([kind, name]) => {
                        const key = `${curEv}|${name}`;
                        const on = wired.includes(key);
                        const flip = () =>
                            setWired(
                                on
                                    ? wired.filter((w) => w !== key)
                                    : [...wired, key]
                            );
                        return (
                            <ListRow
                                key={name}
                                testId={`listener-${name}`}
                                className={row}
                                chosen={on}
                                leading={
                                    <Checkbox
                                        checked={on}
                                        onChange={flip}
                                        ariaLabel={`${name} listens to ${curEv}`}
                                    />
                                }
                                icon={
                                    // A 22px tile on the accent tint (the
                                    // mockup's `.wi2`): Icon3 on a token fill.
                                    <span
                                        className={`flex items-center justify-center rounded-md ${t.accentSoft}`}
                                        style={{ width: 22, height: 22 }}
                                    >
                                        <Icon3
                                            icon={
                                                kind === "widget"
                                                    ? "table-cells-large"
                                                    : "play"
                                            }
                                            size="h-2.5 w-2.5"
                                            textColor={t.accent}
                                        />
                                    </span>
                                }
                                title={name}
                                onClick={flip}
                                control={
                                    <Caption className="font-mono">
                                        {kind === "widget"
                                            ? handlerName(curEv)
                                            : "trigger"}
                                    </Caption>
                                }
                            />
                        );
                    })}
                    {listeners.length === 0 && (
                        <Caption className="p-3">
                            Nothing on this dashboard handles this event.
                        </Caption>
                    )}
                </div>
            </div>
        </Card>
    );
}

function DashboardSettings({
    initialTab = "Listeners",
    initialEvent = 0,
    initialWired = WIRED,
}) {
    const [tab, setTab] = useState(initialTab);
    const [ev, setEv] = useState(initialEvent);
    const [wired, setWired] = useState(initialWired);
    const t = useDashTokens();
    const anyRemoved = EVENTS.some(
        ([name, , gone]) => gone && wiredTo(wired, name).length > 0
    );

    return (
        // The mockup's window: 1240 × 844, 28px from the top (the frame adds 20).
        <div
            style={{
                width: "min(1240px, calc(100% - 32px))",
                height: 844,
                margin: "8px auto",
            }}
        >
            <SettingsModal inline>
                <SettingsModal.Title
                    title="Code Factory settings"
                    onClose={() => {}}
                />
                <Sidebar width="w-60">
                    <Sidebar.Content className="p-3">
                        {TABS.map((item) => (
                            <Sidebar.Item
                                key={item}
                                active={item === tab}
                                attention={item === "Listeners" && anyRemoved}
                                onClick={() => setTab(item)}
                            >
                                {item}
                            </Sidebar.Item>
                        ))}
                    </Sidebar.Content>
                </Sidebar>
                <SettingsModal.Body padding="px-7 py-5" scrollable={false}>
                    <div className="flex flex-col gap-3.5 h-full">
                        <SubHeading as="h1" title={tab} padding={false} />
                        {tab === "Listeners" ? (
                            <Listeners
                                wired={wired}
                                setWired={setWired}
                                ev={ev}
                                setEv={setEv}
                            />
                        ) : (
                            <span className={`text-sm ${t.muted}`}>
                                Not part of this mockup.
                            </span>
                        )}
                    </div>
                </SettingsModal.Body>
                <SettingsModal.Footer>
                    <Button2 title="Discard" size="sm" onClick={() => {}} />
                    <Button title="Save" onClick={() => {}} />
                </SettingsModal.Footer>
            </SettingsModal>
        </div>
    );
}

/** The first event picked: three listeners, two ticked. */
export const Listeners_ = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <DashboardSettings />
    </MockWrapper>
);
Listeners_.storyName = "Listeners";
Listeners_.parameters = { portalMode: "dark" };

/** sprintSelected: its sender was removed, so the warning offers Unwire all. */
export const RemovedSender = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <DashboardSettings initialEvent={4} />
    </MockWrapper>
);
RemovedSender.parameters = { portalMode: "dark" };

export const ListenersLight = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <DashboardSettings />
    </MockWrapper>
);
ListenersLight.parameters = { portalMode: "light" };

export const RemovedSenderLight = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <DashboardSettings initialEvent={4} />
    </MockWrapper>
);
RemovedSenderLight.parameters = { portalMode: "light" };
