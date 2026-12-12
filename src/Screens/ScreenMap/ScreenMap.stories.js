import React from "react";
import { mock, MockWrapper } from "../../Mock";
import { ScreenMapApp } from "./App";
import "../../tailwind.css";

/**
 * The screen map (DASH-326): five places, one job each, drawn from
 * dash-react components only.
 *   1. Dashboard: Edit layout, ⚙ Dashboard settings, Workflow, Jobs.
 *   2. Layout editor: the grid's gutters, Cancel and Save in the title row.
 *   3. Dashboard settings: one window, including the team.
 *   4. Workflow: Run now, Pause, Stop, Test, and the only "What starts a job".
 *   5. Jobs: this dashboard's work.
 * The team lead's icon sits in a thin right sidebar on every screen.
 *
 * Every story is the same clickable app in a starting state. "Show what
 * changed" outlines each change in red with its number; turn it off to see
 * the screen as it would be in the app. John's open calls are drawn as
 * A/B stories ("Call 1 A", "Call 1 B", …). Call 2 is decided: Jobs is its
 * own screen.
 */
export default {
    title: "Screens/Screen map",
    globals: { theme: "indigo" },
    parameters: { layout: "fullscreen" },
    args: { marks: true },
    argTypes: {
        marks: { name: "Show what changed", control: "boolean" },
    },
};

const story = (initial, calls = {}, doc = "") => {
    const Story = ({ marks }) => (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <ScreenMapApp initial={initial} marks={marks} {...calls} />
        </MockWrapper>
    );
    Story.parameters = {
        portalMode: "dark",
        docs: { description: { story: doc } },
    };
    return Story;
};

const NEW = { dash: "Inbox summary" };

// ---- 1. Dashboard -----------------------------------------------------------

export const Dashboard = story(
    {},
    {},
    "1 Workflow and 2 Jobs on the team bar (run, pause, stop, test, setup and + Add bot leave the dashboard). L the lead's icon in a thin right sidebar. S Settings with a gear."
);

export const LeadOpen = story(
    { lead: true },
    {},
    "The lead's panel: Lead, Inbox, Running, History in every state. L2 the panel shows the lead's name. A job picked in Running or History opens on the Jobs screen."
);

export const NewDashboardLeadRunning = story(
    { dash: "Inbox summary", lead: true, tab: "running" },
    {},
    "A new dashboard's lead: the same four tabs. Running and History show an empty state; they never go away."
);

export const WidgetSettingsCall3A = story(
    { ...NEW, summaryWidget: true, widget: "Unread email summary" },
    { call3: "A" },
    "Call 3 A: the widget's own settings say which bot's result it shows."
);

export const WidgetSettingsCall3B = story(
    { ...NEW, summaryWidget: true, widget: "Unread email summary" },
    { call3: "B" },
    "Call 3 B: no Shows field; a bot's result reaches a widget only through Dashboard settings › Wiring."
);

export const NewDashboard = story(
    NEW,
    {},
    "A new dashboard comes with its lead. The team bar shows even with no bots, and Workflow is the way in."
);

// ---- 2. Layout editor --------------------------------------------------------

export const LayoutEditor = story(
    { screen: "edit" },
    {},
    "19 the title row turns into edit mode (Cancel, Save); no Editing bar, no + Row / + Column. 20 readable gutter controls. 21 no frame around the grid, one divider. 22 the side panel keeps Add and Theme; the Dashboard tab's name and switches move to Dashboard settings › General."
);

// ---- 3. Dashboard settings ----------------------------------------------------

export const DashboardSettingsGeneral = story(
    { overlay: "dashSettings", settingsPage: "general" },
    {},
    "13 General: name, folder, theme, and the layout switches. 14 Connections (was Providers). 15 Wiring (was Listeners). 16 Team (was Bots)."
);

export const DashboardSettingsTeamCall1A = story(
    { overlay: "dashSettings", settingsPage: "team" },
    { call1: "A" },
    "Call 1 A: the team's bots, shared values, team skills, how jobs run, budget, Export and Publish all live here. W1 Probe uses the same work folder: a warning, not a block."
);

export const DashboardSettingsTeamCall1B = story(
    { overlay: "dashSettings", settingsPage: "team" },
    { call1: "B" },
    "Call 1 B: how jobs run stays on the Workflow (see Workflow Call 1 B)."
);

export const TeamAddToTeam = story(
    { overlay: "dashSettings", settingsPage: "team", teamAdding: true },
    {},
    "30 + Add to team: a bot from your library or the registry, or a new one, joins the team so its lead can ask it. It isn't a step until you put it in the workflow."
);

export const DashboardSettingsConnections = story(
    { overlay: "dashSettings", settingsPage: "connections" },
    {},
    "Connections, the old Providers page: each service this dashboard uses, the account the whole dashboard uses, and every widget and bot that uses it, each able to pick another account. + Connect opens that service's own setup on the page."
);

