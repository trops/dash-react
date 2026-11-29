#!/usr/bin/env node
/**
 * ESLint with a baseline (DASH-159).
 *
 * Runs ESLint (.eslintrc.json: react + react-hooks) over src/ and compares
 * the problems with scripts/eslint-baseline.json, a count per file and rule
 * of the ones that were already there. Only NEW problems fail: a file/rule
 * count above its baseline, or one that isn't in the baseline at all.
 *
 *   npm run lint                       # check (ci.sh runs this)
 *   npm run lint -- --update           # lower the baseline after you FIX problems
 *   npm run lint -- --check-base origin/main
 *                                      # fail if the committed baseline rose
 *                                      # vs that ref (ci.sh runs this)
 *
 * The baseline only goes down (DASH-189). `--update` refuses to write a count
 * that rose, or a file/rule that's new, and lists them. `--allow-raise` writes
 * them anyway: it's for a person who has decided to, never for a bot or the
 * Code Factory. ci.sh fails if the committed baseline has a count above the
 * base branch's, so a raised baseline can't merge without being seen.
 *
 * Some rules can never be baselined (NEVER_BASELINE): any occurrence fails,
 * whatever the baseline says, except the ones listed in GRANDFATHERED, which
 * may only go down. When you fix one, remove it from GRANDFATHERED too.
 *
 * Never raise the baseline to make a change pass: fix the new problem, or
 * add an `eslint-disable-next-line <rule> -- <why>` comment saying why.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const BASELINE = path.join(__dirname, "eslint-baseline.json");
const TARGETS = ["src"];
const EXTENSIONS = [".js", ".jsx", ".ts", ".tsx"];
const BASELINE_PATH = "scripts/eslint-baseline.json";

/** Rules that are bugs, not style: never baselined (DASH-189). */
const NEVER_BASELINE = ["react-hooks/rules-of-hooks"];

/**
 * Occurrences of NEVER_BASELINE rules that were already there when the rule
 * was added: allowed, but only at or below these counts. DASH-162 fixes these
 * two; then delete them (and their baseline entries) so the list is empty.
 */
const GRANDFATHERED = {
    "react-hooks/rules-of-hooks": {
        "src/Common/Composites/ThemePreviewBanner.js": 1,
        "src/Common/Panel.js": 1,
    },
};

/** ESLint results -> { "src/x.js": { "rule": n } }, sorted. */
function countProblems(results, root = ROOT) {
    const counts = {};
    for (const r of results) {
        for (const m of r.messages) {
            const file = path
                .relative(root, r.filePath)
                .split(path.sep)
                .join("/");
            const rule =
                m.ruleId || (m.fatal ? "fatal-parse-error" : "unknown");
            counts[file] = counts[file] || {};
            counts[file][rule] = (counts[file][rule] || 0) + 1;
        }
    }
    const sorted = {};
    for (const f of Object.keys(counts).sort()) {
        sorted[f] = {};
        for (const k of Object.keys(counts[f]).sort())
            sorted[f][k] = counts[f][k];
    }
    return sorted;
}

/** -> { added: [{file, rule, baseline, now}], fixed: [...] } */
function compare(baseline, current) {
    const added = [];
    const fixed = [];
    const files = new Set([...Object.keys(baseline), ...Object.keys(current)]);
    for (const file of files) {
        const b = baseline[file] || {};
        const c = current[file] || {};
        for (const rule of new Set([...Object.keys(b), ...Object.keys(c)])) {
            const was = b[rule] || 0;
            const now = c[rule] || 0;
            if (now > was) added.push({ file, rule, baseline: was, now });
            else if (now < was) fixed.push({ file, rule, baseline: was, now });
        }
    }
    return { added, fixed };
}

/**
 * NEVER_BASELINE occurrences above what GRANDFATHERED allows, whatever the
 * baseline says. -> [{file, rule, allowed, now}]
 */
function neverBaselineProblems(
    current,
    never = NEVER_BASELINE,
    grandfathered = GRANDFATHERED
) {
    const out = [];
    for (const file of Object.keys(current)) {
        for (const rule of never) {
            const now = current[file][rule] || 0;
            const allowed = (grandfathered[rule] || {})[file] || 0;
            if (now > allowed) out.push({ file, rule, allowed, now });
        }
    }
    return out;
}

/**
 * What `--update` may write. -> { refuse: bool, rises, never }
 * A rise (count up, or a new file/rule) is refused unless allowRaise; a
 * NEVER_BASELINE occurrence beyond GRANDFATHERED is refused even then.
 */
