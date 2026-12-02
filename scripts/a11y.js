#!/usr/bin/env node
/**
 * Storybook accessibility check with a baseline (DASH-195).
 *
 * .storybook/test-runner.js runs axe on every story, in the dark and the light
 * frame, and writes __a11y__/<storyId>.json (a node count per rule). This
 * script reads those files and compares them with scripts/a11y-baseline.json,
 * the failures that were already there: { storyId: { mode: { rule: count } } }.
 * Only NEW failures fail: a count above its baseline, or a story/mode/rule
 * that isn't in the baseline at all. A result file lacking a dark or light
 * result is an error.
 *
 * A story that fails to render fails the check (DASH-219). test-storybook
 * writes its Jest report to __a11y__/report.json (--json --outputFile); every
 * failed non-fixture test fails this script (exit 1), naming the story and
 * why it failed. There is no known-broken list: a broken story always fails
 * (the Algolia stories render offline through MockAlgolia in src/Mock). A
 * missing or unreadable report is an error too.
 *
 *   npm run check:a11y                 # build, test, check (ci.sh runs this)
 *   node scripts/a11y.js               # check the results already in __a11y__/
 *   node scripts/a11y.js --update      # lower the baseline after you FIX problems
 *   node scripts/a11y.js --check-base origin/main
 *                                      # fail if the committed baseline rose
 *                                      # vs that ref (ci.sh runs this)
 *   npm run check:a11y:fixture         # proves the check still catches dark-on-dark
 *
 * The baseline only goes down, like scripts/eslint-baseline.json (DASH-189).
 * `--update` refuses to write a count that rose, or a new story/mode/rule.
 * `--allow-raise` writes them anyway: it's for a person who has decided to,
 * never for a bot or the Code Factory.
 *
 * The fixture stories (ids starting a11y-fixtures-) fail on purpose. They are
 * left out of the comparison and the baseline, and a baseline that lists one
 * is an error. `--fixture` exits 1 when color-contrast shows in both modes AND
 * the report shows the broken fixture (A11y Fixtures/Broken, which throws on
 * render) failed (the check works), and 2 when either is missing (the check
 * is broken).
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

// A11Y_ROOT lets the tests point the results and the static build elsewhere.
const ROOT = process.env.A11Y_ROOT || path.resolve(__dirname, "..");
const BASELINE = path.join(__dirname, "a11y-baseline.json");
const BASELINE_PATH = "scripts/a11y-baseline.json";
const RESULTS_DIR = path.join(ROOT, "__a11y__");
const STORYBOOK_INDEX = path.join(ROOT, "storybook-static", "index.json");

/** The axe rules the test runner checks: text contrast, names, heading order. */
const RULES = [
    "color-contrast",
    "button-name",
    "input-button-name",
    "label",
    "select-name",
    "heading-order",
];
const MODES = ["dark", "light"];
const FIXTURE_PREFIX = "a11y-fixtures-";
/** Story titles of the fixtures (Storybook `title`), as the Jest report has them. */
const FIXTURE_TITLE_PREFIX = "A11y Fixtures/";
const BROKEN_FIXTURE_TITLE = "A11y Fixtures/Broken";
const REPORT_FILE = "report.json";

const isFixture = (id) => id.startsWith(FIXTURE_PREFIX);

/**
 * Result files -> { current, problems }. `current` is the baseline shape
 * without the fixtures; `problems` lists a fixture with no file, or a file
 * lacking a dark or light result. `expected` is every story id (or null).
 * A story with no result file is left out: it didn't render, and the Jest
 * report (failedStories) fails it by name.
 */