export const ConnectionsLlmConnector = story(
    {
        dash: "Inbox summary",
        overlay: "dashSettings",
        settingsPage: "connections",
    },
    {},
    "Inbox summary's Connections: Mail summarizer gets Gmail through an LLM connector (Claude's). Only bots can pick LLM connectors, and only the connectors of the LLM they run on."
);

export const ConnectionsLlmOnApiKey = story(
    {
        dash: "Inbox summary",
        overlay: "dashSettings",
        settingsPage: "connections",
        llmApiKey: true,
    },
    {},
    "The main LLM (Settings › AI models) runs on an API key, which has no connectors. Mail summarizer was set to Gmail (Claude), so it says Won't run, and its picker says why."
);

export const DashboardSettingsWiring = story(
    { overlay: "dashSettings", settingsPage: "wiring" },
    {},
    "Wiring, the old Listeners page."
);

// ---- 4. Workflow --------------------------------------------------------------

export const Workflow = story(
    { screen: "workflow" },
    {},
    "4 Run now, Pause, Stop, Test and Jobs in the header. 8 one workflow per dashboard: no switcher. 10 + at the end of the workflow. What starts a job is the only place a job's start is set."
);

export const WorkflowCall1B = story(
    { screen: "workflow" },
    { call1: "B" },
    "Call 1 B: Queue jobs stays in What starts a job."
);

export const WorkflowBotStep = story(
    { screen: "workflow", sel: 4 },
    {},
    "A bot step: Edit bot opens its window over the workflow."
);

export const BotWindow = story(
    { screen: "workflow", sel: 4, bot: "Coder" },
    {},
    "The bot window, without When it runs (its trigger is the Workflow's What starts a job; its result is When it ends)."
);

export const TestCall5 = story(
    { screen: "workflow", test: true },
    {},
    "Call 5: Test holds the Team setup sheet's checks and the test job (the old Setup & test and Run a first job)."
);

// ---- The simple task: a new dashboard's first workflow ---------------------------

export const EmptyWorkflow = story(
    { ...NEW, screen: "workflow" },
    {},
    "9 A new dashboard's workflow: What starts a job, a + for the first step, When it ends. Run controls wait for a step."
);

export const NewBotStep = story(
    { ...NEW, screen: "workflow", pending: true, sel: 0 },
    {},
    "+ › A bot does work. 31 Pick from this team, your other bots or the registry; the bot joins the team and takes this step. Or make a new one; it lands right here."
);

export const NewBot = story(
    { ...NEW, screen: "workflow", pending: true, sel: 0, addBot: 0 },
    {},
    "The new bot's window. 12 the lead walks you through it (not the Planner)."
);

export const SimpleTaskDone = story(
    {
        ...NEW,
        screen: "workflow",
        summaryBot: true,
        summaryWidget: true,
        sel: "end",
    },
    {},
    "After Create bot: step 1 is the Mail summarizer, weekdays at 08:00, and When it ends shows the result in the Unread email summary widget."
);

// ---- 5. Jobs ------------------------------------------------------------------------

export const Jobs = story(
    { jobs: true, job: 12 },
    {},
    "2 Jobs is the dashboard's own screen (John's call 2, 2026-12-11): the list on the left, the picked job on the right, ← Code Factory to go back."
);

// ---- App Settings ---------------------------------------------------------------------

export const BotsAndTeamsCall4A = story(
    { overlay: "appSettings" },
    { call4: "A" },
    "17 Every bot once, A to Z, with the teams it's on; Team narrows the list to one team's bots. 24 the picked bot's summary, Edit bot (its one window) and the teams it's on with what each adds. W2 a warning when two of its teams share a work folder. Call 4 A: Pause all bots lives here."
);

export const BotsAndTeamsAppBot = story(
    { overlay: "appSettings", botsSel: "dash:Builder" },
    {},
    "26 The Dash team's bots are application bots, part of Dash itself: their own section, view only, Edit bot greyed out with the reason. Today's \"Edit Dash Lead\" goes."
);

export const LeadWindow = story(
    { bot: "Code Factory lead" },
    {},
    '28 Every dashboard has its lead (John, 2026-12-11: mandatory). Its window has no Duplicate, Remove from team, Turn off lead or Delete bot, and Settings has no "Create team leads automatically" switch.'
);

export const BotsAndTeamsCall4B = story(
    { overlay: "appSettings" },
    { call4: "B" },
    "Call 4 B: no Pause all bots; each workflow pauses on its own."
);

// ---- Settings › Providers & tools (John, 2026-12-11: "Yes, draw it") ----------------

export const SettingsProviders = story(
    { overlay: "appSettings", appPage: "providers" },
    {},
    "Settings › Providers & tools, as today (the Library board): every account in Dash, each with its status. Algolia needs its key, so it says Needs key with Finish setup, and the menu counts 1. A row opens its detail; + New provider picks a kind."
);

