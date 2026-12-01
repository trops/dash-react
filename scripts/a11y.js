#!/usr/bin/env node
/**
 * Storybook accessibility check with a baseline (DASH-195).
 *
 * .storybook/test-runner.js runs axe on every story, in the dark and the light
 * frame, and writes __a11y__/<storyId>.json (a node count per rule). This
 * script reads those files and compares them with scripts/a11y-baseline.json,
 * the failures that were already there: { storyId: { mode: { rule: count } } }.
 * Only NEW failures fail: a count above its baseline, or a story/mode/rule
 * that isn't in the baseline at all. A story with no result file (it fails to
 * render, so axe never ran) counts as a "no-result" failure in both modes; a
 * result file lacking a dark or light result is an error.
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
 * is an error. `--fixture` exits 1 when color-contrast shows in both modes
 * (the check works) and 2 when it doesn't (the check is broken).
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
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
/** Not an axe rule: a story with no result file at all (it fails to render). */
const NO_RESULT = "no-result";
const FIXTURE_PREFIX = "a11y-fixtures-";

const isFixture = (id) => id.startsWith(FIXTURE_PREFIX);

/**
 * Result files -> { current, problems }. `current` is the baseline shape
 * without the fixtures; `problems` lists stories with no file, or a file
 * lacking a dark or light result. `expected` is every story id (or null).
 */
function parseResults(results, expected = null) {
    const current = {};
    const problems = [];
    const byId = new Map(results.map((r) => [r.id, r]));
    for (const id of expected || byId.keys()) {
        const r = byId.get(id);
        if (!r) {
            // The story never got as far as axe (it fails to render). That
            // counts like a violation: baselined today, never allowed to grow.
            if (!isFixture(id)) {
                current[id] = {
                    dark: { [NO_RESULT]: 1 },
                    light: { [NO_RESULT]: 1 },
                };
            } else {
                problems.push(`${id}: no result file`);
            }
            continue;
        }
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
                if (!RULES.includes(rule) && rule !== NO_RESULT) {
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

/**
 * The fixture verdict: 1 when color-contrast shows in both modes on a
 * fixture story (the check works), 2 when it doesn't (it's broken).
 */
function fixtureVerdict(results) {
    const fixtures = results.filter((r) => isFixture(r.id));
    const caught = fixtures.some((r) =>
        MODES.every((mode) => ((r[mode] || {})["color-contrast"] || 0) > 0)
    );
    return caught ? 1 : 2;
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
        .filter((f) => f.endsWith(".json"))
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
        const code = fixtureVerdict(results);
        if (code === 1) {
            console.log(
                "A11y fixture: color-contrast found in dark and light, as it must (exit 1)."
            );
        } else {
            console.error(
                "A11y fixture: color-contrast was NOT found in both modes on the fixture story: the check is broken (exit 2)."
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
    isFixture,
    RULES,
    MODES,
    NO_RESULT,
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
