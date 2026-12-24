import React, { useEffect, useRef, useState } from "react";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { ConfirmationModal } from "../../Common/Composites/ConfirmationModal";
import { ChatComposer, ChatMessage } from "../../Common/Composites/Chat";
import { AlertBanner } from "../../Common/AlertBanner";
import { Card } from "../../Common/Card";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { InputText } from "../../Common/Input/InputText";
import { TextArea } from "../../Common/Input/TextArea";
import { SearchInput } from "../../Common/Input/SearchInput";
import { SelectInput } from "../../Common/Input/SelectInput";
import { RadioGroup } from "../../Common/Input/RadioGroup";
import { Checkbox } from "../../Common/Input/Checkbox";
import { SegmentedControl } from "../../Common/SegmentedControl";
import { SelectableCard } from "../../Common/Composites/SelectableCard";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faArrowRightArrowLeft,
    faChevronRight,
    faCloudArrowDown,
    faCode,
    faCodeBranch,
    faCodePullRequest,
    faCopy,
    faFileLines,
    faListCheck,
    faPenToSquare,
    faPlug,
    faRobot,
    faTerminal,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { MenuButton } from "./AppSkills";
import { Changed, Icon, col, openBlocked, row } from "./Frame";

/**
 * DASH-350 (John, 2026-12-16): workflow checks are a library, like bots,
 * widgets and themes. Marks:
 *   90 Settings › What you build › Workflow checks, after Themes.
 *   91 The page: a grouped list (Your checks · From packages · Built in)
 *      beside one check's flat detail (What it checks, How it runs, Inputs,
 *      Used in; Edit ▾ and Delete). Every group and section is always
 *      there; an empty one says so.
 *   92 + New check opens the Create window at Making a check, on its
 *      ways (98).
 *   93 Create › Check, the sixth kind.
 *   94 Describe it (one way): describe it, read what AI wrote ("Here's what
 *      it will run"), Save check. It lands in the library (and on the step
 *      it was made for).
 *   95 Workflow › a check step › Pick a check lists the library, grouped by
 *      source (change to the approved DASH-337 board).
 *   96 The step panel's header has + New check, across from the step's
 *      title, as Settings' (John, 2026-12-16): Create opens on the ways
 *      (98), For: the step, and the check lands on the step whichever way
 *      makes it.
 *   97 A workflow from the registry brings its checks: they show under Your
 *      checks or From packages with "came with <workflow>".
 *   98 Making a check has ways, like every Create kind (John, 2026-12-16:
 *      never only AI): Describe it, Run a command, A bot's verdict, Write it
 *      yourself (Rules, Script, Tool call), a check from the registry, Copy
 *      one you have. Each ends in Save check.
 *
 * John's fixes, 2026-12-24: the step's list says what each check uses, with an
 * icon, and Free or AI; Dash's own starter checks are listed as Built in.
 *
 * The kinds are the engine's (dash-core Flows/CheckKindEditor.js KINDS):
 * Rules, Script, Tool call and Command run without AI; A bot's verdict is a
 * bot judging each time. Package checks are @trops/dash-check's (they ship
 * with Dash) or a registry package's.
 */

library.add(
    faArrowRightArrowLeft,
    faChevronRight,
    faCloudArrowDown,
    faCode,
    faCodeBranch,
    faCodePullRequest,
    faCopy,
    faFileLines,
    faListCheck,
    faPenToSquare,
    faPlug,
    faRobot,
    faTerminal
);

export const CHECK_KIND = {
    rules: "Rules",
    script: "Script",
    tool: "Tool call",
    command: "Command",
    bot: "A bot's verdict",
    package: "Check package",
    builtin: "Built in",
};

const yours = (o) => ({ source: "yours", inputs: [], used: [], ...o });
const fromPkg = (o) => ({ source: "package", inputs: [], used: [], ...o });
const builtIn = (o) => ({
    source: "builtin",
    kind: "builtin",
    inputs: [],
    used: [],
    cost: "Free · instant",
    ...o,
});

const DASH_CHECK = {
    id: "@trops/dash-check",
    version: "0.9.3",
    where: "Ships with Dash",
    count: 14,
};
const RELEASE_CHECKS = {
    id: "@registry/changelog-has-an-entry",
    version: "1.2.0",
    where: "From the registry",
    by: "trops",
    count: 1,
};
const RELEASE_NOTES = "Release notes";
// Dash's starter check packages (dash-core starterPackages.js): one check
// each, listed after @trops/dash-check's, as the app lists them.
const STARTER = (id) => ({
    id,
    version: "1.0.0",
    where: "Ships with Dash",
    count: 1,
});