function parseResults(results, expected = null) {
    const current = {};
    const problems = [];
    const byId = new Map(results.map((r) => [r.id, r]));
    for (const id of expected || byId.keys()) {
        const r = byId.get(id);
        // No file: the story never got as far as axe. A fixture may be that
        // way on purpose (the broken one); any other story is failed by the
        // report, and is never baselined.
        if (!r) continue;
        for (const mode of MODES) {
            if (!r[mode] || typeof r[mode] !== "object") {
                problems.push(`${id}: no ${mode} result`);
            }
        }
        if (isFixture(id)) continue;
        for (const mode of MODES) {
            for (const rule of Object.keys(r[mode] || {}).sort()) {
                const n = r[mode][rule];
                if (!n) continue;
                current[id] = current[id] || {};
                current[id][mode] = current[id][mode] || {};
                current[id][mode][rule] = n;
            }
        }
    }
    const sorted = {};
    for (const id of Object.keys(current).sort()) sorted[id] = current[id];
    return { current: sorted, problems };
}

function flatten(counts) {
    const out = new Map();
    for (const [story, modes] of Object.entries(counts)) {
        if (isFixture(story)) continue;
        for (const [mode, rules] of Object.entries(modes)) {
            for (const [rule, n] of Object.entries(rules)) {
                out.set(`${story}\u0000${mode}\u0000${rule}`, n);
            }
        }
    }
    return out;
}

/** -> { added: [{story, mode, rule, baseline, now}], fixed: [...] } */
function compare(baseline, current) {
    const b = flatten(baseline);
    const c = flatten(current);
    const added = [];
    const fixed = [];
    for (const key of new Set([...b.keys(), ...c.keys()])) {
        const [story, mode, rule] = key.split("\u0000");
        const was = b.get(key) || 0;
        const now = c.get(key) || 0;
        if (now > was) added.push({ story, mode, rule, baseline: was, now });
        else if (now < was)
            fixed.push({ story, mode, rule, baseline: was, now });
    }
    return { added, fixed };
}

/** Problems with the baseline itself: fixture ids, unknown modes or rules. */
function baselineProblems(baseline) {
    const out = [];
    for (const [story, modes] of Object.entries(baseline)) {
        if (isFixture(story)) {
            out.push(`${story}: fixture stories are never baselined`);
        }
        for (const [mode, rules] of Object.entries(modes)) {
            if (!MODES.includes(mode)) {
                out.push(`${story}: unknown mode "${mode}"`);
            }
            for (const [rule, n] of Object.entries(rules)) {
                if (!RULES.includes(rule)) {
                    out.push(`${story} ${mode}: unknown rule "${rule}"`);
                }
                if (!Number.isInteger(n) || n < 1) {
                    out.push(`${story} ${mode} ${rule}: bad count ${n}`);
                }
            }
        }
    }
    return out;
}

/**
 * What `--update` may write. -> { refuse: bool, rises }
 * A rise (count up, or a new story/mode/rule) is refused unless allowRaise.
 */
function planUpdate(baseline, current, { allowRaise = false } = {}) {
    const rises = compare(baseline, current).added;
    return { refuse: rises.length > 0 && !allowRaise, rises };
}

