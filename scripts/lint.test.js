// Tests for scripts/lint.js's baseline logic (DASH-159, DASH-189). Run: node --test scripts/lint.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const {
    countProblems,
    compare,
    neverBaselineProblems,
    planUpdate,
    risesSinceBase,
    NEVER_BASELINE,
} = require("./lint.js");

const root = path.resolve("/repo");
const result = (file, rules) => ({
    filePath: path.join(root, file),
    messages: rules.map((ruleId) => ({ ruleId })),
});

test("countProblems counts per file and rule", () => {
    const counts = countProblems(
        [
            result("src/B.js", ["react/display-name", "react/display-name"]),
            result("src/A.js", ["react-hooks/exhaustive-deps"]),
            result("src/C.js", []),
        ],
        root
    );
    assert.deepStrictEqual(counts, {
        "src/A.js": { "react-hooks/exhaustive-deps": 1 },
        "src/B.js": { "react/display-name": 2 },
    });
});

test("countProblems names parse errors", () => {
    const counts = countProblems(
        [
            {
                filePath: path.join(root, "src/X.js"),
                messages: [{ ruleId: null, fatal: true }],
            },
        ],
        root
    );
    assert.deepStrictEqual(counts, { "src/X.js": { "fatal-parse-error": 1 } });
});

test("compare: same counts pass", () => {
    const b = { "src/A.js": { r: 2 } };
    assert.deepStrictEqual(compare(b, { "src/A.js": { r: 2 } }), {
        added: [],
        fixed: [],
    });
});

test("compare: a count above the baseline is new", () => {
    const { added } = compare(
        { "src/A.js": { r: 1 } },
        { "src/A.js": { r: 2 } }
    );
    assert.deepStrictEqual(added, [
        { file: "src/A.js", rule: "r", baseline: 1, now: 2 },
    ]);
});

test("compare: a new rule or file is new", () => {
    const { added } = compare(
        { "src/A.js": { r: 1 } },
        { "src/A.js": { r: 1, s: 1 }, "src/B.js": { r: 1 } }
    );
    assert.strictEqual(added.length, 2);
});

test("compare: fewer problems are reported as fixed, not failed", () => {
    const { added, fixed } = compare({ "src/A.js": { r: 3 } }, {});
    assert.strictEqual(added.length, 0);
    assert.deepStrictEqual(fixed, [
        { file: "src/A.js", rule: "r", baseline: 3, now: 0 },
    ]);
});

// --- DASH-189: the baseline only goes down ---

test("update: lower counts are written", () => {
    const plan = planUpdate(
        { "src/A.js": { r: 3 }, "src/B.js": { r: 1 } },
        { "src/A.js": { r: 1 } }
    );
    assert.strictEqual(plan.refuse, false);
    assert.deepStrictEqual(plan.rises, []);
});

test("update: a rise, a new rule or a new file is refused and listed", () => {
    const plan = planUpdate(
        { "src/A.js": { r: 1 } },
        { "src/A.js": { r: 2, s: 1 }, "src/B.js": { r: 1 } }
    );
    assert.strictEqual(plan.refuse, true);
    assert.deepStrictEqual(
        plan.rises.map((r) => `${r.file} ${r.rule} ${r.baseline}->${r.now}`),
        ["src/A.js r 1->2", "src/A.js s 0->1", "src/B.js r 0->1"]
    );
});

test("update: --allow-raise writes a rise", () => {
    const plan = planUpdate(
        { "src/A.js": { r: 1 } },
        { "src/A.js": { r: 2 } },
        { allowRaise: true }
    );
    assert.strictEqual(plan.refuse, false);
    assert.strictEqual(plan.rises.length, 1);
});

test("update: --allow-raise can't baseline a never-baseline rule", () => {
    const plan = planUpdate(
        {},
        { "src/A.js": { "react-hooks/rules-of-hooks": 1 } },
        { allowRaise: true, grandfathered: {} }
    );
    assert.strictEqual(plan.refuse, true);
    assert.strictEqual(plan.never.length, 1);
});

test("rules-of-hooks is on the never-baseline list", () => {
    assert.ok(NEVER_BASELINE.includes("react-hooks/rules-of-hooks"));
});

test("never-baseline: fails even when the baseline lists it", () => {
    const current = { "src/A.js": { "react-hooks/rules-of-hooks": 1 } };
    // The baseline has the same entry, so compare() alone would pass.
    assert.deepStrictEqual(compare(current, current).added, []);
    assert.deepStrictEqual(neverBaselineProblems(current, undefined, {}), [
        {
            file: "src/A.js",
            rule: "react-hooks/rules-of-hooks",
            allowed: 0,
            now: 1,
        },
    ]);
});

test("never-baseline: grandfathered occurrences pass but can't grow", () => {
    const rule = "react-hooks/rules-of-hooks";
    const grandfathered = { [rule]: { "src/Old.js": 1 } };
    assert.deepStrictEqual(
        neverBaselineProblems(
            { "src/Old.js": { [rule]: 1 } },
            undefined,
            grandfathered
        ),
        []
    );
    assert.strictEqual(
        neverBaselineProblems(
            { "src/Old.js": { [rule]: 2 } },
            undefined,
            grandfathered
        ).length,
        1
    );
    assert.strictEqual(
        neverBaselineProblems(
            { "src/New.js": { [rule]: 1 } },
            undefined,
            grandfathered
        ).length,
        1
    );
});

test("never-baseline: the grandfathered list matches the committed baseline", () => {
    // GRANDFATHERED never holds more than the baseline: it only shrinks.
    const { GRANDFATHERED } = require("./lint.js");
    const baseline = require("./eslint-baseline.json");
    for (const [rule, files] of Object.entries(GRANDFATHERED)) {
        for (const [file, n] of Object.entries(files)) {
            assert.ok(
                ((baseline[file] || {})[rule] || 0) >= n,
                `${file} ${rule} is grandfathered but not in the baseline: remove it from GRANDFATHERED`
            );
        }
    }
});

test("CI comparison: a count above the base branch's fails; equal or lower passes", (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dash-lint-test-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const git = (...args) =>
        execFileSync("git", args, { cwd: dir, stdio: "pipe" });
    git("init", "-q", "-b", "main");
    git("config", "user.email", "t@example.com");
    git("config", "user.name", "t");
    fs.mkdirSync(path.join(dir, "scripts"));
    fs.writeFileSync(
        path.join(dir, "scripts/eslint-baseline.json"),
        JSON.stringify({ "src/A.js": { r: 2 } })
    );
    git("add", ".");
    git("commit", "-q", "-m", "base");

    const opts = { cwd: dir };
    assert.deepStrictEqual(
        risesSinceBase("main", { "src/A.js": { r: 1 } }, opts),
        []
    );
    assert.deepStrictEqual(
        risesSinceBase(
            "main",
            { "src/A.js": { r: 3 }, "src/B.js": { r: 1 } },
            opts
        ),
        [
            { file: "src/A.js", rule: "r", baseline: 2, now: 3 },
            { file: "src/B.js", rule: "r", baseline: 0, now: 1 },
        ]
    );
    assert.throws(() => risesSinceBase("no-such-ref", {}, opts));
});