export const SettingsProviderGithub = story(
    { overlay: "appSettings", appPage: "providers", provSel: "trops" },
    {},
    "A GitHub account's detail: Sign-in (its token, masked, Show), Tools it may use (Change… picks them), Used by and How it connects. Used by (39) lists each dashboard it's the account of, and Open goes to that dashboard's Connections at GitHub. The switch (40) makes it the default GitHub account. The name renames in place; Save and Discard are in the window's footer."
);

export const SettingsProviderNeedsSetup = story(
    { overlay: "appSettings", appPage: "providers", provSel: "Algolia" },
    {},
    "Algolia needs its key: Finish setting it up says what waits on it, and Connect saves the key. The Needs key status and the menu's count go."
);

export const SettingsProviderLlmConnector = story(
    { overlay: "appSettings", appPage: "providers", provSel: "Gmail (Claude)" },
    {},
    "An LLM connector (38, was Claude connector): it signs in with the main LLM's account, its tools are grouped by what they do, and Remove from Dash leaves it in the Claude account."
);

export const SettingsNewProvider = story(
    { overlay: "appSettings", appPage: "providers", provFlow: "new" },
    {},
    "+ New provider: MCP (Dash's catalog or your own server), Credential, WebSocket, or LLM connector (38). Each opens its own setup; Add provider puts it in the list and opens it."
);

export const SettingsAiModels = story(
    { overlay: "appSettings", appPage: "ai" },
    {},
    "Settings › AI models, as today: Run AI with (your Claude subscription or an Anthropic API key, the main LLM's source), each job's default model and style, Bot models (Review all bots), spending limits and run limits, saved with the page's Save. Choosing the API key asks first; its dialog also lists the bots that use an LLM connector (42)."
);

export const SettingsAiModelsApiKey = story(
    { overlay: "appSettings", appPage: "ai", llmApiKey: true },
    {},
    "AI models with the main LLM on the Anthropic API key: costs show per run. Inbox summary's Connections then says Mail summarizer Won't run (an API key has no LLM connectors)."
);

export const SettingsSkills = story(
    { overlay: "appSettings", appPage: "skills" },
    {},
    "Settings › Skills, as today: the list (Yours, Built-in) beside the open skill (When to use it, Instructions, Used by with Give to a team…), saved with the window's Save. + New skill: Write one, Make with AI, From a bot…, Import folder…, Find shared text. ticket-sizing needs a fix; the banner offers a repeat fix as a skill."
);

export const SettingsSkillFromBot = story(
    { overlay: "appSettings", appPage: "skills", skillMode: "frombot" },
    {},
    "+ New skill › From a bot…: pick a bot, tick the paragraphs, Next, then name the skill. The paragraphs leave the bot's instructions and it gets the skill."
);

export const SettingsWidgets = story(
    { overlay: "appSettings", appPage: "widgets" },
    {},
    "Settings › Widgets: one list of every widget in Dash, by name, each with its package under its name (50), filtered by the Add panel's filters: search, Show, Packages, Providers, Events, Handlers (50). Fix / Update / Draft tags; a row opens its widget (47). Update all and Clean up drafts stay, disabled when there's nothing to do (48). Install is a worded menu (45). No Add to a dashboard, Just built banner or Built into Dash cards (51)."
);

export const SettingsWidgetPage = story(
    {
        overlay: "appSettings",
        appPage: "widgets",
        widgetsView: { mode: "widget", id: "@trops/jira", key: "OpenTickets" },
    },
    {},
    "One widget: its live Preview (Start preview runs its Jira server), Used on with Open, and the settings it takes. Its package is a link in the header (47); the package has Update (always there, 49), Checks (49), View code, Uninstall and what it needs."
);

export const SettingsWidgetRegistry = story(
    {
        overlay: "appSettings",
        appPage: "widgets",
        widgetsView: { mode: "registry" },
    },
    {},
    "Browse registry: search, Show all packages, and a package's page with Install Package. One back, named for where it goes (44)."
);

// ---- One bot on many teams (John, 2026-12-11) ------------------------------------

export const BotUsedIn = story(
    { screen: "workflow", sel: 4, bot: "Coder", botPage: "used" },
    {},
    "24 Used in: every team the bot is on and what that team adds (repos, folder, its place). W2 Code Factory and Probe share a work folder: a warning, not a block."
);

export const BotUnsavedChange = story(
    { screen: "workflow", sel: 4, bot: "Coder", botDirty: true },
    {},
    "25 Saving a bot that's on two teams says so: the change applies on both."
);

export const FolderClashOption = story(
    { lead: true, tab: "inbox", folderClash: true },
    {},
    "W3 (your call, needs engine work): when a job would start in a folder another team's job is using, the Inbox asks Wait for it or Start anyway."
);