/** The baseline at a git ref, or null when the file isn't there. Throws if the ref doesn't exist. */
function baselineAt(ref, { cwd = ROOT, file = BASELINE_PATH } = {}) {
    execFileSync(
        "git",
        ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`],
        {
            cwd,
            stdio: "ignore",
        }
    );
    try {
        return JSON.parse(
            execFileSync("git", ["show", `${ref}:${file}`], {
                cwd,
                encoding: "utf8",
                stdio: ["ignore", "pipe", "ignore"],
            })
        );
    } catch {
        return null;
    }
}

/** Counts in the committed baseline above the base ref's. -> [{story, mode, rule, baseline, now}] */
function risesSinceBase(ref, committed, opts) {
    const base = baselineAt(ref, opts);
    if (base === null) return [];
    return compare(base, committed).added;
}

const stripAnsi = (s) => String(s).replace(/\u001b\[[0-9;]*m/g, "");

/**
 * Every failed test in a Jest report, as { title, error }. `title` is the
 * story's title and name; `error` is the first line of why it failed.
 * `fixtures` picks the fixture stories (true) or all the others (false).
 */
function failedTests(report, fixtures) {
    const out = [];
    for (const suite of (report && report.testResults) || []) {
        const asserts = suite.assertionResults || [];
        for (const a of asserts) {
            if (a.status !== "failed") continue;
            const titles = a.ancestorTitles || [];
            if ((titles[0] || "").startsWith(FIXTURE_TITLE_PREFIX) !== fixtures)
                continue;
            const message = stripAnsi((a.failureMessages || [])[0] || "");
            out.push({
                title: titles.length ? titles.join(" / ") : a.fullName,
                error:
                    message
                        .split("\n")
                        .map((l) => l.trim())
                        .find(Boolean) || "failed",
            });
        }
        // A suite that failed before any test ran (the story file didn't load).
        if (suite.status === "failed" && asserts.length === 0 && !fixtures) {
            const name =
                path.relative(ROOT, suite.name || "") || "a story file";
            const message = stripAnsi(suite.message || "");
            out.push({
                title: name,
                error:
                    message
                        .split("\n")
                        .map((l) => l.trim())
                        .find(Boolean) || "the test suite failed to run",
            });
        }
    }
    return out;
}

/** Failed stories that aren't fixtures: [{ title, error }]. */
const failedStories = (report) => failedTests(report, false);

/** Failed fixture stories: [{ title, error }]. */
const failedFixtures = (report) => failedTests(report, true);

/**
 * The fixture verdict: 1 when color-contrast shows in both modes on a
 * fixture story AND the report shows the broken fixture failed (the check
 * works), 2 when either is missing (it's broken).
 */
function fixtureVerdict(results, report = null) {
    const fixtures = results.filter((r) => isFixture(r.id));
    const caught = fixtures.some((r) =>
        MODES.every((mode) => ((r[mode] || {})["color-contrast"] || 0) > 0)
    );
    const brokenCaught = failedFixtures(report).some((f) =>
        f.title.startsWith(BROKEN_FIXTURE_TITLE)
    );
    return caught && brokenCaught ? 1 : 2;
}

/** The Jest report test-storybook wrote. Throws when it's missing or isn't JSON. */
function readReport(dir = RESULTS_DIR) {
    const file = path.join(dir, REPORT_FILE);
    if (!fs.existsSync(file)) throw new Error(`${file} is missing`);
    return JSON.parse(fs.readFileSync(file, "utf8"));
}

function readBaseline() {
    return fs.existsSync(BASELINE)
        ? JSON.parse(fs.readFileSync(BASELINE, "utf8"))
        : {};
}

function readResults(dir = RESULTS_DIR) {
    if (!fs.existsSync(dir)) return [];
    return fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".json") && f !== REPORT_FILE)
        .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
}

/** Every story id in the static build, or null when there's no build. */
function readStoryIds(file = STORYBOOK_INDEX) {
    if (!fs.existsSync(file)) return null;
    const index = JSON.parse(fs.readFileSync(file, "utf8"));
    return Object.values(index.entries || index.stories || {})
        .filter((e) => e.type !== "docs")
        .map((e) => e.id)
        .sort();
}

function checkBase(ref) {
    let rises;
    try {
        rises = risesSinceBase(ref, readBaseline());
    } catch {
        console.error(
            `Can't read ${ref}: fetch it first (git fetch origin ${ref.replace(/^origin\//, "")}).`
        );
        return 1;
    }
    if (rises.length) {
        console.error(`${BASELINE_PATH} rose since ${ref}:`);
        for (const r of rises) {
            console.error(
                `  ${r.story} (${r.mode})  ${r.rule}: ${r.now} (${ref} has ${r.baseline})`
            );
        }
        console.error(
            "\nThe baseline only goes down. Fix the problems and run `node scripts/a11y.js --update`."
        );
        return 1;
    }
    console.log(`A11y baseline: no count above ${ref}'s.`);
    return 0;
}

