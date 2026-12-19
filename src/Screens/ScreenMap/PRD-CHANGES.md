# PRD changes for the screen map (draft for John, 2026-12-11)

Goes with the round-3 boards. Source of truth: `SCREEN-MAP.md` (approved 2026-12-11). Line numbers are dash-core-live at `8bf40910` (origin/master). Nothing is applied yet. Each change lands in the PR that builds it, and BOTS_AND_JOBS.md changes in the same PR (dash-core CLAUDE.md: "PRD Management", and :225–227).

## Files read

Read PRD: app-navigation.md
Read PRD: lead-workspace.md
Read PRD: flows.md
Read PRD: layout-builder-hybrid.md
Read PRD: bot-teams.md
Read PRD: team-dashboards.md
Read PRD: live-job-view.md
Read PRD: bot-test-run.md
Read PRD: widget-settings-validation-and-panel.md
Read PRD: multi-page-dashboard-layouts.md
Read PRD: goals-ledger.md
Read PRD: bot-checks.md
Read: docs/BOTS_AND_JOBS.md (user guide)
Not read fully (only the lines cited): bot-factory.md (US-014, US-018, UI surfaces), bot-skills.md (SKL-002), dash-electron create-entry.md (CRE-006).

- **No change needed:** flows.md (removed 2026-11-18), multi-page-dashboard-layouts.md (Scrollable already sits in the page-tab row, :88), bot-test-run.md (unless call 4 is B), bot-checks.md (apart from Conflict C3).
- **Gap before this map:** no PRD describes the Workflow screen (DASH-307), the Team setup sheet (DASH-311), Bots & teams (DASH-317) or the restored editor (DASH-319). The PRDs stop at DASH-302. Only BOTS_AND_JOBS.md:9 describes the Workflow. Blocks marked **NEW** fill that.

---

## 1. bot-teams.md: the team and its Workflow

### 1.1 NEW story TEAM-018 (add before "Out of Scope", :1321)

Now: no PRD text.
Proposed:

