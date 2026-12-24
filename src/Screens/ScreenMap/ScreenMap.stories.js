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
 *   4. Workflow: Run now, Pause, Stop, Setup, and the only "What starts a job".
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
    "Call 1 B: how jobs run stays on the Workflow (see Workflow Call 1 B and Workflow How It Runs). 52 the team's other shared values (Base branch, Tracker). 53 + Add a skill and a remove button per skill. 54 the budget's Each bot this period. 55 Open workflow. 56 a status dot on each bot; Triage needs something (a Slack account)."
);

export const TeamSharedValuesFromScratch = story(
    { ...NEW, overlay: "dashSettings", settingsPage: "team" },
    {},
    "A team built from scratch (Inbox summary): 79 no shared values yet, and what they're for. 77 + Add a shared value. Bots use one by name; publishing the team carries the fields, never the values, and whoever installs it fills them in during setup."
);

export const TeamSharedValuesAdd = story(
    {
        ...NEW,
        overlay: "dashSettings",
        settingsPage: "team",
        sharedAdding: true,
    },
    {},
    "77 + Add a shared value, inline in the card: Name, Kind (Text, Folder, List), What it's for (shown to whoever installs the team), Required, and how bots use it ({emailAccount}). Add puts it in the list."
);

export const TeamSharedValuesFactory = story(
    { overlay: "dashSettings", settingsPage: "team" },
    { call1: "B" },
    "Code Factory's shared values (its package declared them): each one shows its kind, 78 Edit and Remove. Edit opens the same form in place."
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
    "4 Run now, Pause, Stop, Setup and Jobs in the header. 81 Setup · Ready: every element each step's bot needs is set. 8 one workflow per dashboard: no switcher. 10 + at the end of the workflow. What starts a job is the only place a job's start is set."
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

// Proposed, awaiting approval (marks 81–85): Setup replaces Test. A team
// downloaded from the registry has no test data, so nothing is run; every
// element each step's bot needs is checked on its own instead.

export const SetupJustDownloaded = story(
    { screen: "workflow", setup: true, setupFails: true, paused: true },
    { call1: "B" },
    "Proposed (81–85). A: Code Factory just downloaded from the registry. 81 Setup · 4 to fix in the header. 82 Setup: each step's bot in workflow order (Triage, Planner, Coder, Reviewer; the lead isn't a step), one row per thing it needs, ✓ or ✗ with a plain reason; checked on its own, no test item, test job or Check again. 83 each ✗ row's button opens the app's own place, no forms in the panel: Connect → Settings › Providers & tools at that service's setup, Sign in → Settings › AI models, Set in Team → Dashboard settings › Team (Work folder and other required values). Fixing one fixes it for every bot. 84 the banner names the first problem, with Setup. 85 Resume: Fix setup first."
);

export const SetupConnectJira = story(
    {
        screen: "workflow",
        setup: true,
        setupFails: true,
        paused: true,
        overlay: "appSettings",
        appPage: "providers",
        provFlow: "newEntry",
        provEntry: "Atlassian (Jira + Confluence)",
    },
    { call1: "B" },
    "Proposed (83). Setup › Triage › Jira › Connect opens Settings › Providers & tools at Jira's setup (Dash's catalog server Atlassian (Jira + Confluence)), over the Workflow with Setup still open behind it. Saving it adds the provider; Setup checks again on its own."
);

export const DryRunWindow = story(
    { screen: "workflow", dryRun: true },
    {},
    "86 (DASH-349, the owner's design). Dry run next to Setup in the header, always there (off only with no steps; a failing setup doesn't turn it off). It opens one centered window, Dry run · Fix DASH bugs: every step in order, each with a box, all on at first; an unchecked step is muted and says skipped, and a bot whose setup fails (other than an empty value) says Needs setup and can't be included. The first included bot step asks What should it work on? (Ticket, since Triage has a ticket source; Link; Text). Each included bot shows the values it reads (an empty one is a field, for this run only) and its options (Approve plans: Ask me / Auto-approve); a later one gets the bot before's handoff. N of M steps · your answers are kept for next time, Cancel, Start dry run (off until the first step has its input). Start opens the job on the Jobs screen."
);

export const SetupReady = story(
    { screen: "workflow", setup: true, paused: true },
    { call1: "B" },
    "Proposed (81–85). B: everything set. 81 Setup · Ready. 82 every row ✓ and still listed (the same rows in every state). No banner; Resume is on."
);

export const WorkflowCantTakeWork = story(
    { screen: "workflow", setupFails: true, paused: true },
    { call1: "B" },
    "61 This team can't take work yet (approved). Proposed: 84 its reason names the first problem (Triage: connect Jira) and its button is Setup. 85 Resume is disabled: Fix setup first."
);

export const WorkflowHowItRuns = story(
    { screen: "workflow", sel: null },
    { call1: "B" },
    "Call 1 B with nothing picked in the line (click the picked block again): 57 How it runs. Stop and ask me before Starting the work and Merging, then Budget… (the workflow's budget). No standard format row: always on (John 2026-12-16)."
);

// Approved by John, 2026-12-23 (mark 99): a bot's checks are in its step.

const IN_STEP =
    "99 (John, 2026-12-23) John's Code Factory: 8 bots, 17 checks and a stop. The line is its bots; each says how many checks it has, and Your OK when a job waits there. Clicking a bot shows its checks and stops in its panel, under Number of tries, in the order they run: drag or up and down, what each costs, where a failed one goes. Clicking one opens its settings there, with a way back to the bot. Only bots are numbered.";

export const WorkflowBotWithChecks = story(
    { screen: "workflow", longFlow: true, sel: 2 },
    { call1: "B" },
    IN_STEP
);

export const WorkflowManyChecks = story(
    { screen: "workflow", longFlow: true },
    { call1: "B" },
    IN_STEP
);

export const WorkflowCheckPicked = story(
    { screen: "workflow", longFlow: true, sel: 13 },
    { call1: "B" },
    IN_STEP
);

export const WorkflowManyChecksDryRun = story(
    { screen: "workflow", longFlow: true, dryRun: true },
    { call1: "B" },
    "99 Dry run lists every step as before, so each check can be left out; only bots are numbered, as on the line, and checks and stops sit under their bot."
);

// ---- The simple task: a new dashboard's first workflow ---------------------------

export const EmptyWorkflow = story(
    { ...NEW, screen: "workflow" },
    { call1: "B" },
    "9 A new dashboard's workflow: What starts a job, a + for the first step, When it ends. Run controls wait for a step."
);

export const NewBotStep = story(
    { ...NEW, screen: "workflow", pending: true, sel: 0 },
    {},
    "+ › A bot does work. 31 Pick from this team, your other bots or the registry; the bot joins the team and takes this step. 66 Or + Make a new bot: the Create window opens on Making: a bot."
);

export const NewBot = story(
    {
        ...NEW,
        screen: "workflow",
        pending: true,
        sel: 0,
        create: { making: "bot", from: "step", step: 1, way: "blank" },
    },
    {},
    "66 The new step's + Make a new bot opens Create on Making: a bot; A blank bot is the New bot form, in the Create window. 70 Let <lead> walk me through it is gone from the footer (Ask AI is a way in Create). 63 today's Test / Test again and Show results on the dashboard stay."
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

// ---- Making things: the Create window (marks 64–70) -----------------------------

export const Create = story(
    { create: { making: null, from: "rail" } },
    {},
    "64 The left rail's + opens Create, its own window: a title and ✕, no lead tabs, lead picker or Recents. Step 1: the heading, Describe it in your own words and the Reply / Ask box as today, with equal cards (Dashboard, Bot, Widget, Theme, Skill, and 93 Check: icon, name, one line). Today's examples, the caption under them, Or start from and A change are gone from it. Picking one opens its ways (step 2)."
);

export const CreateDashboard = story(
    { create: { making: "dashboard", from: "newdash" } },
    {},
    "65 + New dashboard opens the same window on Making: a dashboard and its ways: Ask AI, or a dashboard from the registry, a copy, blank, or a file. As today once open."
);

export const CreateBot = story(
    {
        screen: "workflow",
        sel: 2,
        create: { making: "bot", from: "step", step: 2, no: 2 },
    },
    {},
    "66 A Workflow step's + Make a new bot opens the window on Making: a bot — for the Code Factory dashboard, and the bot's ways: Ask AI, a bot from the registry, a copy, a blank bot (the New bot form), a bot file. As today once open; Ask AI is this window's conversation, its results in Outputs."
);

export const CreateWidget = story(
    { create: { making: "widget", from: "rail" } },
    {},
    "Step 2 for a widget: Making: a widget and today's ways layout. 69 its ways are new: a widget from the registry, a blank widget (today's Build it by hand) and a widget file, each opening in this window; a copy isn't in Dash today, so it's dimmed."
);

export const CreateTheme = story(
    { create: { making: "theme", from: "rail" } },
    {},
    "Step 2 for a theme. 69 its ways are new: the registry, a copy (today's Duplicate) and a blank theme (today's New theme: a preset, one color, a website); a theme file isn't in Dash today."
);

export const CreateSkill = story(
    { create: { making: "skill", from: "rail" } },
    {},
    "Step 2 for a skill. 69 its ways are new: a blank skill (today's Write one) and a skill folder (Import folder…); a registry and a copy aren't in Dash today."
);

export const CreateBlankBot = story(
    {
        screen: "workflow",
        sel: 2,
        create: { making: "bot", from: "step", step: 2, no: 2, way: "blank" },
    },
    {},
    "A blank bot, inside Create: the whole New bot form (Name and SOUL.md with Start from, Skills, Tools and permissions, Commands, Model; Show results on the dashboard, Test, Close, Create bot), with Create's title (Making a bot, where it goes beside it) and ← Back. 70 no Let <lead> walk me through it. Create bot ends on the made screen; Done closes Create."
);

export const CreateBlankWidget = story(
    { create: { making: "widget", from: "rail", way: "blank" } },
    {},
    "A blank widget, inside Create: today's Widget Builder, Build by hand, whole (Preview, Code, Configure, Logs, Style checks; Widget name; What kind of widget: Search, View, Act, Custom, Provider → Starter layouts → Composition; Or start blank; Rather describe it? → Ask AI). A starter adds Save as draft, Open in editor, Category and Install widget, which ends on the made screen. Create's title (Making a widget), ← Back and ✕."
);

export const CreateBlankTheme = story(
    { create: { making: "theme", from: "rail", way: "blank" } },
    {},
    "A blank theme, inside Create: today's New theme window, whole, with one approved change: 1 Name it (empty, at the top; today it's step 4 and a preset fills it), Use it for the app now; 2 Start from: A preset, One color, Surprise me, A website (no The registry or Or describe it to the Dash Lead: Create's registry and Ask AI ways cover them, approved); 3 that start's colors; 4 Strength; the Dark/Light preview; Cancel, Create theme). Create theme ends on the made screen. Create's title (Making a theme), ← Back and ✕."
);

export const CreateBlankSkill = story(
    { create: { making: "skill", from: "rail", way: "blank" } },
    {},
    "A blank skill, inside Create: today's Settings › Skills Write one form, whole (New skill name with Saved as …, When to use it, Instructions). Create ends on the made screen; ← Back is today's Discard."
);

export const CreateBotAskAi = story(
    {
        screen: "workflow",
        sel: 2,
        create: { making: "bot", from: "step", step: 2, no: 2, way: "ai" },
    },
    {},
    "Ask AI, as today: What should the bot do?, where it goes, starters and the box, in this window; Outputs on the right fills as the team plans and builds it. Nothing here is new."
);

export const CreateBotAskAiStarted = story(
    {
        screen: "workflow",
        sel: 2,
        create: {
            making: "bot",
            from: "step",
            step: 2,
            no: 2,
            way: "ai",
            asked: [
                "Watch CI on dash-core and open a fix job when a build goes red.",
                "Every push to master. Post to the Code Factory team.",
            ],
        },
    },
    {},
    "Ask AI once the conversation has started: ← Back stays; leaving asks \"Leave this? What you've said so far is kept.\" Goes on: Code Factory · Change is a small line, never a gate. The Reply / Ask box sits in the content's column."
);

export const CreateBotFromSettings = story(
    {
        overlay: "appSettings",
        create: { making: "bot", from: "settings" },
    },
    {},
    "67 Settings › Bots & teams' New bot opens the window on Making: a bot — from the Bots page, with the Dash Lead (a bot from here is on no dashboard until you say). 68 Add bots' + Make a new bot (the Team page, a step's Find a bot) does the same."
);

export const CreateCellAskAi = story(
    {
        screen: "edit",
        create: {
            making: "widget",
            from: "cell",
            way: "ai",
            cell: { row: 2, col: 2 },
        },
    },
    {},
    "76 The layout editor's empty cell › Build with AI opens Create over the editor, straight at Making a widget › Ask AI: For: Code Factory — the empty cell in row 2, column 2, What should go in this cell?, the lead's starters and the box; Outputs on the right. The dashboard's lead makes it, with no lead picker, tabs or Pause all; the built widget goes in that cell. Its only way is this conversation, so no ← Back."
);

// ---- 5. Jobs ------------------------------------------------------------------------

export const Jobs = story(
    { jobs: true, job: 12 },
    {},
    "2 Jobs is the dashboard's own screen (John's call 2, 2026-12-11): the list on the left, the picked job on the right, ← Code Factory to go back. 87 each step opens to its bot's log (told, activity, what it said, checks, handoff, files, earlier runs); Planner is open."
);

export const JobsCheckFailed = story(
    { jobs: true, job: 10 },
    {},
    "87 A failed job: Coder's step opens to its log, with Lint passes failed on try 3 of 3 (why, its output, the earlier tries and their send-backs), its handoff and the file it changed."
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

export const BotsAndTeamsDashTeam = story(
    { overlay: "appSettings", botsSel: "dash:Builder", dashTeam: true },
    {},
    "C5 (John, 2026-12-19): the Dash team's Team page, laid out like a dashboard's Team page: its bots (view only), Pause team and each role's Pause, and Routed via MCP. Its approvals are in the Inbox, like any team's."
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

export const SettingsProviderGithubEditConnection = story(
    {
        overlay: "appSettings",
        appPage: "providers",
        provSel: "trops",
        provConnEdit: true,
    },
    {},
    "How it connects at Edit… (41) on a stdio server: Transport, Runs and each env var with the sign-in field it takes (GITHUB_PERSONAL_ACCESS_TOKEN → token), + Add env var. Everything the old Edit connection form edited, in place; the page's Save applies it."
);

export const SettingsProviderRemoteEditConnection = story(
    {
        overlay: "appSettings",
        appPage: "providers",
        provSel: "Linear",
        provExtra: "linear",
        provConnEdit: true,
    },
    {},
    "How it connects at Edit… (41) on a remote server that signs in with OAuth 2.0: Transport, Endpoint, Sign-in (None, API key (headers), OAuth 2.0 (browser sign-in)) with its scopes, client ID and client secret. API key (headers) shows each header's name and value template (Authorization → Bearer {{apiKey}}), as a WebSocket's headers do."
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

// ---- Workflow checks as a library (DASH-350, marks 90–98) --------------------------

export const SettingsWorkflowChecks = story(
    { overlay: "appSettings", appPage: "checks" },
    {},
    "90 Settings › What you build › Workflow checks, after Themes. 91 A grouped list (Your checks · From packages · Built in, each with its count; a row says its kind or package and where it's used) beside one check's flat detail: What it checks, How it runs (its kind, what a run costs, what it runs), Inputs, Used in (Open). Edit ▾ (Change with AI… opens Create; Edit it yourself edits in place, saved by the window's Save) and Delete. 92 + New check opens Create at Making a check, on its ways (98)."
);

export const SettingsWorkflowChecksEmpty = story(
    { overlay: "appSettings", appPage: "checks", checksEmpty: true },
    {},
    "91 The page with no checks of yours: Your checks says None yet, the detail says what a check is and offers 92 + New check. Packages' and built-in checks are listed and ready; every group stays."
);

export const SettingsWorkflowCheckPackage = story(
    {
        overlay: "appSettings",
        appPage: "checks",
        checkSel: "Changelog has an entry",
    },
    {},
    "A check from a downloaded package (@registry/changelog-has-an-entry): read only, so Edit and Delete are there but disabled, saying why. 97 It came with the Release notes workflow. Its package: version, where from, Up to date (disabled), Uninstall package… and the checks in it."
);

export const SettingsWorkflowChecksFromRegistry = story(
    {
        overlay: "appSettings",
        appPage: "checks",
        checkSel: "Release notes mention every PR",
    },
    {},
    "97 The registry downloader: the Release notes workflow brought its checks. One it wrote itself is under Your checks (theirs to change now); its package's are under From packages. Each says came with Release notes, and the detail says in plain words where it came from and what changing it does."
);

export const CreateCheck = story(
    { create: { making: "check", from: "settings" } },
    {},
    "93 Create › Check, or 92 Settings › Workflow checks › + New check. 98 Making a check has ways, like every kind (John, 2026-12-16: never only AI): Describe it (Easiest: AI writes it once), Run a command, A bot's verdict, Write it yourself (Rules, Script, Tool call), a check from the registry, Copy one you have. Each ends in Save check, into Your checks."
);

export const CreateCheckDescribe = story(
    { create: { making: "check", from: "settings", way: "describe" } },
    {},
    "94 Describe it: in your words, with examples; AI writes it once as Rules, a Script, a Tool call or a Command (no AI when it runs), or a bot's verdict if you ask for a bot to judge. ← Back goes to the ways."
);

export const CreateCheckCommand = story(
    { create: { making: "check", from: "settings", way: "command" } },
    {},
    "98 Run a command: Name, Command, Runs in, Time limit, Passes when (exit code 0 / output contains / output matches) and how the command reads its input, as the checks editor has them. Save check; or Describe it instead."
);

export const CreateCheckWrite = story(
    { create: { making: "check", from: "settings", way: "write" } },
    {},
    "98 Write it yourself: Name, What it checks, then its kind (Rules, Script, Tool call) in the checks editor's look: rules to tick and + Add a rule; a script; a provider's read-only tool, what it's asked with and Passes when. Save check."
);

export const CreateCheckBot = story(
    { create: { making: "check", from: "settings", way: "bot" } },
    {},
    "98 A bot's verdict: Name, Which bot judges (never the bot whose work it checks; a step can pick another), What it judges, and its cost (AI on every job). Save check."
);

export const CreateCheckReview = story(
    {
        create: {
            making: "check",
            from: "settings",
            way: "review",
            asked: [
                "Make sure the plan lists the files it will change, with a test for each",
            ],
        },
    },
    {},
    "94 Here's what it will run: the name (editable), its kind and cost, what it checks, the script itself, its inputs and how it fails. Reply to have it rewritten; Save check puts it in Settings › Workflow checks."
);

export const CreateCheckSaved = story(
    {
        create: {
            making: "check",
            from: "settings",
            way: "done",
            made: "Plan lists files and their tests",
        },
    },
    {},
    "94 Saved: it's in Settings › Workflow checks, ready for any workflow's check step. Done closes Create."
);

export const WorkflowNewCheck = story(
    { screen: "workflow", sel: 3, newCheckAt: 4 },
    { call1: "B" },
    "Change to the approved DASH-337 board. 95 + › Check the work opens Add a check in that bot's panel: Pick a check lists the library grouped by source (Your checks · From packages · Built in) with a search, what each check uses, and Free or AI. A click opens that check's page; nothing is on the bot until Add check there (John, 2026-12-24). 96 + New check in the panel's header, across from the step's title (as Settings' + New check), opens Create on the check's ways. Run a command and A bot's verdict are as drawn."
);

export const WorkflowNewCheckMake = story(
    {
        screen: "workflow",
        sel: 3,
        newCheckAt: 4,
        create: { making: "check", from: "step", step: 3, owner: "Planner" },
    },
    {},
    "96 The step's + New check opens Create over the workflow on the check's ways (98), For: Code Factory — Fix DASH bugs, Planner's checks: Describe it, Run a command, A bot's verdict, Write it yourself, the registry or a copy. Whichever way, Save check puts it in that bot's checks."
);

export const WorkflowNewCheckLanded = story(
    {
        screen: "workflow",
        sel: 3,
        newCheckAt: 4,
        checkLanded: "Plan lists files and their tests",
    },
    { call1: "B" },
    "96 After Save check and Done (any way): the new check's page opens, with its name, its settings and If it fails; Add check puts it in Planner's checks. It's in Settings › Workflow checks too."
);

// ---- One bot on many teams (John, 2026-12-11) ------------------------------------

export const BotUsedIn = story(
    { screen: "workflow", sel: 4, bot: "Coder", botPage: "used" },
    {},
    "24 Used in: every team the bot is on and what that team adds (repos, folder, its place). W2 Code Factory and Probe share a work folder: a warning, not a block."
);

export const BotResults = story(
    { screen: "workflow", sel: 4, bot: "Coder", botPage: "results" },
    {},
    "RR Results it reports, its own page (John, 2026-12-17): the lists it reports and Add a result. No When it runs for any bot."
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
