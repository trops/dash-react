import React, { useState } from "react";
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
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { MenuButton } from "./AppSkills";
import { Changed, Icon, col, openBlocked, row } from "./Frame";

/**
 * DASH-350 (John, 2026-12-16): workflow checks are a library, like bots,
 * widgets and themes. Marks:
 *   81 Settings › What you build › Workflow checks, after Themes.
 *   82 The page: a grouped list (Your checks · From packages · Built in)
 *      beside one check's flat detail (What it checks, How it runs, Inputs,
 *      Used in; Edit ▾ and Delete). Every group and section is always
 *      there; an empty one says so.
 *   83 + New check opens the Create window at Making a check.
 *   84 Create › Check, the sixth kind.
 *   85 Making a check: describe it, read what AI wrote ("Here's what it will
 *      run"), Save check. It lands in the library (and on the step it was
 *      made for).
 *   86 Workflow › a check step › Pick a check lists the library, grouped by
 *      source (change to the approved DASH-337 board).
 *   87 + Make a new check… (the list's last row) opens Create at Making a
 *      check; the check lands on the step.
 *   88 A workflow from the registry brings its checks: they show under Your
 *      checks or From packages with "came with <workflow>".
 *
 * The kinds are the engine's (dash-core Flows/CheckKindEditor.js KINDS):
 * Rules, Script, Tool call and Command run without AI; A bot's verdict is a
 * bot judging each time. Package checks are @trops/dash-check's (they ship
 * with Dash) or a registry package's.
 */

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
    cost: "Free · no AI",
    ...o,
});

const DASH_CHECK = {
    id: "@trops/dash-check",
    version: "0.4.0",
    where: "Ships with Dash",
    count: 14,
};
const RELEASE_CHECKS = {
    id: "@registry/release-checks",
    version: "1.2.0",
    where: "From the registry",
    by: "trops",
    count: 2,
};
const RELEASE_NOTES = "Release notes";