**TEAM-018: The Workflow, what the team does and running it** (screen map, approved 2026-12-11; replaces TEAM-011's Bots view and TEAM-014's diagram as the team's screen)

> As a team owner, I want one screen per dashboard that shows its team's work in order and runs it, so that I set it up and run it in one place.

- [ ] AC1: Every dashboard has one workflow: its team's. The dashboard's **Workflow** button opens it; **← <dashboard>** goes back. There's no workflow switcher and no "+ New workflow".
- [ ] AC2: The header has the workflow's name and state (On / Paused, a label), then **Run now · Pause / Resume · Stop · Test** and a **Jobs** link with the dashboard's Jobs count. No other screen has these. (Setup: call 5.)
    - **Run now** starts a job now. It's off, saying why, when "By hand, or by asking the lead" is off.
    - **Pause / Resume** pauses or resumes every bot of the team, its lead included (TEAM-008 AC1).
    - **Stop** asks first, then stops the team's running jobs and bots.
    - **Test** runs the team's self-test on its test item and opens its job. The line has no "Try it for real" or "Run a first job".
- [ ] AC3: The line, top to bottom: **What starts a job**, the steps, **When it ends**. A **+** sits between steps and after the last step.
- [ ] AC4: **What starts a job** is the only place a job's start is set: by hand or by asking the lead (a switch; off, only the others start it), a schedule (days and time), a widget event, or another workflow finishing.
- [ ] AC5: **+** offers **A bot does work** (pick one of the team's bots, or **Make a new bot**: the Add bot window, joined to this team), **Check the work** (the checks window for the bot above, adding at that spot) and **Stop for my OK** (a "You approve" check at that spot). The bot lands at that spot. This is the only way to add a bot to a team.
- [ ] AC6: A bot step opens its bot window (NAV-016 AC8). Its ⋯ has Move up / Move down and Remove step, with Undo. A check or stop row opens the checks window on that step.
- [ ] AC7: **When it ends** says how you hear how it went, and where the result goes, such as a widget on this dashboard ("its result goes to the widget").
- [ ] AC8: A new dashboard's Workflow is empty but ready: What starts a job, a **+** to add the first bot, and When it ends. The first bot is saved as step 1 on its own.
- [ ] AC9: The line shows the chain only. Team bots not on it are offered under + › A bot does work and listed in Dashboard settings › Team.

### 1.2 TEAM-001 AC2, AC3, AC6 (:160, :161, :164)

Now: "Dashboard Config gains a **Bots** tab listing the team" · "**+ Add bot** in the Bots tab opens the existing bot form with `workspaceId` preset"
Proposed (append; the old text stays as history):

- AC2: _(2026-12-11: the team is listed in Dashboard settings › **Team**, NAV-016 AC18.)_
- AC3: _(2026-12-11: no Add bot here. A bot joins a team only at the Workflow's + › A bot does work, TEAM-018 AC5.)_
- AC6: _(2026-12-11: Settings › **Bots & teams** is a directory, NAV-016 AC19.)_

### 1.3 TEAM-008 Team controls (:447–448)

Now: "**Pause team / Resume team** pauses or resumes every member and the lead"
Proposed:

- [ ] AC1: The Workflow's **Pause / Resume** pauses or resumes every bot of the team and its lead, at the permission gate. It's the team's only pause: the dashboard and the lead's panel have none.
- AC2, append: _(Set in Dashboard settings › Team › Budget since DASH-322; it was "Team budget…" in the Bots view.)_

### 1.4 TEAM-011 (:462–469) and TEAM-014 (:632–639): status

Now: "The dashboard header has a **Dashboard | Bots** segmented control next to the title."
Proposed status for both: **Superseded (2026-12-11) by TEAM-018.** The Workflow is the team's screen. The Bots view, its team list, its diagram and the Dashboard | Bots switch are gone. Subscriptions and their actions (TEAM-014 AC12–AC16) stay in the engine; where a link's action is set is Conflict C3.

### 1.5 Adding bots and the team's home (:424, :899, :1019)

Now: "a dashboard's **+ Add bot** opens Create, making a bot for that dashboard." · "**Dashboard Config › Bots** is the team's home"
Proposed:

- :424 → "A bot joins a team only at the Workflow's **+ › A bot does work**: pick a team bot, or **Make a new bot** (the Add bot window, joined to the team; the bot lands at that spot). There's no + Add bot on the dashboard, in Dashboard settings or in Settings."
- :899 → "A team has two homes, one job each: the **Workflow** (what it does, and running it) and **Dashboard settings › Team** (its bots and its settings). You talk to it only through its lead, from the right sidebar."
- Decisions table (:1036), add: `| 2026-12-11 | Bots are added to a team only at the Workflow's + | One home for each action (screen map) | John |`

### 1.6 DASH-118 (:1227), DASH-120 (:1243), DASH-121 (:1258): team setup

Now: "The Bots view's team header has **Team setup** next to Add bot" · "Step 4 of the Set up checklist: **Run self-test** is disabled, with why,"
Proposed: replaced by call 5's text (A or B). Either way: nothing on the dashboard opens setup, and the self-test starts from the Workflow's **Test**.

---

## 2. app-navigation.md

### 2.1 The dashboard's actions and team bar: NAV-016 AC10 (:200)

Now: "then **Run now** (the chain's first bot in work order, `useBotRun`), Pause / Resume (every bot of the team), **Stop**" · "a team that is only its lead gets a small strip (its face, attention, + Add bot, ⋯)"
Proposed: new AC16. AC10's run controls, Setup, + Add bot and ⋯ move to Appendix: history; its widget-frame parts stay.

- [ ] AC16 (screen map, 2026-12-11): **A dashboard has four actions: Edit layout, Workflow, Jobs and ⚙ Dashboard settings.**
    - **Workflow** opens this dashboard's Workflow (bot-teams TEAM-018).
    - **Jobs** shows how many of its jobs are running and need you (one count, from `needsYou()`), and opens its jobs (call 2).
    - **⚙** opens Dashboard settings (AC17). **Edit layout** opens the layout editor (layout-builder-hybrid US-011).
    - The **team bar** shows on every dashboard, including one whose team is only its lead: the bots' faces, "<dashboard> team · N bots" (the lead counted), the next run, and On / Paused. The team's name and faces aren't buttons.
    - Not on the dashboard: Run now, Pause, Stop, Test, Setup, + Add bot, the team ⋯. (Pop out: Conflict C1.)

### 2.2 Dashboard settings: NAV-016 AC9 (:199)

Now: "Providers, Listeners, Notifications, Widgets, Permissions, Bots, Dependencies, with a dot on a page that needs a look"
Proposed: new AC17 and AC18. The rest of AC9 (staging, one Save, event-centric Wiring) stays.

- [ ] AC17 (screen map, 2026-12-11): **Dashboard settings is one window for everything about this dashboard and its team.** Its pages, in order: **General** (name, folder, theme), **Widgets**, **Connections** (was Providers), **Wiring** (was Listeners), **Notifications**, **Permissions**, **Dependencies**, **Team** (was Bots). Search, page dots and the footer "N unsaved changes · Discard · Save" stay. Name and folder are edited only here: the layout editor has no Dashboard tab.
- [ ] AC18: **Team** lists the team's bots, the lead first; a row opens that bot's window. Then **Shared values** (the values its bots share, such as the work folder and repos; was Work), **Team skills**, **How jobs run** (One job at a time; the standard handoff has no row: always on, John 2026-12-16), **Budget**, **Export team** and **Publish team**, then **Team tasks** (Takes tasks via MCP, Ask for a passphrase first, Wait for approvals up to; John, 2026-12-17, DASH-338: moved from the lead's When it runs). It has no Add bot, no run controls and no "Bots view" link. (Also see calls 1 and 5.)

### 2.3 Settings › Bots becomes Bots & teams, a directory: NAV-016 AC11 (:201)

Now: "starts with "Bots" and **+ New bot** on one row" · "A team row shows its **Team settings** on the right as flat sections"
Proposed: new AC19.

- [ ] AC19 (screen map, 2026-12-11): **Bots & teams is a directory.** It lists every team (its name, N bots, how many need you) with its bots under it, the lead first, then bots on no dashboard. A team row opens that dashboard's Dashboard settings › Team; a bot row opens its bot window. It has no "+ New team" (a team comes with each new dashboard and its lead), no "+ New bot" and no team settings of its own. Spending and Activity log stay at its foot. (The Dash team and "Create team leads automatically": Conflict C5.)

### 2.4 The bot window's When it runs: NAV-016 AC8 (:198)

Now: "When it runs (team, schedule, events, results, where its work goes, and a lead's team tasks — all staged and saved by the footer)"
Proposed (append): _(2026-12-11: a bot's start isn't set here. When it runs says it in words, such as "Starts: weekdays 8:00" or "After Triage", with **Change in the Workflow ›**. Its results and a lead's team tasks stay. The schedule and Run on events pickers leave the bot window. Where link actions go: Conflict C3.)_

_(John, 2026-12-17, DASH-338: no bot window has When it runs. A bot runs as a workflow step, as a check's verdict, or when you or the lead ask (C3). **Results it reports** is its own page under The bot (RR): the lists it reports and Add a result. A team's MCP task settings are **Team tasks** on Dashboard settings › Team (TT).)_

### 2.5 App Settings: NEW AC20 (DASH-317 has no PRD text)

- [ ] AC20 (screen map, 2026-12-11): **App Settings holds only what isn't about one dashboard:** Providers & tools, AI models, Skills, Bots & teams (the directory, AC19), Widgets, Themes, Permissions & approvals, Notifications, and Account & app (with MCP). Nothing here changes one dashboard or its team: a row about one opens that dashboard's own place. (Labels as on the Library board. More: Conflict C6. Pause all bots: call 4.)

### 2.6 Renames

- :12 "with what needs you on each (the Planner's Inbox by dashboard)" → "…(the lead's Inbox by dashboard)".
- :121 "Actions: Open (as a tab), Bots view, Dashboard Config;" → "Actions: Open, Workflow, Dashboard settings;".
- :200 "The Planner rail (DASH-291) and the app nav (DASH-292) are separate." → "The team lead's panel (DASH-291) and the app nav (DASH-292) are separate."

---

## 3. lead-workspace.md: the lead in the right sidebar

### 3.1 Status (:3) and Release 7 (:498–511)

Now: "**Status:** In Progress (release 7: the Planner rail, DASH-291)" · "The Lead window and the right-hand notifications dock become **one rail beside the dashboard**" · "**Launcher** when closed: the lead's avatar and name, the newest thing that needs you, and the count; bottom right, above the tab bar." · "**Header:** Pause all / Resume all (every bot), Full view, close."
Proposed:

- :3 → "**Status:** In Progress (release 7: the team lead's panel, DASH-291; 7b: the lead in the right sidebar, 2026-12-11)".
- :498 → "## Release 7 — The team lead's panel (DASH-291, epic DASH-286)". "Planner rail" stays only as the code's name (`PlannerRail`).
- Add after :511, as its own section, **"## Release 7b — The lead in the right sidebar (screen map, approved 2026-12-11)"**:
- [ ] AC1: A thin **right sidebar** shows on every screen. It holds the team lead's icon: the shown dashboard's lead, or the Dash Lead where no dashboard shows. Its tooltip is the lead's name. A badge with a count shows while something needs you (`needsYou()`).
- [ ] AC2: The icon opens and closes the **lead's panel** beside the screen. The floating launcher at the bottom right is gone (it covered widgets). Replaces :508.
- [ ] AC3: The panel's title is the lead's avatar and name ("Code Factory Lead"). The user never sees "Planner rail" or "Planner and activity". "Planner" shows only where the Planner is the bot asking ("Planner · Dash team", the 2026-10-28 Decisions, 8, :34).
- [ ] AC4: The panel's header has Full view and close. **Pause all / Resume all** leaves it (call 4). Replaces :510.
- [ ] AC5: The tabs are Lead, Inbox, Running and History in every state and in both options of call 2. An empty tab shows an empty state ("Nothing running", "No jobs yet"); it never goes away (John, 2026-12-11).

### 3.2 Release 7 decisions 1 and 3 (:514, :516)

Now: "Add bot's "Let Planner walk me through it""
Proposed: "Add bot's "Let <this dashboard's lead> walk me through it"". The Add bot window (opened from the Workflow's + › Make a new bot) names the dashboard's lead and opens its conversation. Decision 3 (the panel hides in the layout editor): Conflict C9.

### 3.3 "Make it in Create" doors (:400)

Now: "a dashboard's **+ Add bot**"
Proposed: "the Workflow's **+ › A bot does work › Make a new bot** (that dashboard set; the new bot lands at that step)".

---

## 4. The layout editor

### 4.1 NEW story US-011 in layout-builder-hybrid.md (after US-010, :356)

Now (app-navigation.md:200): "**Edit layout** (today's edit mode; + Row / + Column / Cancel / Save unchanged)"
Proposed:

**US-011: Edit layout in the dashboard's own title row** (screen map, 2026-12-11; replaces DASH-319's Editing bar)

- [ ] AC1: Edit layout turns the dashboard's title row into edit mode: the name, then **Cancel** and **Save** where Edit layout was. There's no separate Editing bar or card.
- [ ] AC2: Rows and columns are added, removed, sized, merged and split only in the grid's gutters. There are no + Row / + Column buttons.
- [ ] AC3: An empty cell has **Add widget** and **Build with AI**. A widget's ⋮ has its settings, Change, Move and Remove.
- [ ] AC4: The side panel has the widget library and the theme, and the selected widget's panel. It has no Dashboard tab: name and folder are in Dashboard settings › General (NAV-016 AC17). (Theme, Scrollable and Pinned sidebar: Gaps G1, G2.)
- [ ] AC5: Cancel and Save work as US-010 says.

### 4.2 US-010 (:279, :289)

Now: "I want all my unsaved edits (layout, name, folder, theme) to be discarded when I click Cancel"
Proposed: "…(layout, widgets, theme)…". AC2–AC4: name and folder aren't edited in the editor any more; Dashboard settings › General saves them with its own Save. Cancel still puts back everything the editor changed. (Conflict C7.)

### 4.3 Cross-repo: dash-electron create-entry.md CRE-006 AC5 (:191)

Now: "The edit panel's tabs: **Add**, **Widget** or **Bot** for the selection, **Dashboard**, **Theme**."
Proposed: "The edit panel's tabs: **Add**, the selection's panel, and **Theme**. Name and folder are in Dashboard settings › General (dash-core US-011)."

### 4.4 widget-settings-validation-and-panel.md (:82)

Now: "The top bar's Save asks the panel first (`checkRef`) and is held back the same way."
Proposed: "The title row's Save asks the panel first…" (US-011: there's no Editing bar). Its "Listens for" (:87) follows call 3.

---

## 5. Jobs: live-job-view.md and goals-ledger.md

### 5.1 LJV-003 (:53–73)

Now: "A **Jobs** button (DASH-175; it was in the dashboard header before) on the app's right rail, under the Bots"
Proposed: "A **Jobs** button on the dashboard (NAV-016 AC16), with the count of its jobs running and needing you, opens this dashboard's jobs (call 2). The right sidebar holds only the lead's icon." The rest of LJV-003 (one source for "needs you") stays.

### 5.2 goals-ledger.md AC8 (:100)

Now: "A Jobs page in the left nav, across every dashboard" · "A dashboard's Jobs tab shows its jobs and the checked runs that aren't part of one."
Proposed (append): _(2026-12-11: every dashboard's jobs are in Settings › Jobs (NAV-016 AC15). A dashboard's jobs open from its Jobs button (call 2).)_

---

## 6. team-dashboards.md

### 6.1 TD-001 AC5 (:66), TD-004 AC1 (:99)

Now: "Results appear in Dashboard Config › Listeners and in the "Runs when…" trigger picker" · "tell the user to wire the bot with "Runs when…""
Proposed: "Results appear in Dashboard settings › Wiring and in the Workflow's What starts a job (a widget event)…" · "…tell the user to start the workflow with it: Workflow › What starts a job › A widget event."

### 6.2 TD-009 (:140–155)

Now: "Bots › Diagram shows the dashboard's widgets"
Proposed status: **Superseded (2026-12-11).** The diagram is gone (TEAM-018). A bot's result reaches a widget from the Workflow's **When it ends** and call 3's door. AC4–AC7 stay (the team reads the answer's shape, `readBotAnswer`, the preview, replay). (Conflict C8.)

---

## 7. docs/BOTS_AND_JOBS.md (user guide; same PR as the code)

### 7.1 Teams and bots (:9)

Now: "Its **workflow** is the team's name on the dashboard's team strip (DASH-307)" · "The team's other actions sit in the header: Setup & test, + Add bot and ⋯ (budget, export, publish)."
Proposed paragraph:
"A **team** is a dashboard's bots, with one **lead** you talk to (the icon in the right sidebar). Each dashboard has one **workflow**: its **Workflow** button opens it. The header runs it: **Run now**, **Pause / Resume**, **Stop**, **Test** (the self-test) and **Jobs**. The line reads top to bottom: **What starts a job** (by hand or by asking the lead, a schedule, a widget event, another workflow finishing; the only place a start is set), each bot (◆) with its checks (✓, "↺ <bot>" where a fail goes) and its "you approve" stops (⏸), then **When it ends**. **+** between steps and after the last adds **A bot does work** (pick a team bot or make a new one; it lands there), **Check the work** or **Stop for my OK**. A bot row opens its window (its ⋯: Move up / Move down, Remove step, with Undo); a check or stop row opens the checks window on that step. The team's settings (shared values, team skills, how jobs run, budget, export, publish) are in **Dashboard settings › Team**. **Settings › Bots & teams** lists every team."

### 7.2 What a link does (:13)

Now: "**What a link does** (a subscription's action, set in a bot's Settings)"
Proposed: wait for Conflict C3, then say where it's set.

### 7.3 Settings › Bots (:17–19)

Now: "**Settings › Bots** lists every team with its bots under it"
Proposed: retitle "### Bots & teams, and Dashboard settings › Team": "**Settings › Bots & teams** lists every team with its bots, the lead first. A team opens its dashboard's **Dashboard settings › Team**: its bots (each opens its window), shared values, team skills, how jobs run, budget, Export and Publish. A bot opens its own window. Spending and Activity log are at the list's foot."

### 7.4 Set up this team (:21–28)

Now: "While a step is left, a team's settings have a numbered checklist (`TeamSetupChecklist`)."
Proposed: call 5's text.

### 7.5 Jobs › Where (:147)

Now: "**Where**: the Planner rail's **Running** and **History** tabs (DASH-291) list jobs"
Proposed: call 2's text. Both end "Every dashboard's jobs are in **Settings › Jobs**."

### 7.6 Needs you (:150)

Now: "The same cards show on the job, the team page and the conversation"
Proposed: "The same cards show on the job, in Jobs and in the lead's panel" (Conflict C12).

### 7.7 Self-tests (:166)

Now: "Start it with **Run self-test** (step 4 of the team's checklist) or `test_team` over MCP."
Proposed: "Start it with **Test** on the Workflow, or `test_team` over MCP."

### 7.8 Skills (:72)

Now: "**Skills** in the left nav lists every skill"
Proposed: "**Settings › Skills** lists every skill…". Add: "A team's skills are set in Dashboard settings › Team › Team skills."

---

## 8. Depends on John's calls

### Call 1: where the team's settings live

- **A (the map):** NAV-016 AC18 as written. TEAM-018, add: "- [ ] AC10: The Workflow has no settings panel: the team's settings are in Dashboard settings › Team."
- **B (some on the Workflow):** TEAM-018, add: "- [ ] AC10: With nothing picked, the Workflow's right panel is **How it runs**: One job at a time, Bots pass work in a standard format, and Budget." AC18 then reads: "Team lists the team's bots…, then **Shared values**, **Team skills**, **Export team** and **Publish team**." (This is one split: what governs running sits with Run. John may pick others.)

### Call 2: what Jobs opens: **A chosen (John, 2026-12-11)**. Use the A text below (with Release 7b AC5 as amended); B is kept only as a record.

- **A (its own screen):**
    - NAV-016 AC16 / LJV-003: "**Jobs** opens this dashboard's Jobs screen in place of the dashboard (**← <dashboard>** back). It lists Needs you, Running, Queued, Done and Failed, as Settings › Jobs does (AC15). A job opens its job view beside the list: its steps, checks, Approve / Send back, Stop job and Run the job again."
    - Release 7b AC5: "Tabs: Lead / Inbox / Running / History, the same as option B. A job picked in Running or History opens on the Jobs screen instead of the job sheet." (John, 2026-12-11: the tabs never appear or vanish.)
    - BOTS_AND_JOBS :147: "**Where**: a dashboard's **Jobs** button opens its jobs; a job opens its page there. Every dashboard's jobs are in **Settings › Jobs**."
- **B (the lead's panel):**
    - NAV-016 AC16 / LJV-003: "**Jobs** opens the lead's panel on **Running** (this dashboard). **History** lists the jobs that ended. A job opens in the job sheet over the dashboard (Release 7). There's no separate Jobs screen for a dashboard."
    - Release 7b AC5: "Tabs: Lead / Inbox / Running / History, as Release 7 (:504)."
    - BOTS_AND_JOBS :147: "**Where**: a dashboard's **Jobs** button opens its lead's panel on Running and History; a job opens in the job sheet over its dashboard. Every dashboard's jobs are in **Settings › Jobs**."

### Call 3: connecting a widget to a bot's results

- **A (in the widget's own settings):** widget-settings PRD, add: "- [ ] A widget that can show a bot's results says so in its panel: **Shows: <bot>'s <result>**, picked from this dashboard's bots. It writes the same listener as Dashboard settings › Wiring, which lists every wire. The Workflow's When it ends writes the same wire." TEAM-012 AC7 (:555) stays.
- **B (only in Wiring):** "- [ ] A widget is connected to a bot only in Dashboard settings › **Wiring** (and the Workflow's When it ends). The widget's panel shows **Shows: <bot>'s <result>** read only, with **Change in Dashboard settings › Wiring ›**. Its Listens for lists no bot sources." TEAM-012 AC7 changes to match (Conflict C14).

### Call 4: "Pause all bots"

Now (bot-factory.md:408): "A global "Pause all bots" kill switch, reachable from the badge, stops new tool calls within 2 seconds." · (:453) "offers Open Dash, Open Activity, Pause all bots, and Quit."

- **A (App Settings only):** US-014 AC7, append: _(2026-12-11: **Pause all bots / Resume all bots** is at the top of Settings › Bots & teams, and in the tray menu and ⌘K. It isn't in the lead's panel.)_ NAV-016 AC20 names it.
- **B (drop it):** US-014 AC7, append: _(2026-12-11: no Pause all in Dash's windows. The tray menu and ⌘K keep it as the kill switch.)_ (Conflict C15 if the tray and ⌘K lose it too.)

### Call 5: the Team setup sheet

- **A (split it, as the map):** TEAM-018, add:
    - _(Rewritten 2026-12-15 after the owner rejected the Test panel: someone who downloads a workflow or dashboard from the registry knows nothing about it and has no test data. "Each element of a bot that is required to actually perform the task needs to be checked." Marks 81–85, proposed, awaiting approval.)_
    - "- [ ] AC11: **Setup** checks every element each step's bot needs to do its step, on its own: when the Workflow opens and whenever the team, its bots or their connections change. Nobody presses Test or Check again. For each step's bot, in workflow order (the lead isn't a step): its AI model sign-in; each connection its tools need (Jira, GitHub, Slack, Gmail…); its ticket source, granted to the bot; each required value it reads (the team's shared values and its own required settings); the repo access it needs (read, and push or comment when it does); and the commands its step's checks run. Each is ✓ or ✗ with a plain reason. A ✗ row's button opens the app's own place for it, over the Workflow with Setup still behind it; the panel has no forms of its own: **Connect** opens Settings › Providers & tools at that service's setup, **Sign in** opens Settings › AI models, and **Set in Team** opens Dashboard settings › Team for the Work folder and every other required value. Fixing one thing fixes it for every bot that needs it. There's no test item, no test job and no Check again."
    - "- [ ] AC12: The start is set in What starts a job. **Resume** turns the team's paused bots on (it was Go live); while anything in Setup is ✗ it is disabled with "Fix setup first". Resume has no self-test gate. Shared values, How jobs run and "Stop and ask me before" are in Dashboard settings › Team; a bot's own required settings are in its window (Its own settings), and the Team page marks the bots that need something."
    - "- [ ] AC13: The Workflow header always shows **Setup** with its status, **Setup · Ready** or **Setup · N to fix** (N counts problems, not rows), and opens the Setup panel. While anything is ✗ the Workflow shows "This team can't take work yet", naming the first problem in workflow order (e.g. "Triage: connect Jira"), with **Setup**. There's no Team setup sheet, Test button or "Setup N/5" badge."
    - Dry run (the user picks steps to include or exclude) is a separate feature, not on this board.
    - DASH-118/120/121 status: "Superseded (2026-12-11) by TEAM-018 AC11–AC13." BOTS_AND_JOBS :21–28 becomes "Before the first job", saying the same.
- **B (keep the sheet):** NEW TEAM-019: "The **Team setup** sheet stays one window with five steps: Connect the tools, Check the bots, How the team runs, Run a first job, Go live. It opens from the Workflow header's **Setup**, and from Test's "Open setup ›" when Test can't start. Step 3 has no "+ Add trigger": the start is set in the Workflow's What starts a job. Nothing on the dashboard opens it." DASH-118 :1227 → "**Setup** on the Workflow's header". BOTS_AND_JOBS :21–28 becomes "Team setup", listing the five steps.

---

## 9. Conflicts (need John's explicit OK)

The map's own "Not here" list (run, pause, stop, test, setup and + Add bot leave the dashboard; + Row / + Column and the editor's Dashboard tab go; no "+ New team") is approved with the map. These are the ones it doesn't say outright:

- **C1. Pop out.** app-navigation.md:200 ("with Pop out beside it"). The map lists four dashboard actions. The draft keeps Pop out beside them.
- **C2. Faces and badges as doors.** app-navigation.md:200 ("a face opens that bot's settings window"; each badge "opens what it's about"). The map reaches places by labeled buttons, so the draft makes them labels.
- **C3. Each bot's own starts and links.** bot-teams.md:554 (TEAM-012 AC6 "Runs when…"), :664–668 (TEAM-014 AC12–AC16: run fresh, pause, turn on, notify, "only when"), bot-checks.md:96 ("Sends its work to"), app-navigation.md:198, BOTS_AND_JOBS.md:13. The map sets a start only in What starts a job. Open: can a bot off the line (Code Factory's Reporter on failures, a bot run by hand) still start on its own events? Where are link actions and "If it fails →" set: the Workflow's step panel, When it ends?
- **C4. Bot window pages the map doesn't list.** app-navigation.md:198 (Log, Spending, Used in, Setup and teardown, Delete bot…). The draft keeps them.
- **C5. Bots & teams "has no settings of its own."** app-navigation.md:201: the Dash team's own settings (roles, Routed via MCP) have no dashboard to open, and "Create team leads automatically" (bot-teams.md:211) lives there. The draft keeps the Dash team's settings in place; the switch needs a home.
- **C6. App Settings › More.** The map's list leaves out Dashboards and folders (NAV-017, :207–220), Jobs for every dashboard (AC15, :205), Issues and Profiles. The draft keeps them.
- **C7. US-010 Cancel.** layout-builder-hybrid.md:279, :289 promise Cancel puts back name and folder. They move to Dashboard settings, which saves on its own.
- **C8. TD-009's drag.** team-dashboards.md:148: drag a bot onto a widget on the Bots diagram. The diagram is gone; the draft uses When it ends and call 3 instead.
- **C9. The lead in the layout editor.** lead-workspace.md:516 hides the panel while editing; the map says "every screen".
- **C10. A bot on no dashboard.** lead-workspace.md:402 ("or **No dashboard**"). With Add bot only at the Workflow's +, only the lead conversation's "A bot" makes one.
- **C11. New dashboard.** SCREEN-MAP's task step 1 says "New dashboard, name it"; lead-workspace.md:400 opens Create's ways (Ask AI, registry, copy, blank, file). The draft keeps the ways, with "A blank dashboard" as name it.
- **C12. Needs-you cards on "the team page".** bot-teams.md:1243 ("what needs you (DASH-124)"), app-navigation.md:201, bot-checks.md:94, BOTS_AND_JOBS.md:150. The map has no team page that shows them; the draft shows them on the job, in Jobs and in the lead's panel.
- **C13. Resolved (John, 2026-12-11).** Both options keep Running and History in the lead's panel; under A a job opens on the Jobs screen instead of the job sheet (lead-workspace.md:504–509).
- **C14. Call 3 B** takes bot sources out of the widget's own Listens for (bot-teams.md:555; widget-settings-validation-and-panel.md:87).
- **C15. Call 4 B**, if the tray and ⌘K lose it too, breaks bot-factory.md:408 (US-014 AC7) and its "< 2 seconds" metric (:85).

Gaps the map leaves:

- **G1. Theme has two homes:** the editor's side panel (SCREEN-MAP:41) and General (:46). Pick one.
- **G2. Scrollable and Pinned sidebar** sit in the editor's Dashboard tab today (EditPanel.js:360–374). The draft keeps Scrollable in the page-tab row (multi-page-dashboard-layouts.md:88) and moves Pinned sidebar to General.
- **G3. A lead that's turned off** (bot-teams.md:204): the map doesn't say what the sidebar icon shows.

## Added 2026-12-11 after John's review (bots on many teams)

- **app-navigation.md, Settings › Bots & teams (AC19):** "Bots & teams lists every bot once, A to Z.
    - Each row names the teams it's on; a Team menu narrows the list to one team's bots.
    - Picking a bot shows its summary, **Edit bot** (its one window) and the teams it's on, each with what that team adds (repos, folder, its place) and Open.
    - Two teams in one work folder show a warning. There's no + New team; + New bot and _Create a lead for each new dashboard_ stay."
- **bot-teams.md, a new decision row:** "A bot on a team is a member, not a copy (John, 2026-12-11).
    - The bot's SOUL.md, skills, tools and permissions, commands, model and spending cap are the same on every team, and only its own window edits them.
    - A team adds context (brief, shared values, connections, permissions that only narrow) and placement (its step, when it runs, where results go).
    - A bot with different skills is a new bot. Leads are one per team. Anything a bot keeps between jobs stays per team."
- **The bot window:**
    - Used in lists every team with what it adds.
    - Saving a bot on two or more teams shows "Saving changes <bot> on N teams: …".
    - The title reads "On N teams: …".
- **The Team page's Work folder:** "If another team uses the same folder, a warning: '<Team> also works in <folder>. If both teams run a job at the same time, they can overwrite each other's changes.' Never a block."
- **Open, John's call:** when a job is about to start in a folder another team's job is using, the Inbox asks "Wait for it" or "Start anyway". This needs engine work.
- **Application bots (John, 2026-12-11):** "The Dash team (Dash Lead, Planner, Scout, Builder, Checker) are application bots, part of Dash itself.
    - Settings › Bots & teams lists them in their own section, Built into Dash, view only.
    - Edit bot is greyed out, with the reason 'Built into Dash; it can't be edited'.
    - Today's 'Edit Dash Lead' is removed."
    - This affects lead-workspace.md decision 2 (the Dash team) and app-navigation.md AC19.
    - **C5 (John, 2026-12-19):** "Why should the Dash team be any different from teams users make?" Its Open on Bots & teams opens a Team page in place, laid out like a dashboard's Team page: its bots (view only, models set by Dash), Pause team and each role's Pause, and Routed via MCP. No approvals section: its approvals stay in the lead's Inbox / Needs you, like any team's.
- **Team leads (John, 2026-12-11: one place):** "The _Create team leads automatically_ switch lives on Settings › Bots & teams. The separate Team leads view (BotsPage `PAGE_LINKS` 'leads', TEAM-002's home) is removed. Spending and Activity log stay." This resolves PRD conflict C5 for the switch.
- **Leads are mandatory (John, 2026-12-11):**
    - bot-teams.md TEAM-002 becomes: "Every dashboard has its lead. It's created with the dashboard and can't be turned off or deleted."
    - The _Create team leads automatically_ switch and the Team leads view are removed.
    - "Turn off lead" is removed from a lead's window (lead-workspace.md and bot-teams.md wherever it's described). Pausing work is the Workflow's Pause.
    - A lead's window has no Duplicate, Remove from team or Delete bot.
    - Migration: on update, a dashboard with no lead gets one.
    - This resolves PRD gap G3: the sidebar always shows the dashboard's lead.
- **Leads orchestrate; you talk only to leads (John, 2026-12-11):**
    - A team lead's built-in instructions (dash-core `electron/bots/teamLeads.js`, `BRING_IN_DASH_TEAM*`) change.
        - Build requests go to the **Dash Lead**, not the Dash team's Planner (`team_ask_dash_team` targets the Dash Lead, or a new tool replaces it). The request is the user's words in full plus what matters on this team.
        - Skills join widgets, bots and themes on the list.
        - The Dash team's routing (Planner, Scout, Builder, Checker, how a plan shows) moves into the Dash Lead's built-in instructions only.
    - The pointers update: change a bot in its window (Edit bot on its Workflow step, or Settings › Bots & teams), and use **Edit layout**.
    - The plan and _Yes, build it_ flow must keep working.
    - Every existing lead picks this up on its next run, because the built-in layer is added at run time.
    - **Two conflicts, John's call:** lead-workspace.md decision 1 ("A bot on no dashboard is chatted with directly", :27, and 6b's Open conversation for such bots), and the Talk to a bot widget (DASH-314, `TalkToBotWidget.js`), which can chat with any of the dashboard's bots.
- **A bot works only on a team (John's stance, 2026-12-11, open to suggestions):**
    - You make a bot, or get one from the registry, into your library. It does nothing until it's added to a dashboard's team.
    - Only then can that team's lead pass messages to it, or can it be a step in the team's workflow.
    - Read from this:
        - Bots on no dashboard have no conversation (lead-workspace.md decision 1's second sentence and 6b's Open conversation go).
        - The Talk to a bot widget talks only to the dashboard's lead; its bot picker goes (DASH-314).
- **Adding bots (John, 2026-12-11):**
    - Dashboard settings › Team › Bots has **+ Add to team**: pick from Your bots or the Registry, or make a new bot. The bot joins the team (its lead can ask it) and shows as "Not in the workflow".
    - The workflow's + › A bot does work offers This team, Your bots and Registry, or Make a new bot. A bot from outside the team joins the team and becomes that step in one go.
    - The user-facing wording is "in the workflow", never "on the line".
- **The bot picker (John, 2026-12-11):**
    - It has Providers and Skills filters (as the widget library has) in every tab. A bot's providers come from its tools (GitHub, Gmail, Jira…).
    - Each registry bot has 'View in registry', which opens its `registryUrl` with `mainApi.shell.openExternal`, as the Publish windows do.
    - Each bot row shows what it does, its skills and tools, and where it's used (or its registry package and version).
- **The Add bots window (John, 2026-12-11: no scrolling inside a scroll):**
    - Adding bots happens in its own window, with fixed tabs, search and filters at the top, one scrolling list (paged 20 at a time), and a fixed footer.
    - On the Team page, the footer reads 'N ticked · Cancel · Add N to team', and Add applies at once.
    - From a workflow step, each bot has 'Use here' and the footer only has Cancel.
    - The step's own panel keeps this team's bots inline.
- **Connections (John, 2026-12-11; screen map rows 33–37).** PRDs read: app-navigation.md AC9 (Dashboard settings › Providers, DASH-289), mcp-providers.md Phase 7 (Claude connector providers), bot-teams.md (team context).
    - Dashboard settings' Providers page is **Connections**: the services this dashboard's widgets and bots use on the left (a dot where one has no account), the picked service on the right.
    - **What a bot needs is the bot's; which account is the dashboard's.** A bot's Tools and permissions name the service and its tools ("GitHub: read, push"), the same on every team. Published teams already carry only that (teamManifest `providers: [{ type, tools }]`, the account picked at install).
    - **This dashboard uses** is one saved account per service for everything on the dashboard. It replaces "Every widget", which only bulk-set each widget. Every widget and bot uses it unless it picks another; a bot added later uses it with nothing to set. Resolution: the item's own pick, then the dashboard's, then the app default.
    - **Bots join the list** below the widgets, each with its own pick. This replaces today's per-bot `mcpServers` account choice (each bot used to sit on one dashboard), so nothing is lost. A bot's git and gh take the token of the GitHub account it resolves to on that team (gitSignIn.js).
    - **+ Connect a <service> account** sits in the service's header, always (John, 2026-12-11: a header button, not a picker option). It opens that service's own New provider form on the page: its credential fields from the server catalog (GitHub: Personal Access Token; Slack: Bot / User OAuth / Browser Session token) or its browser sign-in (OAuth servers, the bundled Google ones). The new account is pickable everywhere; a service with no account takes it as the dashboard's.
    - **Settings › Providers & tools stays as it is** (AC20; the Library board, DASH-317). It's the one list of every account in Dash: + New provider (API key, MCP server from the catalog or custom, WebSocket, LLM connector), each account's credentials, Rename, Delete (says what uses it), each provider's allowed tools, and Used by (see the Providers & tools section below). An account added by + Connect shows there too. LLM connectors are added there (mcp-providers Phase 7 AC1), then picked per bot on a dashboard.
    - Following John's name, its New provider kind **Claude connector** becomes **LLM connector** (the connectors of the main LLM; Claude's today), and so do its chip and the bot form's "All · MCP · Claude connectors" switch (Phase 7 AC1, AC10).
    - **LLM connectors in a bot's picker only** (John: "LLM connectors", not "Claude connectors"). They're the connectors of the LLM the bot runs on: the main LLM in Settings › AI models, unless the bot's Model source picks another. Claude's today (mcp-providers Phase 7, the `connector` provider class); other LLMs' later. Listed under "LLM connectors", each named for its LLM ("Gmail (Claude)"). Widgets never list them.
    - **On an API key there are no connectors** (an API key loads none). They still show, can't be picked, and say why ("Triage runs on an API key, which has no connectors"), as the bot form already does (Phase 7 AC4). A bot already set to one (say the main LLM moved to an API key) says **Won't run** on its row, its service gets a dot, and its run stops before it starts saying why (Phase 7 AC5). Picking an account fixes it.
    - Acceptance:
        - [ ] AC-C1 Connections lists every service the dashboard's widgets and bots use. A service with an item that has no account shows a dot, and that item says Required.
        - [ ] AC-C2 Changing This dashboard uses changes every item on "Same as dashboard", and only those. A widget or bot added later uses it at once.
        - [ ] AC-C3 A bot's own pick on one team leaves its other teams unchanged.
        - [ ] AC-C4 + Connect opens the service's own setup on the page. Saving adds a provider usable everywhere, without leaving the page.
        - [ ] AC-C5 A bot on an API key (its own or the main LLM's) can't pick an LLM connector, and the option says why. A bot already set to one shows Won't run, its service gets a dot, and its run stops before it starts.
        - [ ] AC-C6 A run uses the account its item resolves to, for its MCP server and for git and gh.
- **Settings › Providers & tools (John, 2026-12-11: "Yes, draw it"; screen map rows 38–41).** PRDs read: app-navigation.md AC12 (DASH-298) and NAV-015, mcp-providers.md Phase 7.
    - The page stays as today (the Library board, DASH-317): every account with its status (one needing setup says Needs key, with **Finish setup**), **+ New provider**, a row opening its detail in place (← Providers & tools), and Save / Discard in the window's footer. The menu keeps today's groups and the count.
    - **38 LLM connector** (was Claude connector) here too: New provider's fourth kind, the kind label, the **LLM connectors** list a connector is added from, and the bot form's "All · MCP · LLM connectors" switch (Phase 7 AC1, AC10).
    - **39 Used by follows Connections.** A dashboard row: "Its <service> account · N widgets, N bots" (those on "Same as dashboard"). A widget or bot that picked it: "Picked on <dashboard>". A bot on no dashboard: "uses the default". **Open** on a dashboard opens its Dashboard settings › Connections at this service; on a bot, its window.
    - **40 The default account** (John, 2026-12-11: keep the default per provider type). Used by has "Use for every dashboard that hasn't picked a <service> account": one default per service; turning it on turns it off on the service's other accounts. Resolution: the item's pick, then the dashboard's, then this default. AC12 lists "default for its type" in Used by, but today's app doesn't show it: ProvidersSection passes `onToggleDefaultForType` and `onChooseWhereToUse` to ProviderDetail, which doesn't take them.
    - **Choose where to use… (NAV-015) goes** (John, 2026-12-11: "Yes, drop it"). Connections picks each dashboard's account, so NAV-015 AC1–AC4 move to Appendix: history. Today's app already doesn't show it (same cause as above), so no user loses a working control. When the page is built, the dialog and its plan code go too: `ProviderUseDialog.js`, `providerUsePlan.js` (and their tests), and `openChooseWhereToUse` / `onChooseWhereToUse` in ProvidersSection.
    - **41 Edit… on How it connects** edits those rows in place and replaces the header's Edit connection icon (the plug).
    - **Connections' + Connect opens the same MCP server setup as New provider** (McpCatalogDetail): Configure, Authorize when it signs in on its own page, Test & Tools (Fetch Tools, then the allowed tools), Save MCP Server. The tool step says "Widgets and bots can use only the tools ticked here." (today: "Choose which tools this provider can expose to widgets").
    - Acceptance:
        - [ ] AC-P1 Providers & tools lists every account with its status. One that needs setup says so with Finish setup, and the menu shows how many.
        - [ ] AC-P2 A provider's Used by lists each dashboard it's the account of and each widget or bot that picked it. Open on a dashboard opens its Connections at that service.
        - [ ] AC-P3 Turning on "Use for every dashboard…" makes it its service's default and turns it off on the service's other accounts.
        - [ ] AC-P4 + Connect on a dashboard's Connections opens the same setup as New provider. Fetch Tools lists the server's tools, and the provider saves only the ticked ones.
        - [ ] AC-P5 Edit… on How it connects edits its rows in place; Save applies them and Discard drops them.
- **Settings › AI models and the menu (John, 2026-12-11: "keep going"; screen map rows 42–43).** PRDs read: mcp-providers.md Phase 7 (AC4, AC5), app-navigation.md AC20 (here).

    - AI models stays as today (DASH-305). Its Run AI with is the main LLM's source, which LLM connectors come from.
    - **42** The "Run AI with your API key?" dialog also lists each bot that uses an LLM connector: an API key has none, so those bots won't run until they pick another account in their dashboard's Connections. (Phase 7 AC5 stops such a run before it starts; this says so before the switch.)
    - **43** The menu's first group is **Capabilities** (was "What bots can use"; John: widgets use providers too, and a short word). AC20's group labels: Capabilities, What you build, How Dash behaves, More.
    - Acceptance:
        - [ ] AC-A1 Choosing the API key in Run AI with names every bot that uses an LLM connector before it switches.
        - [ ] AC-A2 Settings' first menu group reads Capabilities.

- **Settings › Widgets (John, 2026-12-11: "Yes, Widgets next"; screen map rows 44–49).** PRDs read: app-navigation.md AC14 (DASH-300), widget-installation-model.md (updates, drafts).
    - **The PRD is behind the app.** AC14 still describes DASH-300's list + detail (+ Add widget ▾, search and chips, packages as group rows). Today's page is the Library board (DASH-317: Just built, Built into Dash cards, Installed rows, ← Widgets details), which has no AC. The update rewrites AC14 to today's page, with these changes:
    - **44** Browse registry has one back, named for where it goes (← Widgets on its list, ← Browse registry on a package).
    - **45** Installing from a file or a folder is a worded **Install** menu (From a .zip file…, From a folder…), not a ⋯ with two items.
    - **46** An install ends in its window, which lists what was installed: Done closes it and the user is on the Widgets list, refreshed. No result page, no Install another (John, 2026-12-12). Cancelling the file or folder picker leaves the user where they were. The old chooser (`InstallWidgetPicker`) goes.
    - **47** A widget's name (card, row, Just built's Preview) opens that widget; the widget's header links to its package.
    - **50** (John, 2026-12-11) The page is one list of every widget in Dash, A–Z, each row with its package as the subtitle (the package id, "@dash/bots" for Dash's own; none for a draft), its providers and where it's used, and its Fix / Update / Draft tag. It filters with the Add panel's filters (WidgetSidebar: search, Show, Packages, Providers, Events, Handlers, "N of M widgets", Clear).
    - **51** (John, 2026-12-11) No Add to <dashboard>, no Just built banner, no Built into Dash cards: the page is app-wide.
    - **48, 49** Nothing appears or vanishes with data (John's rule): Update all and Clean up drafts always show, disabled with nothing to do; a registry package always has Update ("Up to date", disabled); an installed package always has Checks. This replaces AC14's "when there are any", "only when there's something to do" and "only when failed".
    - Acceptance:
        - [ ] AC-W1 The registry shows one back control at a time, labelled with where it goes.
        - [ ] AC-W2 The Widgets header has Install, Build a widget and Browse registry, and no ⋯.
        - [ ] AC-W3 After an install, Done closes the install window and shows the Widgets list with the new widgets in it; there is no result page. Cancelling the picker shows the screen the user was on; no chooser screen exists.
        - [ ] AC-W4 Clicking a widget's row opens that widget; its header's package link opens the package.
        - [ ] AC-W5 With no updates and no drafts, Update all and Clean up drafts are on screen and disabled; a registry package with no update shows Up to date, disabled; every installed package shows Checks.
        - [ ] AC-W6 Settings › Widgets lists every widget in Dash once, sorted by name, each with its package id under its name; the same six filters as the Add panel narrow it, with "N of M widgets" and Clear.
        - [ ] AC-W7 Settings › Widgets has no control that acts on one dashboard (no Add to <dashboard>, no Just built banner).

## Added 2026-12-16: workflow checks as a library (DASH-350; screen map marks 90–98)

John (2026-12-16): "we also had a check with ai I thought, and this may be an additional item in the create modal where a user can create a new workflow check and the create modal would open and create it for the user. This should also be in settings "Workflow Checks" so the user may create checks and they are stored in this settings even though they are not on a existing workflow yet. They should be accessible like bots, or widgets, or themes"

PRDs read (dash-core CLAUDE.md PRD gate): Read PRD: bot-checks.md (CHK-001–005, DASH-124/127/133/206 notes), Read PRD: bot-teams.md (TEAM-018, :1322–1340), Read PRD: app-navigation.md (AC11–AC15, NAV-016 AC20 here), Read PRD: lead-workspace.md (Make it in Create, here 3.3). Code read: dash-core `Flows/CheckKindEditor.js` (KINDS, KIND_INTRO), `Bots/checksView.js` (AUTO_KINDS, BUILT_IN_CHOICES, FACTORY_HELPERS).

**Today:** a check exists only inside one bot's checks (`bot.checks.steps`), made in that bot's checks window. The approved Workflow board (DASH-337) offers Pick a check with three hard-coded checks and no way to make one. Nothing lists checks on their own.

### bot-checks.md: NEW story CHK-006, the checks library (add after CHK-004)

> As a user, I want my checks kept in one place, like bots, widgets and themes, so I can make a check before any workflow uses it and pick it on any workflow.

- **The names the user sees:** **Workflow checks** (the Settings page), **Your checks**, **From packages**, **Built in** (its groups), **Check** (the Create kind; the window's title is "Making a check"), **+ New check**, **Pick a check**, **+ New check** (Settings and the step's header), the ways **Describe it**, **Run a command**, **A bot's verdict**, **Write it yourself**, **A check from the registry**, **Copy one you have**, **Here's what it will run**, **Save check**, **came with <workflow>**. A check's kinds keep the engine's labels: **Rules**, **Script**, **Tool call**, **Command** (written once, run without AI) and **A bot's verdict** (a bot judges each time).
- A check in the library is `{ id, name, what, kind, the kind's settings (as a check step's `check` today), inputs: [{ key, label, default }], source: "yours" | "package" | "builtin", package?: { id, version }, came?: { workflow, from: "registry" } }`. A workflow step points at a library check by id and keeps its own input values. A check package's checks and the built-ins (BUILT_IN_CHOICES, FACTORY_HELPERS) are listed, never copied.
- Acceptance:
    - [ ] AC1 (90): Settings' **What you build** group lists **Workflow checks** after Themes.
    - [ ] AC2 (91): The page is the list + flat detail layout (NAV-016 AC13's): a 272px list with search and three groups, **Your checks**, **From packages** and **Built in**, each with a count. Each row has its name, its kind (or its package's id, or "came with <workflow>") and where it's used ("In N" / "Not used"). Groups are labels, not rows, and can't be picked.
    - [ ] AC3 (91): A check's detail has a header (check icon, "Your check" / "From a package · <id>" / "Built in · ships with Dash", the name, **Edit ▾**, a trash icon) and flat sections: **What it checks**, **How it runs** (its kind, what a run costs in checkCost's words, "runs without AI" or "AI judges every time it runs", what it runs: the rules, the command or the code), **Inputs** (each input's key, what it is and its default; "It takes no inputs." when none), **Used in** (each workflow step, with Open; "Not in a workflow yet. Pick it on any workflow's check step." when none), and for a package's check **Its package** (id, version, where from, Update, Uninstall package… and the checks in it).
    - [ ] AC4 (91): **Edit ▾** has **Change with AI…** (opens Create at Making a check with "For: changing <name>") and **Edit it yourself** (the name, What it checks and what it runs, edited in place; one Save / Discard in the Settings footer; leaving with unsaved changes asks first). A package's or a built-in check shows Edit and the trash disabled, each saying why; nothing on the page appears or vanishes with the check picked.
    - [ ] AC5 (91): Delete asks first and names the workflow steps that use it ("Those steps will have no check until you pick another."). Uninstall package… does the same for every check in the package. Ships-with-Dash packages can't be uninstalled; their Update reads "Updates with Dash", disabled.
    - [ ] AC6 (91, empty state): With no checks of yours, Your checks says "None yet. + New check makes one from your words." and the detail says what a check is, with **+ New check**. From packages and Built in stay listed.
    - [ ] AC7 (92): **+ New check** opens the Create window at Making a check, on its ways screen (AC10). There's no form on the page.
    - [ ] AC8: A check saved in the library exists without any workflow, and survives its last workflow step being removed.

### lead-workspace.md: Create gets a sixth kind (3.3 "Make it in Create" doors)

- [ ] AC9 (93): Create's first screen has a sixth card, **Check**: "Makes sure a step's work is right before the job goes on".
- [ ] AC10 (98; John, 2026-12-16: "that wouldnt be good for the user to limit then to just AI created checks"): Making a check has a **ways** screen like every other kind: **Describe it** (Easiest) first, then **Run a command** (Name, Command, Runs in, Time limit, Passes when: exit code 0 / output contains / output matches), **A bot's verdict** (Name, Which bot judges — never the bot whose work it checks —, What it judges, its AI cost), **Write it yourself** (Name, What it checks, and its kind: Rules, Script or Tool call, each as the checks editor `CheckKindEditor` draws it), **A check from the registry** (check packages, Install) and **Copy one you have** (Copy; the copy is its own check). Each way's screen has ← Back (the ways) and "Rather describe it? Describe it instead", and ends in **Save check**.
- [ ] AC10a (94): **Describe it** opens on **What should the check make sure of?**: the user says it in their own words (examples offered; a picked example is sent). The Dash Lead writes it **once** as one of the engine's kinds: Rules, Script, Tool call (read-only tools only) or Command, or **A bot's verdict** when the user asks for a bot to judge. It never makes a kind the engine doesn't have. ← Back goes to the ways.
- [ ] AC11 (94): **Here's what it will run** shows, before anything is saved: the name (editable), the kind and what a run costs, What it checks, what it runs (the rules, the command or the code, in full), its inputs with defaults, and how it fails ("It says why, e.g. …"). A reply has it rewritten; ← Back goes back to the description, keeping it.
- [ ] AC12 (94, 98): **Save check**, on every way, saves it to Your checks (runs nothing); a registry install puts its package's checks under From packages. The saved screen says where it is ("It's in Settings › Workflow checks…"); Done closes Create.

### bot-teams.md: TEAM-018 AC5, a check step (change to the approved DASH-337 board)

- Replace "**Check the work** (the checks window for the bot above, adding at that spot)" with: "**Check the work** (a check step at that spot; it starts on **Pick a check**)".
- [ ] AC11 (95): A check step's **Pick a check** lists the library with a search, grouped **Your checks · From packages · Built in** (each with a count; an empty group says "None yet."). Picking one puts it on the step and shows what it checks, its kind and cost, and its inputs, filled in for this step. **Run a command** and **A bot's verdict** stay as drawn; **If it fails** is unchanged.
- [ ] AC12 (96; John, 2026-12-16): the step panel's header has **+ New check** (the same name as Settings'), right-aligned across from "Step N / <title>"; the list has no make row. It opens Create over the workflow on the check's ways (AC10), "For: <dashboard> — <workflow>, step N". Whichever way makes it, after Save check and Done the new check is on that step (picked, listed under Your checks as "Just made") and in Settings › Workflow checks.

### Registry: checks travel with a workflow (bot-teams.md team manifest, :343; dashboard-marketplace.md)

- [ ] AC13 (97): Publishing a workflow (team) carries each step's check: a check of the user's own goes in the manifest whole (its kind, settings, inputs, never input values that are secrets); a package's check goes as a dependency on its package and version; a built-in goes by name.
- [ ] AC14 (97): Installing it puts its own checks under **Your checks** and installs a missing check package under **From packages**, each marked "came with <workflow>". The check's detail says, in plain words, where it came from and what changing it does ("It's yours now: change it here, and <workflow> uses your change from its next job." / "Its package, <id>, was installed with it."). A check with the same name as one of yours is installed beside it, never over it.
- Engine work (not in the app today): a check library store and IPC (list, save, delete, usedIn), steps that point at a library check, the manifest fields and their install. Today's per-bot checks keep working: a bot's existing checks are listed under Your checks the first time the library loads (one entry per distinct check, Used in naming each step).