/** Every check on this Mac (the map's workflows use these). */
export const CHECKS = [
    yours({
        name: "Ticket has a size and a label",
        kind: "rules",
        what: "The ticket Triage hands on has a size (S, M or L) and exactly one of the labels you allow.",
        runs: [
            "Matches: input.size equals one of S, M, L",
            "Matches: input.labels equals one of bug, feature, chore",
        ],
        cost: "Free · instant rule",
        inputs: [
            ["labels", "The labels a ticket may have", "bug, feature, chore"],
        ],
        used: [["Code Factory", "Fix DASH bugs", "checks Triage"]],
        made: "You described it in Create on Dec 9.",
    }),
    yours({
        name: "Lint passes",
        kind: "command",
        what: "The repo's lint finds no problems in the change.",
        runs: ["npm run lint"],
        cost: "No AI cost · ~1 min",
        used: [["Code Factory", "Fix DASH bugs", "checks Coder"]],
        made: "You wrote it on a bot's Checks on Nov 27.",
    }),
    yours({
        name: "Review approved",
        kind: "bot",
        what: "A bot reads the change like a senior developer and says pass or fail, with what to fix. When it isn't sure, it asks you.",
        runs: [
            "Reviewer reads the work and answers VERDICT: PASS, FAIL or ASK, with its reason.",
        ],
        cost: "AI · ~$0.05 a run",
        inputs: [
            ["bot", "Which bot judges", "Reviewer (a step can pick another)"],
        ],
        used: [["Code Factory", "Fix DASH bugs", "checks Reviewer"]],
        made: "You set it on a bot's Checks on Nov 30.",
    }),
    yours({
        name: "PR links its ticket",
        kind: "script",
        what: "The pull request's description links the Jira ticket it fixes.",
        runs: [
            "export default function check({ handoff, input }) {",
            '  const body = handoff.pr?.body ?? "";',
            "  const key = new RegExp(`${input.project}-\\\\d+`);",
            "  return key.test(body)",
            "    ? pass(`Links ${body.match(key)[0]}`)",
            '    : fail("The PR doesn\'t name its ticket");',
            "}",
        ],
        cost: "Free · instant",
        inputs: [["project", "The Jira project's key", "DASH"]],
        made: "You described it in Create on Dec 12.",
    }),
    yours({
        name: "Release notes mention every PR",
        kind: "script",
        what: "Every pull request merged since the last release has a line in the notes.",
        runs: [
            "function check({ input }) {",
            '  const notes = String((input && input.notes) || "");',
            "  const missing = (input.prs || []).filter((n) => !notes.includes(`#${n}`));",
            "  return missing.length",
            '    ? { pass: false, reason: `No line for ${missing.map((n) => `#${n}`).join(", ")}` }',
            '    : { pass: true, reason: "Every PR is in the notes" };',
            "}",
        ],
        cost: "Free · instant",
        // Not on a step in Dash Test (the app's list is the truth).
        came: RELEASE_NOTES,
    }),
    yours({
        name: "Ticket is still open",
        kind: "tool",
        what: "The Jira ticket isn't Done or closed before anyone starts work on it.",
        runs: [
            "Jira › get issue ({ticket})",
            "passes when its status is not Done or Won't do",
        ],
        cost: "Free · ~1 s · read-only",
        inputs: [["ticket", "Which ticket", "the handoff's ticket"]],
        made: "You described it in Create on Dec 15.",
    }),
    fromPkg({
        name: "Validate doesn't rewrite files",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Running the validate command leaves no file changed (no formatter --write, no npm install --save)",
        runs: ["git.validateLeavesTreeClean()"],
        cost: "Free · instant",
        inputs: [
            ["command", "Command", "npm test"],
            ["timeoutSec", "Time limit (s)", "1800"],
            ["allowDirtyBefore", "Allow changes before", "false"],
        ],
    }),
    fromPkg({
        name: "Only the planned files changed",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Every changed file is named in the handoff's plan",
        runs: ["git.changesMatchPlan()"],
        cost: "Free · instant",
        inputs: [
            ["base", "Base branch", "{repo.baseBranch}"],
            ["planKeys", "Plan keys", "files, newFiles, tests"],
            ["alsoAllow", "Also allowed", ""],
            [
                "lockfiles",
                "Lockfiles",
                "package-lock.json, npm-shrinkwrap.json, yarn.lock, pnpm-lock.yaml",
            ],
            ["pairedTests", "A planned file's tests count", "false"],
            ["newBeside", "New files beside planned ones", "false"],
        ],
    }),
    fromPkg({
        name: "Each commit is scoped",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Every commit touches only planned files and names the item",
        runs: ["git.commitsScoped()"],
        cost: "Free · instant",
        inputs: [
            ["base", "Base branch", "{repo.baseBranch}"],
            ["planKeys", "Plan keys", "files, newFiles, tests"],
            ["alsoAllow", "Also allowed", ""],
            [
                "lockfiles",
                "Lockfiles",
                "package-lock.json, npm-shrinkwrap.json, yarn.lock, pnpm-lock.yaml",
            ],
            ["pairedTests", "A planned file's tests count", "false"],
            ["newBeside", "New files beside planned ones", "false"],
            ["mentions", "Message mentions", "{item.id}"],
        ],
    }),
    fromPkg({
        name: "These files didn't change",
        kind: "package",
        pkg: DASH_CHECK,
        what: "No changed file matches the globs",
        runs: ["git.noChangesTo()"],
        cost: "Free · instant",
        inputs: [
            ["globs", "Globs", ""],
            ["base", "Base branch", "{repo.baseBranch}"],
        ],
    }),
    fromPkg({
        name: "Lockfile change is explained",
        kind: "package",
        pkg: DASH_CHECK,
        what: "The lockfile changed only with a dependency (or only its version)",
        runs: ["node.lockfileExplained()"],
        cost: "Free · instant",
        inputs: [
            ["base", "Base branch", "{repo.baseBranch}"],
            ["lockfile", "Lockfile", "package-lock.json"],
            ["manifest", "package.json", ""],
        ],
    }),
    fromPkg({
        name: "Changed source has tests",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Each changed source file has a changed test (paired by name, or any)",
        runs: ["git.sourceHasTests()"],
        cost: "Free · instant",
        inputs: [
            [
                "sources",
                "Source files",
                "src/**/*.{js,jsx,ts,tsx,mjs,cjs}, lib/**/*.{js,jsx,ts,tsx,mjs,cjs}, !**/*.{test,spec}.*, !**/__tests__/**, !**/*.stories.*, !**/*.d.ts",
            ],
            [
                "tests",
                "Test files",
                "**/*.{test,spec}.*, **/__tests__/**, test/**, tests/**",
            ],
            [
                "testPattern",
                "Paired test",
                "<dir>/<name>.{test,spec}.*, <dir>/__tests__/<name>.*, {test,tests}/**/<name>.{test,spec}.*, {test,tests}/**/<name>.*",
            ],
            ["mode", "Mode", "paired"],
            ["exempt", "Exempt", ""],
            ["base", "Base branch", "{repo.baseBranch}"],
        ],
    }),
    fromPkg({
        name: "New tests are run",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Every new test file is picked up by a test runner",
        runs: ["node.newTestsAreRun()"],
        cost: "Free · instant",
        inputs: [
            ["base", "Base branch", "{repo.baseBranch}"],
            ["tests", "Test files", "**/*.{test,spec}.{js,cjs,mjs,jsx,ts,tsx}"],
            ["runnerFiles", "Runner files", "package.json"],
            ["autoGlobs", "Found by the runner", ""],
        ],
    }),
    fromPkg({
        name: "No added line matches a pattern",
        kind: "package",
        pkg: DASH_CHECK,
        what: "e.g. no new TODO or console.log; lines already there don't count",
        runs: ["git.noNewMatches()"],
        cost: "Free · instant",
        inputs: [
            ["glob", "Files", ""],
            ["pattern", "Pattern", ""],
            ["base", "Base branch", "{repo.baseBranch}"],
        ],
    }),
    fromPkg({
        name: "No file grows too big",
        kind: "package",
        pkg: DASH_CHECK,
        what: "A changed file stays under a size, and a big file doesn't grow much",
        runs: ["files.maxGrowth()"],
        cost: "Free · instant",
        inputs: [
            ["glob", "Files", "**/*.{js,jsx,ts,tsx,mjs,cjs}"],
            ["maxLines", "Most lines", "800"],
            ["maxAdded", "Most added to a big file", "50"],
            ["exempt", "Exempt", ""],
            ["base", "Base branch", "{repo.baseBranch}"],
        ],
    }),
    fromPkg({
        name: "The test script is real",
        kind: "package",
        pkg: DASH_CHECK,
        what: "package.json's test script isn't a no-op, and can run tests",
        runs: ["node.testScriptIsReal()"],
        cost: "Free · instant",
        inputs: [
            ["script", "Script", "test"],
            ["run", "Run it", "false"],
            ["minTests", "At least (tests)", "1"],
            ["timeoutSec", "Time limit (s)", "900"],
        ],
    }),
    fromPkg({
        name: "It checked the work isn't already done",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Plan: it searched for finished work, and for each acceptance item says what it read and why it's still missing",
        runs: ["plan.evidenceForAcceptance()"],
        cost: "Free · instant",
        inputs: [
            ["key", "Evidence key", "notYetDone"],
            ["acceptanceKey", "Acceptance key", "acceptance"],
            ["requireSearch", "Needs a search", "true"],
            ["when", "Only when status is", "ok"],
        ],
    }),
    fromPkg({
        name: "Nothing is left for the user to decide",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Plan: it lists the decisions still open, and there are none",
        runs: ["plan.noOpenDecisions()"],
        cost: "Free · instant",
        inputs: [
            ["key", "Decisions key", "openDecisions"],
            ["when", "Only when status is", "ok"],
        ],
    }),
    fromPkg({
        name: "It accounted for work finished since the ticket was filed",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Plan: every related ticket (same parent, or linked) finished after this one was filed is in the handoff, saying whether it changes the plan",
        runs: ["tracker.sinceFiled()"],
        cost: "Free · instant",
        inputs: [
            ["key", "Handoff key", "sinceFiled"],
            ["when", "Only when status is", "ok"],
            ["provider", "Provider", "jira"],
            ["tool", "Tool", "getJiraIssue"],
            ["idArg", "Id argument", "issueIdOrKey"],
            ["id", "Item id", "{item.id}"],
            ["searchTool", "Search tool", "searchJiraIssuesUsingJql"],
            ["cloudId", "Cloud id", ""],
            ["jql", "Search (JQL)", ""],
        ],
    }),
    fromPkg({
        name: "The PR has the latest base",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Its branch has every commit of the base branch (put it before merging)",
        runs: ["github.upToDate()"],
        cost: "Free · instant",
        inputs: [["prKey", "PR key", "prUrl"]],
    }),
    fromPkg({
        name: "Plan has sections",
        kind: "package",
        pkg: STARTER("plan-has-sections"),
        what: "The handoff's plan has each section (cause, fix and test by default), not empty.",
        runs: ["plan-has-sections"],
        cost: "Free · instant",
        inputs: [
            ["key", "The plan's key in the handoff", "plan"],
            ["sections", "Sections, comma-separated", "cause,fix,test"],
        ],
    }),
    fromPkg({
        name: "Node tests pass",
        kind: "package",
        pkg: STARTER("node-tests-pass"),
        what: "The repo's tests pass: npm test, or the command you give.",
        runs: ["node-tests-pass"],
        cost: "Free · instant",
        inputs: [["command", "Test command", "npm test"]],
    }),
    fromPkg({
        name: "Jira ticket exists",
        kind: "package",
        pkg: STARTER("jira-ticket-exists"),
        what: "The job's work item is a Jira ticket that exists.",
        runs: ["jira-ticket-exists"],
        cost: "Free · instant",
        inputs: [
            ["cloudId", "Jira cloud id", ""],
            ["key", "Ticket key", "{item.id}"],
        ],
    }),
    fromPkg({
        name: "Github issue exists",
        kind: "package",
        pkg: STARTER("github-issue-exists"),
        what: "The job's work item is a GitHub issue that exists.",
        runs: ["github-issue-exists"],
        cost: "Free · instant",
        inputs: [
            ["owner", "Owner", ""],
            ["repo", "Repo", ""],
            ["number", "Issue number", ""],
        ],
    }),
    fromPkg({
        name: "Changelog has an entry",
        kind: "package",
        pkg: RELEASE_CHECKS,
        what: "CHANGELOG.md has a section for the version being released.",
        runs: ["release.changelogHas({ version })"],
        cost: "Free · instant",
        inputs: [["version", "Which version", "the handoff's version"]],
        came: RELEASE_NOTES,
    }),
    builtIn({
        name: "The handoff has these keys",
        what: "The bot's handoff has each key you list, not empty.",
        runs: ["handoff-has {keys}"],
        inputs: [
            ["keys", "Keys it must have", "none yet: the step lists them"],
        ],
    }),
    builtIn({
        name: "The workspace is on its branch",
        what: "The job's workspace is on the branch the handoff names.",
        runs: ["git-on-branch"],
    }),
    builtIn({
        name: "Work is committed",
        what: "At least one commit past the base branch, and nothing left uncommitted.",
        runs: ["git-committed"],
    }),
    builtIn({
        name: "The PR's CI passed",
        what: "The pull request in the handoff has CI that passed. It waits for CI.",
        runs: ["pr-ci"],
        cost: "Free · waits for CI",
        inputs: [["wait", "How long to wait for CI", "20 min"]],
    }),
];

