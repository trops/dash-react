import React, { useState } from "react";
import { DashboardScreen, WidgetSettings } from "./Dashboard";
import { LayoutEditorScreen } from "./LayoutEditor";
import { WorkflowScreen } from "./Workflow";
import { BotWindowScreen, NewBotScreen } from "./Bots";
import { DashboardSettingsScreen } from "./DashboardSettings";
import { JobsScreen } from "./Jobs";
import { AppSettingsScreen } from "./AppSettings";
import { CreateWindow } from "./Create";
import { H, LEADS, MarksContext, W } from "./Frame";

/**
 * The screen map as one clickable app (DASH-326): every button that moves
 * between places works, so the simple task can be walked end to end. Each
 * story is this app in a starting state, with John's open calls as props.
 * Call 2 is decided (John, 2026-12-11): Jobs is the dashboard's own screen.
 */

const START = {
    dash: "Code Factory",
    screen: "dash",
    jobs: false,
    job: null,
    lead: false,
    tab: "chat",
    overlay: null,
    settingsPage: null,
    widget: null,
    widgetTab: null,
    bot: null,
    addBot: null,
    // The Workflow's Setup panel (marks 81–83).
    setup: false,
    // Just downloaded from the registry: the team can't take work yet
    // (Jira, Slack and GitHub not connected, no Work folder).
    setupFails: false,
    // Mark 99: the long workflow.
    longFlow: false,
    // The Workflow's Dry run window (mark 86, DASH-349).
    dryRun: false,
    sel: "start",
    planDone: false,
    paused: false,
    summaryBot: false,
    summaryWidget: false,
    pending: false,
    botPage: null,
    botDirty: false,
    folderClash: false,
    botsSel: null,
    // C5: Settings › Bots & teams opened on the Dash team's Team page.
    dashTeam: false,
    teamAdding: false,
    sharedAdding: false,
    llmApiKey: false,
    appPage: null,
    provSel: null,
    provFlow: null,
    // With provFlow "newEntry": the catalog server whose setup is open.
    provEntry: null,
    provConnEdit: false,
    provExtra: null,
    connSvc: null,
    skillSel: null,
    skillMode: null,
    widgetsView: null,
    // DASH-350: Settings › Workflow checks' pick, and its empty state.
    checkSel: null,
    checksEmpty: false,
    // A workflow's new check step (its index), and the check made for it.
    newCheckAt: null,
    checkLanded: null,
    // The lead workspace's full view, opened straight from a "new" button
    // (marks 64–68): { making, from, step, way }.
    create: null,
    // Where the New bot form says the bot lands, when not a step.
    botHome: null,
};

export function ScreenMapApp({
    initial = {},
    marks = true,
    call1 = "A",
    call3 = "A",
    call4 = "A",
}) {
    const [s, setS] = useState({ ...START, ...initial });
    const set = (p) => setS((x) => ({ ...x, ...p }));
    const go = (p) =>
        setS((x) => {
            // Only Code Factory and a new dashboard are drawn in full.
            if (p.dash && !LEADS[p.dash]) return x;
            const next = { ...x, ...p };
            // Moving to another place closes what was open over the old one.
            if (p.screen && p.screen !== x.screen) {
                next.sel = p.sel !== undefined ? p.sel : "start";
                next.setup = false;
                next.jobs = p.jobs || false;
            }
            if (p.dash && p.dash !== x.dash) {
                next.lead = false;
                next.jobs = false;
                next.job = null;
            }
            // A job picked anywhere opens on the Jobs screen.
            if (p.job) next.jobs = true;
            return next;
        });
    const props = { s, set, go };
    let place;
    if (s.jobs) place = <JobsScreen {...props} />;
    else if (s.screen === "workflow")
        place = (
            <WorkflowScreen
                key={`${s.dash}-${s.summaryBot}-${s.pending}-${s.checkLanded}`}
                {...props}
                call1={call1}
                call3={call3}
            />
        );
    else if (s.screen === "edit") place = <LayoutEditorScreen {...props} />;
    else place = <DashboardScreen {...props} />;
    return (
        <MarksContext.Provider value={marks}>
            <div
                data-testid="screen-map"
                style={{
                    position: "relative",
                    display: "flex",
                    width: W,
                    maxWidth: "100%",
                    height: H,
                    margin: -20,
                    overflow: "hidden",
                }}
            >
                {place}
                {s.overlay === "dashSettings" ? (
                    <DashboardSettingsScreen s={s} go={go} call1={call1} />
                ) : null}
                {s.overlay === "appSettings" ? (
                    <AppSettingsScreen s={s} go={go} call4={call4} />
                ) : null}
                {s.widget ? (
                    <WidgetSettings s={s} go={go} call3={call3} />
                ) : null}
                {s.bot ? <BotWindowScreen name={s.bot} s={s} go={go} /> : null}
                {s.addBot !== null ? (
                    <NewBotScreen s={s} go={go} step={s.addBot} />
                ) : null}
                {s.create ? <CreateWindow s={s} go={go} /> : null}
            </div>
        </MarksContext.Provider>
    );
}