function planUpdate(baseline, current, { allowRaise = false, ...opts } = {}) {
    const rises = compare(baseline, current).added;
    const never = neverBaselineProblems(
        current,
        opts.never,
        opts.grandfathered
    );
    return {
        refuse: never.length > 0 || (rises.length > 0 && !allowRaise),
        rises,
        never,
    };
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

/** Counts in the committed baseline above the base ref's. -> [{file, rule, baseline, now}] */
function risesSinceBase(ref, committed, opts) {
    const base = baselineAt(ref, opts);
    if (base === null) return [];
    return compare(base, committed).added;
}

function readBaseline() {
    return fs.existsSync(BASELINE)
        ? JSON.parse(fs.readFileSync(BASELINE, "utf8"))
        : {};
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
                `  ${r.file}  ${r.rule}: ${r.now} (${ref} has ${r.baseline})`
            );
        }
        console.error(
            "\nThe baseline only goes down. Fix the problems and run `npm run lint -- --update`."
        );
        return 1;
    }
    console.log(`ESLint baseline: no count above ${ref}'s.`);
    return 0;
}

function listNever(never) {
    console.error(
        `Rules that can never be baselined (${NEVER_BASELINE.join(", ")}):`
    );
    for (const n of never) {
        console.error(
            `  ${n.file}  ${n.rule}: ${n.now} (allowed ${n.allowed})`
        );
    }
}

async function main() {
    const argv = process.argv.slice(2);
    const baseIdx = argv.indexOf("--check-base");
    if (baseIdx !== -1) return checkBase(argv[baseIdx + 1] || "origin/main");

    const update = argv.includes("--update");
    const allowRaise = argv.includes("--allow-raise");
    const { ESLint } = require("eslint");
    const eslint = new ESLint({ cwd: ROOT, extensions: EXTENSIONS });
    const results = await eslint.lintFiles(TARGETS);
    const current = countProblems(results);
    const baseline = readBaseline();

    if (update) {
        const plan = planUpdate(baseline, current, { allowRaise });
        if (plan.refuse) {
            if (plan.never.length) listNever(plan.never);
            if (plan.rises.length && !allowRaise) {
                console.error(
                    "These counts would rise, so the baseline wasn't written:"
                );
                for (const a of plan.rises) {
                    console.error(
                        `  ${a.file}  ${a.rule}: ${a.now} (baseline ${a.baseline})`
                    );
                }
            }
            console.error(
                "\nFix them first. The baseline only goes down (a person may pass --allow-raise; bots never do)."
            );
            return 1;
        }
        fs.writeFileSync(BASELINE, JSON.stringify(current, null, 4) + "\n");
        const total = Object.values(current).reduce(
            (s, r) => s + Object.values(r).reduce((a, b) => a + b, 0),
            0
        );
        console.log(
            `Wrote ${path.relative(ROOT, BASELINE)} (${total} problems` +
                (plan.rises.length
                    ? `, ${plan.rises.length} raised with --allow-raise).`
                    : ").")
        );
        return 0;
    }

    const { added, fixed } = compare(baseline, current);
    const never = neverBaselineProblems(current);
    if (never.length) {
        listNever(never);
        console.error(
            "\nFix them: these fail whatever the baseline says (scripts/lint.js NEVER_BASELINE).\n"
        );
    }

    if (added.length) {
        const formatter = await eslint.loadFormatter("stylish");
        const addedFiles = new Set(added.map((a) => a.file));
        const shown = results.filter((r) =>
            addedFiles.has(
                path.relative(ROOT, r.filePath).split(path.sep).join("/")
            )
        );
        console.log(formatter.format(shown));
        console.error(
            "New ESLint problems (more than scripts/eslint-baseline.json allows):"
        );
        for (const a of added) {
            console.error(
                `  ${a.file}  ${a.rule}: ${a.now} (baseline ${a.baseline})`
            );
        }
        console.error(
            "\nFix them (the full list for those files is above). Don't raise the baseline."
        );
        return 1;
    }
    if (never.length) return 1;
    if (fixed.length) {
        console.log(
            `ESLint: ${fixed.length} file/rule count(s) are below the baseline. ` +
                "Run `npm run lint -- --update` and commit scripts/eslint-baseline.json to lock that in."
        );
    }
    console.log("ESLint: no new problems.");
    return 0;
}

module.exports = {
    countProblems,
    compare,
    neverBaselineProblems,
    planUpdate,
    baselineAt,
    risesSinceBase,
    NEVER_BASELINE,
    GRANDFATHERED,
};

if (require.main === module) {
    main().then(
        (code) => process.exit(code),
        (err) => {
            console.error(err);
            process.exit(1);
        }
    );
}