function main() {
    const argv = process.argv.slice(2);
    const baseIdx = argv.indexOf("--check-base");
    if (baseIdx !== -1) return checkBase(argv[baseIdx + 1] || "origin/main");

    const results = readResults();

    if (argv.includes("--fixture")) {
        let report = null;
        try {
            report = readReport();
        } catch (err) {
            console.error(
                `A11y fixture: can't read the report: ${err.message}`
            );
        }
        const code = fixtureVerdict(results, report);
        if (code === 1) {
            console.log(
                "A11y fixture: color-contrast found in dark and light and the broken story failed, as they must (exit 1)."
            );
        } else {
            console.error(
                "A11y fixture: color-contrast was NOT found in both modes on the contrast fixture, or the broken fixture story did NOT fail in the report: the check is broken (exit 2)."
            );
        }
        return code;
    }

    const update = argv.includes("--update");
    const allowRaise = argv.includes("--allow-raise");
    const baseline = readBaseline();
    const baselineExists = Object.keys(baseline).length > 0;

    const badBaseline = baselineProblems(baseline);
    if (badBaseline.length) {
        console.error(`${BASELINE_PATH} is not valid:`);
        for (const p of badBaseline) console.error(`  ${p}`);
        return 1;
    }

    const expected = readStoryIds();
    if (expected === null) {
        console.error(
            "No storybook-static/index.json: run `npm run check:a11y`, which builds Storybook first."
        );
        return 1;
    }

    // A story that throws on render fails the check, by name (DASH-219).
    let report;
    try {
        report = readReport();
    } catch (err) {
        console.error(
            `Can't read the test-storybook report (${err.message}): run \`npm run check:a11y\`, which writes it.`
        );
        return 1;
    }
    const failed = failedStories(report);
    if (failed.length) {
        console.error("Stories that failed to render or run:");
        for (const f of failed) console.error(`  ${f.title}: ${f.error}`);
        console.error(
            "\nFix the story. There is no known-broken list: a broken story always fails."
        );
        return 1;
    }

    const { current, problems } = parseResults(results, expected);
    if (problems.length) {
        console.error("Stories without a full axe result (dark and light):");
        for (const p of problems) console.error(`  ${p}`);
        return 1;
    }

    if (update) {
        // The first baseline has nothing to rise from: it records today's failures.
        const plan = planUpdate(baseline, current, {
            allowRaise: allowRaise || !baselineExists,
        });
        if (plan.refuse) {
            console.error(
                "These counts would rise, so the baseline wasn't written:"
            );
            for (const a of plan.rises) {
                console.error(
                    `  ${a.story} (${a.mode})  ${a.rule}: ${a.now} (baseline ${a.baseline})`
                );
            }
            console.error(
                "\nFix them first. The baseline only goes down (a person may pass --allow-raise; bots never do)."
            );
            return 1;
        }
        fs.writeFileSync(BASELINE, JSON.stringify(current, null, 4) + "\n");
        const total = [...flatten(current).values()].reduce((s, n) => s + n, 0);
        console.log(
            `Wrote ${path.relative(ROOT, BASELINE)} (${total} violations in ${Object.keys(current).length} stories).`
        );
        return 0;
    }

    const { added, fixed } = compare(baseline, current);
    if (added.length) {
        console.error(
            "New accessibility failures (more than scripts/a11y-baseline.json allows):"
        );
        for (const a of added) {
            console.error(
                `  ${a.story} (${a.mode})  ${a.rule}: ${a.now} (baseline ${a.baseline})`
            );
        }
        console.error(
            "\nFix them (see the axe docs for the rule). Don't raise the baseline."
        );
        return 1;
    }
    if (fixed.length) {
        console.log(
            `A11y: ${fixed.length} story/mode/rule count(s) are below the baseline. ` +
                "Run `node scripts/a11y.js --update` and commit scripts/a11y-baseline.json to lock that in."
        );
    }
    console.log(
        `A11y: no new failures in ${expected.length} stories (dark and light).`
    );
    return 0;
}

module.exports = {
    parseResults,
    compare,
    baselineProblems,
    planUpdate,
    baselineAt,
    risesSinceBase,
    fixtureVerdict,
    failedStories,
    failedFixtures,
    readReport,
    isFixture,
    RULES,
    MODES,
    FIXTURE_PREFIX,
};

if (require.main === module) {
    try {
        process.exit(main());
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