/** What AI writes for the map's example description (marks 94, 96). */
export const MADE_CHECK = yours({
    name: "Plan lists files and their tests",
    kind: "script",
    what: "The plan the Planner hands on lists the files it will change, and a test for each one.",
    runs: [
        "export default function check({ handoff, input }) {",
        "  const files = (handoff.plan?.files ?? []).filter(",
        "    (f) => !input.ignore.some((g) => match(f.path, g))",
        "  );",
        '  if (!files.length) return fail("The plan lists no files");',
        "  const untested = files.filter((f) => !f.test);",
        "  return untested.length",
        '    ? fail(`No test for ${untested.map((f) => f.path).join(", ")}`)',
        "    : pass(`${files.length} files, each with a test`);",
        "}",
    ],
    cost: "Free · instant",
    inputs: [["ignore", "Files that need no test", "docs/**, *.md"]],
    fails: "No test for src/utils/formatBytes.js",
    made: "You described it in Create just now.",
});
export const MADE_ASK =
    "Make sure the plan lists the files it will change, with a test for each";

const GROUPS = [
    ["yours", "Your checks"],
    ["package", "From packages"],
    ["builtin", "Built in"],
];
// Dash's own starter checks have no @owner/name to install: built in.
const isStarter = (x) => x.source === "package" && !x.pkg.id.startsWith("@");
const groupOf = (x) => (isStarter(x) ? "builtin" : x.source);

/** What a check uses: its icon and its word, as the app works it out. */
const JIRA = ["plug", "Jira"];
const GITHUB = ["code-pull-request", "GitHub"];
const COMMAND = ["terminal", "Command"];
const HANDOFF = ["arrow-right-arrow-left", "Handoff"];
const GIT = ["code-branch", "Git"];
const SCRIPT = ["code", "Script"];
const USES_BY_NAME = {
    "Validate doesn't rewrite files": COMMAND,
    "Node tests pass": COMMAND,
    "The test script is real": ["file-lines", "Files"],
    "It checked the work isn't already done": HANDOFF,
    "Nothing is left for the user to decide": HANDOFF,
    "The handoff has these keys": HANDOFF,
    "It accounted for work finished since the ticket was filed": JIRA,
    "Jira ticket exists": JIRA,
    "Github issue exists": ["plug", "GitHub"],
    "The PR has the latest base": GITHUB,
    "The PR's CI passed": GITHUB,
    "Plan has sections": SCRIPT,
    "Changelog has an entry": SCRIPT,
};
const USES_BY_KIND = {
    rules: ["list-check", "Rules"],
    script: SCRIPT,
    command: COMMAND,
    tool: JIRA,
    bot: ["robot", "A bot judges"],
};
export const usesOf = (x) =>
    USES_BY_NAME[x.name] || USES_BY_KIND[x.kind] || GIT;

const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/** A check's mark: a square outline with a tick (like SkillIcon). */
export function CheckIcon({ large = false }) {
    const t = useDashTokens();
    return (
        <span
            aria-hidden="true"
            className={`border ${t.hairline} ${t.muted}`}
            style={{
                width: large ? 40 : 24,
                height: large ? 40 : 24,
                borderRadius: large ? 8 : 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontSize: large ? 16 : 12,
            }}
        >
            <Icon icon="circle-check" />
        </span>
    );
}

/** One flat section: a thin line above, its title and help. */
function Section({ title, help = null, action = null, children }) {
    const t = useDashTokens();
    return (
        <section
            aria-label={typeof title === "string" ? title : undefined}
            className={`border-t ${t.hairline}`}
            style={{ ...col({ gap: 8 }), paddingTop: 16 }}
        >
            <div style={row({ justifyContent: "space-between" })}>
                <SubHeading3 title={title} padding={false} />
                {action}
            </div>
            {help ? <Caption>{help}</Caption> : null}
            {children}
        </section>
    );
}

/** A row of a flat list: a name, a muted note, an action. */
function Line({ name, note = null, action = null, first }) {
    const t = useDashTokens();
    return (
        <div
            className={`text-sm ${first ? "" : `border-t ${t.hairline}`}`}
            style={{ ...row({ gap: 12 }), paddingTop: 8, paddingBottom: 8 }}
        >
            <span className="flex-1 min-w-0">{name}</span>
            {note ? <span className={`text-xs ${t.muted}`}>{note}</span> : null}
            {action}
        </div>
    );
}

/** What a check runs, as the engine keeps it: code, a command, rules. */
export function Runs({ check, editable = false, onChange }) {
    const t = useDashTokens();
    const text = check.runs.join("\n");
    const mono =
        check.kind === "script" ||
        check.kind === "command" ||
        check.kind === "package" ||
        check.kind === "builtin";
    if (editable)
        return check.kind === "command" ? (
            <InputText
                ariaLabel="Command"
                value={text}
                onChange={(v) => onChange(v.split("\n"))}
                inputClassName="font-mono"
            />
        ) : (
            <TextArea
                ariaLabel="What it runs"
                rows={Math.max(3, check.runs.length + 1)}
                value={text}
                onChange={(v) => onChange(v.split("\n"))}
                className={mono ? "font-mono" : ""}
            />
        );
    return (
        <pre
            className={`border ${t.hairline} text-xs ${t.text} ${mono ? "font-mono" : "font-sans"}`}
            style={{
                margin: 0,
                padding: 12,
                borderRadius: 8,
                whiteSpace: "pre-wrap",
                background: "var(--surface-2, transparent)",
            }}
        >
            {check.kind === "rules"
                ? check.runs.map((r) => `• ${r}`).join("\n")
                : text}
        </pre>
    );
}

/** Its kind and what a run costs ("Script · Free · instant"). */
export function KindLine({ check }) {
    return (
        <span style={row({ gap: 8, flexWrap: "wrap" })}>
            <StatusBadge dot={false} size="xs" state="neutral">
                {CHECK_KIND[check.kind]}
            </StatusBadge>
            <Caption>
                {check.kind === "bot"
                    ? `${check.cost} · AI judges every time it runs`
                    : `${check.cost} · runs without AI`}
            </Caption>
        </span>
    );
}

/** Its inputs: name, what it is, its default. Never vanishes. */
export function Inputs({ check }) {
    const t = useDashTokens();
    return check.inputs.length ? (
        <div>
            {check.inputs.map(([k, what, def], i) => (
                <div
                    key={k}
                    className={`text-sm ${i ? `border-t ${t.hairline}` : ""}`}
                    style={{
                        display: "grid",
                        gridTemplateColumns: "96px minmax(0,1fr) auto",
                        gap: 12,
                        paddingTop: 8,
                        paddingBottom: 8,
                    }}
                >
                    <span className="font-mono text-xs">{k}</span>
                    <span>{what}</span>
                    <Caption>{def}</Caption>
                </div>
            ))}
        </div>
    ) : (
        <Caption>It takes no inputs.</Caption>
    );
}

export const kickerOf = (x) =>
    x.source === "yours"
        ? "Your check"
        : x.source === "package" && !isStarter(x)
          ? `From a package · ${x.pkg.id}`
          : "Built in · ships with Dash";