/** Every check on this Mac (the map's workflows use these). */
export const CHECKS = [
    yours({
        name: "Ticket has a size and a label",
        kind: "rules",
        what: "The ticket Triage hands on has a size (S, M or L) and exactly one of the labels you allow.",
        runs: [
            "handoff.size is one of S, M, L",
            "handoff.labels has exactly one of {labels}",
        ],
        cost: "Free · instant rule",
        inputs: [
            ["labels", "The labels a ticket may have", "bug, feature, chore"],
        ],
        used: [["Code Factory", "Fix DASH bugs", "step 2, after Triage"]],
        made: "You described it in Create on Dec 9.",
    }),
    yours({
        name: "Lint passes",
        kind: "command",
        what: "The repo's lint finds no problems in the change.",
        runs: ["npm run lint"],
        cost: "No AI cost · ~1 min",
        used: [["Code Factory", "Fix DASH bugs", "step 6, after Coder"]],
        made: "You wrote it on a bot's Checks on Nov 27.",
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
            "export default async function check({ handoff, ctx }) {",
            '  const prs = await ctx.tool("github.mergedSince", { tag: handoff.lastTag });',
            "  const missing = prs.filter((p) => !handoff.notes.includes(`#${p.number}`));",
            "  return missing.length",
            '    ? fail(`No line for ${missing.map((p) => `#${p.number}`).join(", ")}`)',
            "    : pass(`${prs.length} PRs, each in the notes`);",
            "}",
        ],
        cost: "Free · ~2 s · read-only",
        used: [[RELEASE_NOTES, "Weekly release notes", "step 3, after Writer"]],
        came: RELEASE_NOTES,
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
        used: [["Code Factory", "Fix DASH bugs", "step 8, after Reviewer"]],
        made: "You set it on a bot's Checks on Nov 30.",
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
        name: "Only the planned files changed",
        kind: "package",
        pkg: DASH_CHECK,
        what: "The change touches only the files the plan named.",
        runs: ["git.changesMatchPlan()"],
        cost: "Free · no AI",
        used: [["Code Factory", "Fix DASH bugs", "step 5, after Coder"]],
    }),
    fromPkg({
        name: "Changed source has tests",
        kind: "package",
        pkg: DASH_CHECK,
        what: "Every source file the change touches has a test that changed with it.",
        runs: ["git.sourceHasTests({ ignore })"],
        cost: "Free · no AI",
        inputs: [["ignore", "Files that need no test", "docs/**, *.md"]],
    }),
    fromPkg({
        name: "The PR has the latest base",
        kind: "package",
        pkg: DASH_CHECK,
        what: "The pull request is up to date with its base branch, for repos that require it before merging.",
        runs: ["github.upToDate()"],
        cost: "Free · no AI",
    }),
    fromPkg({
        name: "Changelog has an entry",
        kind: "package",
        pkg: RELEASE_CHECKS,
        what: "CHANGELOG.md has a section for the version being released.",
        runs: ["release.changelogHas({ version })"],
        cost: "Free · no AI",
        inputs: [["version", "Which version", "the handoff's version"]],
        used: [[RELEASE_NOTES, "Weekly release notes", "step 4, after Writer"]],
        came: RELEASE_NOTES,
    }),
    fromPkg({
        name: "Version was bumped",
        kind: "package",
        pkg: RELEASE_CHECKS,
        what: "package.json's version is higher than the last release's tag.",
        runs: ["release.versionBumped()"],
        cost: "Free · no AI",
        came: RELEASE_NOTES,
    }),
    builtIn({
        name: "The handoff has these keys",
        what: "The bot's handoff has each key you list, not empty.",
        runs: ["handoff-has {keys}"],
        inputs: [
            ["keys", "Keys it must have", "none yet: the step lists them"],
        ],
        used: [["Code Factory", "Fix DASH bugs", "step 4, after Planner"]],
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

/** What AI writes for the map's example description (marks 85, 87). */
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

const kickerOf = (x) =>
    x.source === "yours"
        ? "Your check"
        : x.source === "package"
          ? `From a package · ${x.pkg.id}`
          : "Built in · ships with Dash";

/** Settings › Workflow checks (marks 81–83, 88). */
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
    const q = query.trim().toLowerCase();
    const shown = all.filter(
        (x) =>
            !q ||
            x.name.toLowerCase().includes(q) ||
            x.what.toLowerCase().includes(q)
    );
    const list = (
        <div style={col({ gap: 8 })}>
            <SearchInput
                placeholder="Search checks"
                ariaLabel="Search checks"
                value={query}
                onChange={setQuery}
            />
            {GROUPS.map(([key, label]) => {
                const items = shown.filter((x) => x.source === key);
                return (
                    <div key={key} style={col({ gap: 0 })}>
                        <div
                            style={{
                                ...row({ justifyContent: "space-between" }),
                                padding: "8px 8px 4px",
                            }}
                        >
                            <SectionLabel text={label} />
                            <Caption>{items.length}</Caption>
                        </div>
                        {items.map((x) => {
                            const row1 = (
                                <ListRow
                                    key={x.name}
                                    size="sm"
                                    leading={<CheckIcon />}
                                    title={x.name}
                                    meta={
                                        x.came
                                            ? `came with ${x.came}`
                                            : x.source === "package"
                                              ? x.pkg.id
                                              : CHECK_KIND[x.kind]
                                    }
                                    ariaLabel={x.name}
                                    selected={
                                        !!current && x.name === current.name
                                    }
                                    onClick={() => pick(x.name)}
                                    control={
                                        <Caption>
                                            {x.used.length
                                                ? `In ${x.used.length}`
                                                : "Not used"}
                                        </Caption>
                                    }
                                />
                            );
                            return x.came ? (
                                <Changed key={x.name} n="88" block inside>
                                    {row1}
                                </Changed>
                            ) : (
                                row1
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
    );

    /* ---- the open check ---- */
    let detail;
    if (!shownCheck) {
        // The page's empty state: nothing of yours yet, nothing picked.
        detail = (
            <div
                style={{
                    ...col({ gap: 12, alignItems: "flex-start" }),
                    paddingTop: 24,
                    maxWidth: 520,
                }}
            >
                <CheckIcon large />
                <SubHeading3 title="No checks of yours yet" padding={false} />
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
                <Changed n="83">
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
                                {x.source === "package"
                                    ? "From a package: read only. Use it on any step and fill in its inputs there."
                                    : "Built in: read only. Use it on any step and fill in its inputs there."}
                            </Caption>
                        ) : null}
                    </div>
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
                                    ? "It comes from a package, so it can't be changed. + New check makes your own."
                                    : "It ships with Dash, so it can't be changed. + New check makes your own."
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
                    <Changed n="88" block>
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

    const body = (
        <Changed n="82" block>
            <div style={col({ gap: 16 })}>
                <div style={row({ justifyContent: "space-between" })}>
                    <SubHeading
                        as="h1"
                        title="Workflow checks"
                        padding={false}
                    />
                    <Changed n="83">
                        <Button size="sm" onClick={newCheck}>
                            <Icon icon="plus" />
                            New check
                        </Button>
                    </Changed>
                </div>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "272px minmax(0,1fr)",
                        gap: 24,
                    }}
                >
                    {list}
                    <div
                        className={`border-l ${t.hairline}`}
                        style={{ paddingLeft: 24 }}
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

/* ---- Workflow › a check step › Pick a check (marks 86, 87) ------------------ */

/**
 * The library, grouped by source, in a step's panel. Picking one puts it
 * on the step; the last row makes a new one in the Create window.
 */
export function CheckPicker({ picked, onPick, onMake, extra = null }) {
    const t = useDashTokens();
    const [query, setQuery] = useState("");
    const lib = extra ? [extra, ...CHECKS] : CHECKS;
    const q = query.trim().toLowerCase();
    const shown = lib.filter((x) => !q || x.name.toLowerCase().includes(q));
    const cur = lib.find((x) => x.name === picked) || null;
    return (
        <div style={col({ gap: 12 })}>
            <Changed n="86" block>
                <div style={col({ gap: 8 })}>
                    <SearchInput
                        placeholder="Find a check"
                        ariaLabel="Find a check"
                        value={query}
                        onChange={setQuery}
                    />
                    <Card variant="outline" padding="p-1">
                        <div style={{ maxHeight: 268, overflow: "auto" }}>
                            {GROUPS.map(([key, label]) => {
                                const items = shown.filter(
                                    (x) => x.source === key
                                );
                                return (
                                    <div key={key}>
                                        <div
                                            style={{
                                                ...row({
                                                    justifyContent:
                                                        "space-between",
                                                }),
                                                padding: "8px 8px 2px",
                                            }}
                                        >
                                            <SectionLabel text={label} />
                                            <Caption>{items.length}</Caption>
                                        </div>
                                        {items.map((x) => (
                                            <ListRow
                                                key={x.name}
                                                size="sm"
                                                title={x.name}
                                                meta={
                                                    x === extra
                                                        ? "Just made"
                                                        : x.came
                                                          ? `came with ${x.came}`
                                                          : CHECK_KIND[x.kind]
                                                }
                                                selected={x.name === picked}
                                                onClick={() => onPick(x.name)}
                                            />
                                        ))}
                                        {!items.length ? (
                                            <div
                                                style={{
                                                    padding: "2px 8px 6px",
                                                }}
                                            >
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
                        <div
                            className={`border-t ${t.hairline}`}
                            style={{ paddingTop: 4, marginTop: 4 }}
                        >
                            <Changed n="87" block inside>
                                <ListRow
                                    size="sm"
                                    leading={<Icon icon="plus" />}
                                    title="Make a new check…"
                                    meta="Describe it; AI writes it in Create"
                                    onClick={onMake}
                                />
                            </Changed>
                        </div>
                    </Card>
                </div>
            </Changed>
            {cur ? (
                <div style={col({ gap: 8 })}>
                    <span className={`text-sm ${t.text}`}>{cur.what}</span>
                    <KindLine check={cur} />
                    {cur.inputs.map(([k, what, def]) => (
                        <div key={k} style={col({ gap: 4 })}>
                            <span className={`text-xs font-semibold ${t.text}`}>
                                {what}
                            </span>
                            <InputText
                                ariaLabel={what}
                                value={def}
                                onChange={() => {}}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <Caption block>
                    Pick one above. A check runs on this step&apos;s work before
                    the job goes on.
                </Caption>
            )}
        </div>
    );
}

/* ---- Create › Making a check (marks 84, 85) ----------------------------------- */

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
        ? `${s.dash} — Fix DASH bugs, step ${(c.step || 0) + 1}`
        : c.change
          ? `changing "${c.change}"`
          : null;

/**
 * Making a check, in Create's middle: describe → review → saved. `ui`
 * carries Create's layout parts (BODY, EDGE, COLUMN) so it looks the same.
 */
export function CheckMaking({
    s,
    c,
    set,
    draft,
    setDraft,
    ui,
    onBack,
    finish,
}) {
    const t = useDashTokens();
    const { BODY, EDGE, COLUMN } = ui;
    const where = forText(s, c);
    const made = MADE_CHECK;
    const [name, setName] = useState(made.name);

    if (c.way === "done") {
        return (
            <>
                <div style={BODY}>
                    <Changed n="85" block>
                        <div style={col({ gap: 16, ...COLUMN })}>
                            <span
                                className={`text-2xl font-semibold ${t.text}`}
                            >
                                {`${c.made} is saved`}
                            </span>
                            <span className={`text-sm ${t.text}`}>
                                {c.from === "step"
                                    ? `It's on step ${(c.step || 0) + 1} of Fix DASH bugs, and in Settings › Workflow checks for any other workflow.`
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
                    <Changed n="85" block>
                        <div style={col({ gap: 16, ...COLUMN })}>
                            <div>
                                <Button3
                                    size="sm"
                                    title="← Back"
                                    onClick={() => set({ way: null })}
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
                <Changed n="85" block>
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