/** Settings › Workflow checks (marks 90–92, 97). */
export function useChecksPage({ s, go }) {
    const t = useDashTokens();
    const start = s && s.checksEmpty ? [] : CHECKS;
    const [checks, setChecks] = useState(start);
    const [sel, setSel] = useState(
        (s && s.checkSel) ||
            (s && s.checksEmpty ? null : "Ticket has a size and a label")
    );
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(null);
    const [query, setQuery] = useState("");
    const [ask, setAsk] = useState(null);
    const [status, setStatus] = useState(null);

    // The empty state: a new Dash, nothing of yours and no registry installs.
    const all =
        s && s.checksEmpty
            ? CHECKS.filter((x) => x.source !== "yours" && !x.came)
            : checks;
    const current = all.find((x) => x.name === sel) || null;
    const shownCheck = editing && draft ? draft : current;
    const dirty = !!(
        draft && JSON.stringify(draft) !== JSON.stringify(current)
    );

    const guard = (fn) => {
        if (!dirty) return fn();
        setAsk({
            title: "Discard unsaved changes?",
            message: "Your changes to this check haven't been saved.",
            confirmLabel: "Discard",
            danger: true,
            onConfirm: () => {
                setAsk(null);
                setDraft(null);
                setEditing(false);
                fn();
            },
        });
    };
    const pick = (name) =>
        guard(() => {
            setSel(name);
            setEditing(false);
            setDraft(null);
            setStatus(null);
        });
    const newCheck = () =>
        guard(() => go({ create: { making: "check", from: "settings" } }));

    /* ---- the list ---- */
    // The picked check stays in view in the list (as the app's list does).
    const listRef = useRef(null);
    useEffect(() => {
        const box = listRef.current;
        const el = box && box.querySelector('[data-picked="true"]');
        if (!box || !el) return;
        // Out of view, it comes to the middle (as a click on it scrolls).
        const top = el.offsetTop - box.offsetTop;
        if (
            top < box.scrollTop ||
            top + el.offsetHeight > box.scrollTop + box.clientHeight
        )
            box.scrollTop = top + el.offsetHeight / 2 - box.clientHeight / 2;
    }, [sel]);
    const q = query.trim().toLowerCase();
    const shown = all.filter(
        (x) =>
            !q ||
            x.name.toLowerCase().includes(q) ||
            x.what.toLowerCase().includes(q)
    );
    const list = (
        <div style={col({ gap: 0 })}>
            <div style={{ padding: "4px 14px 10px" }}>
                <SearchInput
                    placeholder="Search checks"
                    ariaLabel="Search checks"
                    value={query}
                    onChange={setQuery}
                />
            </div>
            {/* The list scrolls in its column, as the app's does, and keeps
                the picked check in view. */}
            <div
                ref={listRef}
                style={{
                    height: 584,
                    overflowY: "auto",
                    scrollbarWidth: "thin",
                }}
            >
                {GROUPS.map(([key, label]) => {
                    const items = shown.filter((x) => groupOf(x) === key);
                    return (
                        <div
                            key={key}
                            className="flex flex-col gap-px mb-2"
                            style={{ padding: "0 8px" }}
                        >
                            <div
                                className={`flex flex-row items-center gap-2 px-2 pt-2 pb-1 text-xs font-semibold uppercase tracking-wider ${t.muted}`}
                            >
                                <span className="flex-1 truncate">{label}</span>
                                <span className="font-medium tracking-normal">
                                    {items.length}
                                </span>
                            </div>
                            {items.map((x) => {
                                const picked =
                                    !!current && x.name === current.name;
                                const row1 = (
                                    <ListRow
                                        key={x.name}
                                        size="sm"
                                        icon={<CheckIcon />}
                                        title={x.name}
                                        meta={
                                            x.came ? (
                                                <Changed n="97">
                                                    {`came with ${x.came}`}
                                                </Changed>
                                            ) : isStarter(x) ? (
                                                usesOf(x)[1]
                                            ) : x.source === "package" ? (
                                                x.pkg.id
                                            ) : (
                                                CHECK_KIND[x.kind]
                                            )
                                        }
                                        ariaLabel={x.name}
                                        selected={picked}
                                        onClick={() => pick(x.name)}
                                        control={
                                            <span
                                                className={`text-xs whitespace-nowrap pr-2 ${t.muted}`}
                                            >
                                                {x.used.length
                                                    ? `In ${x.used.length}`
                                                    : "Not used"}
                                            </span>
                                        }
                                    />
                                );
                                return (
                                    <div
                                        key={x.name}
                                        data-picked={
                                            picked ? "true" : undefined
                                        }
                                    >
                                        {row1}
                                    </div>
                                );
                            })}
                            {!items.length ? (
                                <div style={{ padding: "4px 8px 8px" }}>
                                    <Caption block>
                                        {q
                                            ? "None match."
                                            : key === "yours"
                                              ? "None yet. + New check makes one from your words."
                                              : "None installed."}
                                    </Caption>
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </div>
        </div>
    );

    /* ---- the open check ---- */
    let detail;
    if (!shownCheck) {
        // The page's empty state: nothing of yours yet, nothing picked.
        detail = (
            <div
                style={{
                    ...col({ gap: 12, alignItems: "flex-start" }),
                    // The detail's own 20px top is already above it (the
                    // app's empty state sits 24px down the pane).
                    paddingTop: 4,
                    maxWidth: 560,
                }}
            >
                <CheckIcon large />
                <h2 className={`text-lg font-semibold ${t.text}`}>
                    No checks of yours yet
                </h2>
                <span className={`text-sm ${t.text}`}>
                    A check makes sure a step&apos;s work is right before the
                    job goes on: &quot;the ticket has a size&quot;, &quot;lint
                    passes&quot;, &quot;the summary is under five lines&quot;.
                    Keep checks here, then pick one on any workflow&apos;s check
                    step.
                </span>
                <Caption block>
                    Describe one in your own words and AI writes it once. You
                    read it before it&apos;s saved, and it runs without AI,
                    unless you ask a bot to judge each time. The checks from
                    packages and the built-in ones on the left are ready to use
                    now.
                </Caption>
                <Changed n="92">
                    <Button size="sm" onClick={newCheck}>
                        <Icon icon="plus" />
                        New check
                    </Button>
                </Changed>
            </div>
        );
    } else {
        const x = shownCheck;
        const mine = x.source === "yours";
        const pkgRows = x.pkg
            ? all.filter((y) => y.pkg && y.pkg.id === x.pkg.id)
            : [];
        const askDelete = () =>
            setAsk({
                title: `Delete "${x.name}"?`,
                message: x.used.length
                    ? `It's on ${plural(x.used.length, "workflow step")}: ${x.used
                          .map(([d, w, st]) => `${d} · ${w}, ${st}`)
                          .join(
                              "; "
                          )}. Those steps will have no check until you pick another.`
                    : "No workflow uses it. It leaves your checks.",
                confirmLabel: "Delete",
                danger: true,
                onConfirm: () => {
                    setAsk(null);
                    const rest = checks.filter((y) => y.name !== x.name);
                    setChecks(rest);
                    setSel(rest.length ? rest[0].name : null);
                    setDraft(null);
                    setEditing(false);
                },
            });
        const askUninstall = () =>
            setAsk({
                title: `Uninstall ${x.pkg.id}?`,
                message: `Its ${plural(pkgRows.length, "check")} leave your library. ${
                    pkgRows.some((y) => y.used.length)
                        ? `${RELEASE_NOTES} uses ${pkgRows
                              .filter((y) => y.used.length)
                              .map((y) => `"${y.name}"`)
                              .join(
                                  ", "
                              )}; that step will have no check until you pick another.`
                        : "No workflow uses them."
                }`,
                confirmLabel: "Uninstall",
                danger: true,
                onConfirm: () => {
                    setAsk(null);
                    const rest = checks.filter(
                        (y) => !(y.pkg && y.pkg.id === x.pkg.id)
                    );
                    setChecks(rest);
                    setSel(rest[0].name);
                },
            });
        detail = (
            <div style={col({ gap: 16 })}>
                <div style={row({ gap: 12 })}>
                    <CheckIcon large />
                    <div style={{ ...col({ gap: 4 }), flex: 1, minWidth: 0 }}>
                        <SectionLabel text={kickerOf(x)} />
                        {editing ? (
                            <InputText
                                ariaLabel="Name"
                                value={x.name}
                                onChange={(v) => setDraft({ ...x, name: v })}
                            />
                        ) : (
                            <span className="text-xl font-semibold">
                                {x.name}
                            </span>
                        )}
                        {!mine ? (
                            <Caption>
                                {isStarter(x)
                                    ? "Built in: read only. Use it on any step as it is, or Duplicate it to change it."
                                    : x.source === "package"
                                      ? "From a package: read only. Use it on any step as it is, or Duplicate it to change it."
                                      : "Built in: read only. Use it on any step and fill in its inputs there, or Duplicate it to change it."}
                            </Caption>
                        ) : null}
                    </div>
                    {editing ? null : (
                        // Duplicate any check, a package's or a built-in
                        // too: a copy of yours (John, 2026-12-20).
                        <ButtonIcon3
                            icon="clone"
                            variant="outline"
                            ariaLabel={`Duplicate ${x.name}`}
                            tooltip="Duplicate"
                            onClick={() => {}}
                        />
                    )}
                    {mine ? (
                        <MenuButton
                            title="Edit ▾"
                            items={[
                                [
                                    "Change with AI…",
                                    () =>
                                        guard(() =>
                                            go({
                                                create: {
                                                    making: "check",
                                                    from: "settings",
                                                    change: x.name,
                                                    way: "describe",
                                                },
                                            })
                                        ),
                                ],
                                [
                                    "Edit it yourself",
                                    () => {
                                        setEditing(true);
                                        setDraft(JSON.parse(JSON.stringify(x)));
                                    },
                                ],
                            ]}
                        />
                    ) : (
                        <Button2
                            size="sm"
                            title="Edit"
                            disabled
                            tooltip={
                                x.source === "package"
                                    ? "It comes from a package, so it can't be changed. Duplicate makes your own copy."
                                    : "It ships with Dash, so it can't be changed. Duplicate makes your own copy."
                            }
                        />
                    )}
                    <ButtonIcon3
                        icon="trash"
                        variant="outline"
                        ariaLabel="Delete check"
                        tooltip={
                            mine
                                ? "Delete check"
                                : x.source === "package"
                                  ? "Uninstall its package to remove it"
                                  : "Ships with Dash; it can't be deleted"
                        }
                        disabled={!mine}
                        onClick={askDelete}
                    />
                </div>
                {x.came ? (
                    <Changed n="97" block>
                        <AlertBanner
                            variant="info"
                            quiet
                            animate={false}
                            message={
                                mine
                                    ? `Came with ${x.came}, a workflow you installed from the registry on Dec 14. It's yours now: change it here, and ${x.came} uses your change from its next job.`
                                    : `Came with ${x.came}, a workflow you installed from the registry on Dec 14. Its package, ${x.pkg.id}, was installed with it.`
                            }
                        />
                    </Changed>
                ) : null}
                {status ? <Caption>{status}</Caption> : null}
                <Section title="What it checks" help={x.made || null}>
                    {editing ? (
                        <TextArea
                            ariaLabel="What it checks"
                            rows={2}
                            value={x.what}
                            onChange={(v) => setDraft({ ...x, what: v })}
                        />
                    ) : (
                        <span className={`text-sm ${t.text}`}>{x.what}</span>
                    )}
                </Section>
                <Section
                    title="How it runs"
                    help={
                        x.kind === "bot"
                            ? "A bot judges the work each time; it costs AI on every job."
                            : "Written once; Dash runs it the same way every time."
                    }
                >
                    <KindLine check={x} />
                    <Runs
                        check={x}
                        editable={editing && x.kind !== "bot"}
                        onChange={(runs) => setDraft({ ...x, runs })}
                    />
                </Section>
                <Section
                    title="Inputs"
                    help="Each step that uses it fills these in; these are the defaults."
                >
                    <Inputs check={x} />
                </Section>
                <Section title="Used in">
                    {x.used.length ? (
                        <div>
                            {x.used.map(([dash, wf, st], i) => (
                                <Line
                                    key={`${dash}-${st}`}
                                    first={!i}
                                    name={`${dash} · ${wf}`}
                                    note={st}
                                    action={
                                        <Button3
                                            size="sm"
                                            title="Open"
                                            ariaLabel={`Open ${wf}`}
                                            disabled={!!openBlocked(dash)}
                                            tooltip={
                                                openBlocked(dash) || undefined
                                            }
                                            onClick={() =>
                                                guard(() =>
                                                    go({
                                                        overlay: null,
                                                        dash,
                                                        screen: "workflow",
                                                    })
                                                )
                                            }
                                        />
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <Caption>
                            Not in a workflow yet. Pick it on any
                            workflow&apos;s check step.
                        </Caption>
                    )}
                </Section>
                {x.pkg ? (
                    <Section
                        title="Its package"
                        action={
                            <span style={row({ gap: 8 })}>
                                <Button2
                                    size="sm"
                                    title={
                                        x.pkg.where === "Ships with Dash"
                                            ? "Updates with Dash"
                                            : "Up to date"
                                    }
                                    disabled
                                    tooltip={
                                        x.pkg.where === "Ships with Dash"
                                            ? "A new Dash brings its new version"
                                            : "No newer version in the registry"
                                    }
                                />
                                <Button2
                                    size="sm"
                                    title="Uninstall package…"
                                    disabled={x.pkg.where === "Ships with Dash"}
                                    tooltip={
                                        x.pkg.where === "Ships with Dash"
                                            ? "Ships with Dash; it can't be uninstalled"
                                            : undefined
                                    }
                                    onClick={askUninstall}
                                />
                            </span>
                        }
                    >
                        <span className="text-sm">
                            <span className="font-mono">{x.pkg.id}</span>
                            <Caption>
                                {` · v${x.pkg.version} · ${x.pkg.where}${
                                    x.pkg.by ? ` · by ${x.pkg.by}` : ""
                                }${x.came ? ` · came with ${x.came}` : ""}`}
                            </Caption>
                        </span>
                        <div>
                            {pkgRows.map((y, i) => (
                                <Line
                                    key={y.name}
                                    first={!i}
                                    name={y.name}
                                    note={
                                        y.used.length
                                            ? `In ${y.used.length}`
                                            : "Not used"
                                    }
                                    action={
                                        y.name === x.name ? (
                                            <Caption>Open</Caption>
                                        ) : (
                                            <Button3
                                                size="sm"
                                                title="Open"
                                                ariaLabel={`Open ${y.name}`}
                                                onClick={() => pick(y.name)}
                                            />
                                        )
                                    }
                                />
                            ))}
                            {x.pkg.count > pkgRows.length ? (
                                <Caption block>
                                    {`and ${x.pkg.count - pkgRows.length} more in the list`}
                                </Caption>
                            ) : null}
                        </div>
                    </Section>
                ) : null}
            </div>
        );
    }

    // Laid out as the app's Settings pages (dash-core ManageLayout columns,
    // as the other Settings boards): the heading row (20px), then a 272px
    // list column (its search, then the groups) beside the flat detail.
    const body = (
        <Changed n="91" block>
            <div style={{ ...col({ gap: 0 }), margin: "-20px -24px" }}>
                <div
                    style={{
                        ...row({ justifyContent: "space-between" }),
                        padding: "20px 28px 14px",
                    }}
                >
                    <h2 className={`text-xl font-semibold ${t.text}`}>
                        Workflow checks
                    </h2>
                    <Changed n="92">
                        <Button size="sm" onClick={newCheck}>
                            <Icon icon="plus" />
                            New check
                        </Button>
                    </Changed>
                </div>
                <div style={row({ alignItems: "stretch", gap: 0 })}>
                    <div
                        className={`border-r ${t.hairline}`}
                        style={{ width: 340, flexShrink: 0 }}
                    >
                        {list}
                    </div>
                    <div
                        style={{
                            flex: 1,
                            minWidth: 0,
                            padding: "20px 28px 8px",
                        }}
                    >
                        {detail}
                    </div>
                </div>
            </div>
        </Changed>
    );
    const footer = (
        <SettingsModal.Footer note="Workflows use a saved change from their next job.">
            <Caption>
                {dirty ? "Unsaved changes" : "No unsaved changes"}
            </Caption>
            <Button2
                title="Discard"
                disabled={!editing}
                onClick={() => {
                    setDraft(null);
                    setEditing(false);
                }}
            />
            <Button
                title="Save"
                disabled={!dirty}
                onClick={() => {
                    setChecks(
                        checks.map((y) => (y.name === current.name ? draft : y))
                    );
                    setSel(draft.name);
                    setDraft(null);
                    setEditing(false);
                    setStatus("Saved.");
                }}
            />
        </SettingsModal.Footer>
    );
    const modals = ask ? (
        <ConfirmationModal
            isOpen
            setIsOpen={() => setAsk(null)}
            title={ask.title}
            message={ask.message}
            confirmLabel={ask.confirmLabel}
            variant="danger"
            onConfirm={ask.onConfirm}
            onCancel={() => setAsk(null)}
        />
    ) : null;
    return {
        body,
        footer,
        modals,
        guard,
        reset: () => {
            setEditing(false);
            setDraft(null);
        },
    };
}

/* ---- Workflow › a check step › Pick a check (marks 95, 96) ------------------ */

// A long list to read: softer than a title, with the rest quieter.
const SOFT = { color: "var(--text-2)" };
const QUIET = { color: "var(--text-3)" };
const LINE = { borderTop: "1px solid var(--hairline)" };

/**
 * The library, grouped by source, in a bot's panel (95). A click opens that
 * check's page; nothing is on the bot until Add check there. It takes the
 * height that's left in the panel, and scrolls.
 */
export function CheckPicker({ seen = null, onPick }) {
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const shown = CHECKS.filter((x) => !q || x.name.toLowerCase().includes(q));
    const meta = (x) =>
        [
            usesOf(x)[1],
            x.came
                ? `came with ${x.came}`
                : groupOf(x) === "package"
                  ? x.pkg.id
                  : null,
        ]
            .filter(Boolean)
            .join(" · ");
    return (
        <Changed n="95" fill>
            <div style={{ ...col({ gap: 8 }), flex: "1 0 auto" }}>
                <SearchInput
                    placeholder="Find a check"
                    ariaLabel="Find a check"
                    value={query}
                    onChange={setQuery}
                />
                <div
                    style={{
                        position: "relative",
                        flex: "1 0 auto",
                        minHeight: 268,
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            overflow: "auto",
                            // As the app's global thin scrollbar.
                            scrollbarWidth: "thin",
                            border: "1px solid var(--hairline-strong)",
                            borderRadius: "var(--r-lg)",
                        }}
                    >
                        {GROUPS.map(([key, label], at) => {
                            const items = shown.filter(
                                (x) => groupOf(x) === key
                            );
                            return (
                                <div key={key}>
                                    <div
                                        className="px-3 pt-3 pb-1.5"
                                        style={{
                                            ...row({
                                                justifyContent: "space-between",
                                            }),
                                            ...(at ? LINE : {}),
                                        }}
                                    >
                                        <SectionLabel text={label} />
                                        <span className="text-xs" style={QUIET}>
                                            {items.length}
                                        </span>
                                    </div>
                                    {items.map((x) => (
                                        <div key={x.name} style={LINE}>
                                            <ListRow
                                                className="rounded-none"
                                                size="sm"
                                                icon={
                                                    <FontAwesomeIcon
                                                        icon={usesOf(x)[0]}
                                                        className="h-3.5 w-3.5"
                                                        style={QUIET}
                                                    />
                                                }
                                                title={
                                                    <span style={SOFT}>
                                                        {x.name}
                                                    </span>
                                                }
                                                meta={
                                                    <span style={QUIET}>
                                                        {meta(x)}
                                                    </span>
                                                }
                                                ariaLabel={x.name}
                                                selected={x.name === seen}
                                                onClick={() => onPick(x)}
                                                control={
                                                    <span
                                                        className="flex items-center gap-3 pr-3 text-xs"
                                                        style={QUIET}
                                                    >
                                                        {x.kind === "bot"
                                                            ? "AI"
                                                            : "Free"}
                                                        <FontAwesomeIcon
                                                            icon="chevron-right"
                                                            className="h-3 w-3"
                                                        />
                                                    </span>
                                                }
                                            />
                                        </div>
                                    ))}
                                    {!items.length ? (
                                        <div className="px-3 py-2" style={LINE}>
                                            <Caption block>
                                                {q
                                                    ? "None match."
                                                    : "None yet."}
                                            </Caption>
                                        </div>
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </Changed>
    );
}

/* ---- Create › Making a check (marks 93, 94) ----------------------------------- */

const STARTERS = [
    "The plan lists the files it will change, each with a test",
    "The ticket is still open",
    "The summary is under five lines",
    "Have a bot judge if the reply sounds polite",
];

/** "For: Fix DASH bugs · step 4" (where the check lands). */
function ForPill({ text }) {
    const t = useDashTokens();
    return (
        <div>
            <span
                className={`border ${t.hairline} text-sm`}
                style={{
                    display: "inline-block",
                    borderRadius: 999,
                    padding: "4px 12px",
                }}
            >
                <span className={t.muted}>For: </span>
                <span className={`font-semibold ${t.text}`}>{text}</span>
            </span>
        </div>
    );
}

const forText = (s, c) =>
    c.from === "step"
        ? `${s.dash} — Fix DASH bugs, ${c.owner}'s checks`
        : c.change
          ? `changing "${c.change}"`
          : null;

/**
 * Making a check, in Create's middle: describe → review → saved. `ui`
 * carries Create's layout parts (BODY, EDGE, COLUMN) so it looks the same.
 */
function CheckDescribe({ s, c, set, draft, setDraft, ui, onBack, finish }) {
    const t = useDashTokens();
    const { BODY, EDGE, COLUMN } = ui;
    const where = forText(s, c);
    const made = MADE_CHECK;
    const [name, setName] = useState(made.name);

    if (c.way === "done") {
        return (
            <>
                <div style={BODY}>
                    <Changed n="94" block>
                        <div style={col({ gap: 16, ...COLUMN })}>
                            <span
                                className={`text-2xl font-semibold ${t.text}`}
                            >
                                {`${c.made} is saved`}
                            </span>
                            <span className={`text-sm ${t.text}`}>
                                {c.from === "step"
                                    ? `It's in ${c.owner}'s checks on Fix DASH bugs, and in Settings › Workflow checks for any other workflow.`
                                    : "It's in Settings › Workflow checks. Pick it on any workflow's check step."}
                            </span>
                        </div>
                    </Changed>
                </div>
                <div
                    style={{
                        ...EDGE,
                        padding: "12px 24px",
                        borderTop: "1px solid var(--hairline)",
                    }}
                >
                    <div style={row({ gap: 12, ...COLUMN })}>
                        <span style={{ flex: 1 }} />
                        <Button size="sm" title="Done" onClick={finish} />
                    </div>
                </div>
            </>
        );
    }

    if (c.way === "review") {
        const said = (c.asked && c.asked[0]) || MADE_ASK;
        return (
            <>
                <div style={BODY}>
                    <Changed n="94" block>
                        <div style={col({ gap: 16, ...COLUMN })}>
                            <div>
                                <Button3
                                    size="sm"
                                    title="← Back"
                                    onClick={() => set({ way: "describe" })}
                                />
                            </div>
                            {where ? <ForPill text={where} /> : null}
                            <ChatMessage role="you">{said}</ChatMessage>
                            {(c.asked || []).slice(1).map((m, i) => (
                                <ChatMessage key={i} role="you">
                                    {m}
                                </ChatMessage>
                            ))}
                            <ChatMessage label="Dash Lead">
                                Here&apos;s what it will run. It&apos;s a
                                script: it reads the plan in the handoff, so it
                                runs without AI and costs nothing. Read it, then
                                save it, or tell me what to change.
                            </ChatMessage>
                            <Card
                                variant="outline"
                                title="Here's what it will run"
                                padding="px-4 py-3"
                            >
                                <div
                                    className="grid gap-x-4 gap-y-3 text-sm"
                                    style={{
                                        gridTemplateColumns:
                                            "112px minmax(0,1fr)",
                                        alignItems: "start",
                                    }}
                                >
                                    <span className={`text-xs ${t.muted}`}>
                                        Name
                                    </span>
                                    <InputText
                                        ariaLabel="Check name"
                                        value={name}
                                        onChange={setName}
                                    />
                                    <span className={`text-xs ${t.muted}`}>
                                        Kind
                                    </span>
                                    <KindLine check={made} />
                                    <span className={`text-xs ${t.muted}`}>
                                        What it checks
                                    </span>
                                    <span className={t.text}>{made.what}</span>
                                    <span className={`text-xs ${t.muted}`}>
                                        What it runs
                                    </span>
                                    <Runs check={made} />
                                    <span className={`text-xs ${t.muted}`}>
                                        Inputs
                                    </span>
                                    <Inputs check={made} />
                                    <span className={`text-xs ${t.muted}`}>
                                        When it fails
                                    </span>
                                    <span className={t.text}>
                                        It says why, e.g. &quot;{made.fails}
                                        &quot;, and the step&apos;s If it fails
                                        decides what happens next.
                                    </span>
                                </div>
                            </Card>
                        </div>
                    </Changed>
                </div>
                <div style={EDGE}>
                    <div style={COLUMN}>
                        <ChatComposer
                            value={draft}
                            onChange={setDraft}
                            onSend={(v) => {
                                setDraft("");
                                set({ asked: [...(c.asked || [said]), v] });
                            }}
                            ariaLabel="Tell Dash Lead what to change"
                            placeholder="Change something, e.g. skip test files"
                            sendLabel="Rewrite"
                            hint={null}
                        />
                    </div>
                </div>
                <div
                    style={{
                        ...EDGE,
                        padding: "12px 24px",
                        borderTop: "1px solid var(--hairline)",
                    }}
                >
                    <div style={row({ gap: 12, ...COLUMN })}>
                        <span className={`text-sm ${t.muted}`}>
                            Saved to Settings › Workflow checks
                            {c.from === "step" ? " and put on the step" : ""}.
                        </span>
                        <span style={{ flex: 1 }} />
                        <Button
                            size="sm"
                            title="Save check"
                            disabled={!name.trim()}
                            onClick={() =>
                                set({ way: "done", made: name.trim() })
                            }
                        />
                    </div>
                </div>
            </>
        );
    }

    // Describe it (the start).
    return (
        <>
            <div style={BODY}>
                <Changed n="94" block>
                    <div style={col({ gap: 16, ...COLUMN })}>
                        <div>
                            <Button3
                                size="sm"
                                title="← Back"
                                onClick={onBack}
                            />
                        </div>
                        <span className={`text-2xl font-semibold ${t.text}`}>
                            What should the check make sure of?
                        </span>
                        {where ? <ForPill text={where} /> : null}
                        <span className={`text-sm ${t.muted}`}>
                            Say it in your own words, as you&apos;d tell a
                            reviewer. AI writes it once as rules, a script, a
                            read-only tool call or a command, which Dash runs
                            without AI, and you read it before it&apos;s saved.
                            Or ask for a bot to judge the work each time.
                        </span>
                        <div style={row({ flexWrap: "wrap", gap: 8 })}>
                            {STARTERS.map((x) => (
                                <Button2
                                    key={x}
                                    size="sm"
                                    title={x}
                                    onClick={() => {
                                        setDraft("");
                                        set({ way: "review", asked: [x] });
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </Changed>
            </div>
            <div style={EDGE}>
                <div style={COLUMN}>
                    <ChatComposer
                        value={draft}
                        onChange={setDraft}
                        onSend={(v) => {
                            setDraft("");
                            set({ way: "review", asked: [v] });
                        }}
                        ariaLabel="Describe the check"
                        placeholder="Reply"
                        sendLabel="Write it"
                        hint={null}
                    />
                </div>
            </div>
        </>
    );
}

/* ---- Create › Making a check › its ways (mark 98, John 2026-12-16) ---------- */

// Every way to make a check: AI is one of them, never the only one (John:
// "that wouldnt be good for the user to limit then to just AI created
// checks"). Lines follow the engine's KIND_INTRO.
const CHECK_WAYS = [
    {
        way: "command",
        title: "Run a command",
        sub: "One you already have, like npm test. Its output is kept as proof",
        icon: "terminal",
    },
    {
        way: "bot",
        title: "A bot's verdict",
        sub: "A bot reads the work each time and says pass or fail. Costs AI on every job",
        icon: "robot",
    },
    {
        way: "write",
        title: "Write it yourself",
        sub: "Rules, a script or a read-only tool call, in the checks editor",
        icon: "pen-to-square",
    },
    {
        way: "registry",
        title: "A check from the registry",
        sub: "Install a check package, then use its checks on any step",
        icon: "cloud-arrow-down",
    },
    {
        way: "copy",
        title: "Copy one you have",
        sub: "Start from one of your checks. The copy is its own check",
        icon: "copy",
    },
];

/** A labelled field, as the checks editor's PanelSection. */
function Field({ label, help = null, children }) {
    const t = useDashTokens();
    return (
        <div style={col({ gap: 6 })}>
            <span className={`text-sm font-medium ${t.text}`}>{label}</span>
            {children}
            {help ? <Caption>{help}</Caption> : null}
        </div>
    );
}

/** One way's screen: ← Back, title, Describe it instead, Save check. */
function CheckWayScreen({
    ui,
    title,
    intro,
    where,
    onBack,
    onDescribe,
    footer,
    children,
}) {
    const t = useDashTokens();
    const { BODY, EDGE, COLUMN } = ui;
    return (
        <>
            <div style={BODY}>
                <Changed n="98" block>
                    <div style={col({ gap: 16, ...COLUMN })}>
                        <div>
                            <Button3
                                size="sm"
                                title="← Back"
                                onClick={onBack}
                            />
                        </div>
                        <span className={`text-2xl font-semibold ${t.text}`}>
                            {title}
                        </span>
                        {where ? <ForPill text={where} /> : null}
                        <span className={`text-sm ${t.muted}`}>{intro}</span>
                        {children}
                    </div>
                </Changed>
            </div>
            <div
                style={{
                    ...EDGE,
                    padding: "12px 24px",
                    borderTop: "1px solid var(--hairline)",
                }}
            >
                <div style={row({ gap: 12, ...COLUMN })}>
                    <span className={`text-sm ${t.muted}`}>
                        Rather describe it?
                    </span>
                    <Button3
                        size="sm"
                        title="Describe it instead"
                        onClick={onDescribe}
                    />
                    <span style={{ flex: 1 }} />
                    {footer}
                </div>
            </div>
        </>
    );
}

const NAME_HELP = 'What the step shows, e.g. "Tests pass".';

function CommandWay({ ui, where, back, describe, save }) {
    const [name, setName] = useState("Tests pass");
    const [cmd, setCmd] = useState("npm test");
    const [limit, setLimit] = useState("600");
    const [pass, setPass] = useState("exit0");
    const [text, setText] = useState("");
    const t = useDashTokens();
    return (
        <CheckWayScreen
            ui={ui}
            title="Run a command"
            intro="Run a command you already have. Its output is kept as proof; force push and publish stay blocked. It runs without AI."
            where={where}
            onBack={back}
            onDescribe={describe}
            footer={
                <Button
                    size="sm"
                    title="Save check"
                    disabled={!name.trim() || !cmd.trim()}
                    onClick={() => save(name.trim())}
                />
            }
        >
            <Field label="Name" help={NAME_HELP}>
                <InputText ariaLabel="Name" value={name} onChange={setName} />
            </Field>
            <Field label="Command">
                <InputText
                    ariaLabel="Command"
                    value={cmd}
                    onChange={setCmd}
                    inputClassName="font-mono"
                />
            </Field>
            <div style={row({ gap: 8, alignItems: "flex-start" })}>
                <div style={{ flex: 1 }}>
                    <Field label="Runs in">
                        <SelectInput
                            ariaLabel="Runs in"
                            value="here"
                            options={[
                                {
                                    value: "here",
                                    label: "The job's workspace (the bot's first folder)",
                                },
                            ]}
                            onChange={() => {}}
                        />
                    </Field>
                </div>
                <div style={{ width: 128 }}>
                    <Field label="Time limit">
                        <SelectInput
                            ariaLabel="Time limit"
                            value={limit}
                            onChange={setLimit}
                            options={[
                                { value: "120", label: "2 min" },
                                { value: "600", label: "10 min" },
                                { value: "1800", label: "30 min" },
                                { value: "3600", label: "1 hour" },
                            ]}
                        />
                    </Field>
                </div>
            </div>
            <Field label="Passes when">
                <RadioGroup
                    value={pass}
                    onChange={setPass}
                    options={[
                        {
                            value: "exit0",
                            label: "It finishes without an error (exit code 0)",
                        },
                        { value: "contains", label: "Its output contains…" },
                        { value: "matches", label: "Its output matches…" },
                    ]}
                />
                {pass !== "exit0" ? (
                    <InputText
                        ariaLabel="What its output has"
                        value={text}
                        onChange={setText}
                        placeholder={
                            pass === "contains" ? "All tests passed" : "^ok"
                        }
                    />
                ) : null}
            </Field>
            <Field label="Reading it in your command">
                <pre
                    className={`border ${t.hairline} text-xs font-mono ${t.muted}`}
                    style={{
                        margin: 0,
                        padding: 12,
                        borderRadius: 8,
                        whiteSpace: "pre-wrap",
                    }}
                >
                    {`const input = JSON.parse(fs.readFileSync(\n  process.env.DASH_INPUT, "utf8"));\n// Print {"reason", "details"} as JSON to\n// add them to the proof.`}
                </pre>
            </Field>
        </CheckWayScreen>
    );
}

const RULES = [
    ["required", "Has a value", "input.answer is filled in", true],
    ["equals", "Matches", "input.answer equals one of S, M, L", true],
    ["words", "Length", "Between 0 and 200 words", false],
];

function WriteWay({ ui, where, back, describe, save }) {
    const t = useDashTokens();
    const [kind, setKind] = useState("rules");
    const [name, setName] = useState("Ticket has a size");
    const [what, setWhat] = useState(
        "The ticket Triage hands on has a size: S, M or L."
    );
    const [rules, setRules] = useState(RULES.map((r) => r[3]));
    const [script, setScript] = useState(
        [
            "export default function check({ input }) {",
            "  const size = input.answer?.size;",
            '  return ["S", "M", "L"].includes(size)',
            "    ? pass(`Size ${size}`)",
            '    : fail("The ticket has no size");',
            "}",
        ].join("\n")
    );
    return (
        <CheckWayScreen
            ui={ui}
            title="Write it yourself"
            intro="Pick its kind and fill it in. Each runs without AI: rules pass or fail on their own, a script is a short function, and a tool call asks a provider a read-only question."
            where={where}
            onBack={back}
            onDescribe={describe}
            footer={
                <Button
                    size="sm"
                    title="Save check"
                    disabled={!name.trim()}
                    onClick={() => save(name.trim())}
                />
            }
        >
            <Field label="Name" help={NAME_HELP}>
                <InputText ariaLabel="Name" value={name} onChange={setName} />
            </Field>
            <Field
                label="What it checks"
                help="In plain words; Settings and the step show it."
            >
                <TextArea
                    ariaLabel="What it checks"
                    rows={2}
                    value={what}
                    onChange={setWhat}
                />
            </Field>
            <Field label="Kind">
                <SegmentedControl
                    ariaLabel="Kind"
                    size="sm"
                    value={kind}
                    onChange={setKind}
                    options={[
                        { value: "rules", label: "Rules" },
                        { value: "script", label: "Script" },
                        { value: "tool", label: "Tool call" },
                    ]}
                />
            </Field>
            {kind === "rules" ? (
                // The app's own rules editor (CheckKindEditor): a section
                // with a rule above it, each rule a box whose words are a
                // button that opens its settings.
                <div
                    className={`flex flex-col gap-1 pt-3 border-t ${t.hairline}`}
                >
                    <span
                        className={`text-xs font-semibold uppercase tracking-wide ${t.muted}`}
                    >
                        Passes when
                    </span>
                    <div className={`text-sm ${t.text}`}>
                        <div className="flex flex-col gap-2">
                            {RULES.map(([key, label, help], i) => (
                                <div
                                    key={key}
                                    className={`flex flex-col gap-2 p-3 rounded-md border ${t.hairline}`}
                                >
                                    <div className="flex flex-row items-start gap-2">
                                        <Checkbox
                                            ariaLabel={label}
                                            checked={rules[i]}
                                            onChange={(on) =>
                                                setRules(
                                                    rules.map((x, n) =>
                                                        n === i ? on : x
                                                    )
                                                )
                                            }
                                        />
                                        <button
                                            type="button"
                                            className="flex-1 min-w-0 text-left flex flex-col"
                                        >
                                            <span
                                                className={`text-sm font-semibold ${t.text}`}
                                            >
                                                {label}
                                            </span>
                                            <span
                                                className={`text-xs ${t.muted}`}
                                            >
                                                {help}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <SelectInput
                                ariaLabel="Add a rule"
                                placeholder="+ Add a rule"
                                value=""
                                onChange={() => {}}
                                options={[
                                    "Has a value",
                                    "Length",
                                    "Short enough",
                                    "No banned words",
                                    "All links work",
                                    "Every item is used",
                                    "Matches",
                                    "Totals add up",
                                    "Nothing used twice",
                                ].map((x) => ({ value: x, label: x }))}
                            />
                        </div>
                    </div>
                </div>
            ) : null}
            {kind === "script" ? (
                <Field
                    label="Script"
                    help="It gets the work as input.answer. No internet, no files, no AI when it runs."
                >
                    <TextArea
                        ariaLabel="Script"
                        rows={8}
                        value={script}
                        onChange={setScript}
                        className="font-mono"
                    />
                </Field>
            ) : null}
            {kind === "tool" ? (
                <>
                    <div style={row({ gap: 12 })}>
                        <div style={{ flex: 1 }}>
                            <Field label="Provider">
                                <SelectInput
                                    ariaLabel="Provider"
                                    value="jira"
                                    onChange={() => {}}
                                    options={[
                                        { value: "jira", label: "Jira" },
                                        { value: "github", label: "GitHub" },
                                    ]}
                                />
                            </Field>
                        </div>
                        <div style={{ flex: 1 }}>
                            <Field label="Tool · read-only">
                                <SelectInput
                                    ariaLabel="Tool"
                                    value="getIssue"
                                    onChange={() => {}}
                                    options={[
                                        {
                                            value: "getIssue",
                                            label: "getIssue",
                                        },
                                        { value: "search", label: "search" },
                                    ]}
                                />
                            </Field>
                        </div>
                    </div>
                    <Field label="Asked with">
                        <div style={row({ gap: 8 })}>
                            <span
                                className={`text-xs font-mono ${t.muted}`}
                                style={{ width: 112 }}
                            >
                                issueKey
                            </span>
                            <div style={{ flex: 1 }}>
                                <InputText
                                    ariaLabel="issueKey"
                                    value="input.ticket"
                                    onChange={() => {}}
                                    inputClassName="font-mono"
                                />
                            </div>
                        </div>
                    </Field>
                    <Field label="Passes when">
                        <div style={row({ gap: 8 })}>
                            <div style={{ flex: 1 }}>
                                <InputText
                                    ariaLabel="Answer field"
                                    value="fields.size"
                                    onChange={() => {}}
                                    inputClassName="font-mono"
                                />
                            </div>
                            <Caption>equals</Caption>
                            <div style={{ flex: 1 }}>
                                <InputText
                                    ariaLabel="Value"
                                    value="input.size"
                                    onChange={() => {}}
                                    inputClassName="font-mono"
                                />
                            </div>
                        </div>
                    </Field>
                </>
            ) : null}
        </CheckWayScreen>
    );
}

function BotWay({ ui, where, back, describe, save }) {
    const [name, setName] = useState("Reply sounds polite");
    const [bot, setBot] = useState("Reviewer");
    const [judge, setJudge] = useState(
        "Does the reply sound polite and answer the customer's question? Fail it if it's curt or misses the question."
    );
    return (
        <CheckWayScreen
            ui={ui}
            title="A bot's verdict"
            intro="A bot reads the work every time and says pass or fail, with what to fix. When it isn't sure, it asks you. It costs AI on every job."
            where={where}
            onBack={back}
            onDescribe={describe}
            footer={
                <Button
                    size="sm"
                    title="Save check"
                    disabled={!name.trim() || !judge.trim()}
                    onClick={() => save(name.trim())}
                />
            }
        >
            <Field label="Name" help={NAME_HELP}>
                <InputText ariaLabel="Name" value={name} onChange={setName} />
            </Field>
            <Field
                label="Which bot judges"
                help="Any of your bots, never the bot whose work it checks. A step can pick another."
            >
                <SelectInput
                    ariaLabel="Which bot judges"
                    value={bot}
                    onChange={setBot}
                    options={["Reviewer", "Plan Reviewer", "Tester"].map(
                        (b) => ({
                            value: b,
                            label: b,
                        })
                    )}
                />
            </Field>
            <Field label="What it judges" help="Told to the bot with the work.">
                <TextArea
                    ariaLabel="What it judges"
                    rows={4}
                    value={judge}
                    onChange={setJudge}
                />
            </Field>
            <KindLine check={{ kind: "bot", cost: "AI · ~$0.05 a run" }} />
        </CheckWayScreen>
    );
}

const REG_PACKAGES = [
    [
        "@registry/changelog-has-an-entry",
        "Changelog has an entry",
        "v1.2.0 · by trops",
    ],
    [
        "@registry/jira-checks",
        "Ticket is open, Ticket has an assignee, Sprint is set",
        "v0.9.1 · by trops",
    ],
    [
        "@registry/docs-checks",
        "Links work, Every page has a title",
        "v2.0.0 · by dash",
    ],
];

function ListWay({ ui, where, back, describe, save, way }) {
    const rows =
        way === "registry"
            ? REG_PACKAGES
            : CHECKS.filter((x) => x.source === "yours").map((x) => [
                  x.name,
                  x.what,
                  CHECK_KIND[x.kind],
              ]);
    return (
        <CheckWayScreen
            ui={ui}
            title={
                way === "registry"
                    ? "A check from the registry"
                    : "Copy one you have"
            }
            intro={
                way === "registry"
                    ? "A package brings ready-made checks that run without AI. They show under From packages; fill in their inputs on each step."
                    : "The copy is its own check under Your checks: changing one never changes the other."
            }
            where={where}
            onBack={back}
            onDescribe={describe}
            footer={null}
        >
            <SearchInput
                placeholder={
                    way === "registry"
                        ? "Search check packages"
                        : "Search your checks"
                }
                ariaLabel="Search"
            />
            <Card variant="outline" padding="p-2">
                {rows.map(([n, meta, tag]) => (
                    <ListRow
                        key={n}
                        title={
                            way === "registry" ? (
                                <span className="font-mono">{n}</span>
                            ) : (
                                n
                            )
                        }
                        meta={`${meta} · ${tag}`}
                        control={
                            <Button2
                                size="sm"
                                title={way === "registry" ? "Install" : "Copy"}
                                ariaLabel={`${way === "registry" ? "Install" : "Copy"} ${n}`}
                                onClick={() =>
                                    save(way === "registry" ? n : `${n} (copy)`)
                                }
                            />
                        }
                    />
                ))}
            </Card>
        </CheckWayScreen>
    );
}

/**
 * Making a check, in Create's middle (marks 94, 98): its ways first, then
 * the way's screen; each ends in Save check and the saved screen.
 */
export function CheckMaking(props) {
    const { s, c, set, ui, onBack } = props;
    const t = useDashTokens();
    const where = forText(s, c);
    const toWays = () => set({ way: null });
    const describe = () => set({ way: "describe" });
    const save = (made) => set({ way: "done", made });
    if (c.way === "describe" || c.way === "review" || c.way === "done")
        return <CheckDescribe {...props} onBack={toWays} />;
    const common = { ui, where, back: toWays, describe, save };
    if (c.way === "command") return <CommandWay {...common} />;
    if (c.way === "write") return <WriteWay {...common} />;
    if (c.way === "bot") return <BotWay {...common} />;
    if (c.way === "registry" || c.way === "copy")
        return <ListWay {...common} way={c.way} />;
    // The ways (as MakeWays.WaysChooser).
    const { BODY, COLUMN } = ui;
    return (
        <div style={BODY}>
            <Changed n="98" block>
                <div style={col({ gap: 16, ...COLUMN })}>
                    <div>
                        <Button3 size="sm" title="← Back" onClick={onBack} />
                    </div>
                    <span className={`text-2xl font-semibold ${t.text}`}>
                        How do you want to make the check?
                    </span>
                    {where ? <ForPill text={where} /> : null}
                    <SelectableCard
                        align="start"
                        icon={
                            <FontAwesomeIcon
                                icon="wand-magic-sparkles"
                                className="h-5 w-5"
                            />
                        }
                        label={
                            <span style={row({ gap: 8 })}>
                                Describe it
                                <StatusBadge state="info" label="Easiest" />
                            </span>
                        }
                        description="Say it in your own words. AI writes it once as rules, a script, a tool call or a command, and you read it before it's saved. It runs without AI."
                        onSelect={describe}
                    />
                    <span className={`text-xs ${t.muted}`}>Or make it</span>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gridAutoRows: "1fr",
                            gap: 12,
                        }}
                    >
                        {CHECK_WAYS.map((w) => (
                            <SelectableCard
                                key={w.way}
                                align="start"
                                className="h-full"
                                icon={
                                    <FontAwesomeIcon
                                        icon={w.icon}
                                        className="h-4 w-4"
                                    />
                                }
                                label={w.title}
                                description={w.sub}
                                onSelect={() => set({ way: w.way })}
                            />
                        ))}
                    </div>
                </div>
            </Changed>
        </div>
    );
}
