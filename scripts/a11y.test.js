// Tests for scripts/a11y.js's baseline logic (DASH-195). Run: node --test scripts/a11y.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const {
    parseResults,
    compare,
    baselineProblems,
    planUpdate,
    risesSinceBase,
    fixtureVerdict,
    RULES,
    MODES,
    NO_RESULT,
} = require("./a11y.js");

const root = path.resolve(__dirname, "..");
const pkg = require("../package.json");
const result = (id, dark = {}, light = {}) => ({ id, dark, light });

test("RULES: contrast, accessible names and heading order", () => {
    assert.deepStrictEqual(
        [...RULES].sort(),
        [
            "button-name",
            "color-contrast",
            "heading-order",
            "input-button-name",
            "label",
            "select-name",
        ].sort()
    );
    assert.deepStrictEqual(MODES, ["dark", "light"]);
});

test("the test runner checks the same rules as RULES", () => {
    const src = fs.readFileSync(
        path.join(root, ".storybook/test-runner.js"),
        "utf8"
    );
    for (const rule of RULES) assert.ok(src.includes(`"${rule}"`), rule);
});

test("a count above the baseline fails, for each rule", () => {
    for (const rule of RULES) {
        const { added } = compare(
            { "a-b--c": { dark: { [rule]: 1 } } },
            { "a-b--c": { dark: { [rule]: 2 } } }
        );
        assert.deepStrictEqual(added, [
            {
                story: "a-b--c",
                mode: "dark",
                rule,
                baseline: 1,
                now: 2,
            },
        ]);
    }
});

test("compare: same passes, fewer is fixed, a new story/mode/rule is new", () => {
    const b = { s: { dark: { "color-contrast": 2 } } };
    assert.deepStrictEqual(compare(b, b), { added: [], fixed: [] });
    assert.strictEqual(
        compare(b, { s: { dark: { "color-contrast": 1 } } }).fixed.length,
        1
    );
    const { added } = compare(b, {
        s: {
            dark: { "color-contrast": 2, "heading-order": 1 },
            light: { "color-contrast": 1 },
        },
        t: { dark: { label: 1 } },
    });
    assert.strictEqual(added.length, 3);
});

test("parseResults: counts per story, mode and rule; zero counts are left out", () => {
    const { current, problems } = parseResults(
        [
            result("b--x", { "color-contrast": 2 }, { label: 1 }),
            result("a--x", {}, {}),
        ],
        ["a--x", "b--x"]
    );
    assert.deepStrictEqual(problems, []);
    assert.deepStrictEqual(current, {
        "b--x": { dark: { "color-contrast": 2 }, light: { label: 1 } },
    });
});

test("parseResults: errors when a story lacks a dark or light result", () => {
    const { problems } = parseResults(
        [
            { id: "a--x", dark: {} },
            { id: "b--x", light: {} },
        ],
        ["a--x", "b--x"]
    );
    assert.deepStrictEqual(problems, [
        "a--x: no light result",
        "b--x: no dark result",
    ]);
});

test("parseResults: a story with no result file is a no-result failure that can't grow", () => {
    const { current, problems } = parseResults([], ["a--x"]);
    assert.deepStrictEqual(problems, []);
    assert.deepStrictEqual(current, {
        "a--x": { dark: { [NO_RESULT]: 1 }, light: { [NO_RESULT]: 1 } },
    });
    assert.strictEqual(compare({}, current).added.length, 2);
    assert.strictEqual(compare(current, current).added.length, 0);
});

test("parseResults: fixture stories are left out of the current counts", () => {
    const { current } = parseResults(
        [result("a11y-fixtures-contrast--x", { "color-contrast": 1 })],
        ["a11y-fixtures-contrast--x"]
    );
    assert.deepStrictEqual(current, {});
});

test("compare ignores fixture stories", () => {
    const f = {
        "a11y-fixtures-contrast--x": { dark: { "color-contrast": 1 } },
    };
    assert.deepStrictEqual(compare({}, f), { added: [], fixed: [] });
});

test("update: lower counts are written", () => {
    const plan = planUpdate(
        { s: { dark: { label: 3 } }, t: { light: { label: 1 } } },
        { s: { dark: { label: 1 } } }
    );
    assert.strictEqual(plan.refuse, false);
    assert.deepStrictEqual(plan.rises, []);
});

test("update: a rise or a new story/mode/rule is refused and listed", () => {
    const plan = planUpdate(
        { s: { dark: { label: 1 } } },
        {
            s: { dark: { label: 2, "heading-order": 1 }, light: { label: 1 } },
            t: { dark: { label: 1 } },
        }
    );
    assert.strictEqual(plan.refuse, true);
    assert.deepStrictEqual(
        plan.rises.map(
            (r) => `${r.story} ${r.mode} ${r.rule} ${r.baseline}->${r.now}`
        ),
        [
            "s dark label 1->2",
            "s dark heading-order 0->1",
            "s light label 0->1",
            "t dark label 0->1",
        ]
    );
});

test("update: --allow-raise writes a rise", () => {
    const plan = planUpdate(
        { s: { dark: { label: 1 } } },
        { s: { dark: { label: 2 } } },
        { allowRaise: true }
    );
    assert.strictEqual(plan.refuse, false);
    assert.strictEqual(plan.rises.length, 1);
});

test("fixture verdict: exit 1 for color-contrast in both modes, 2 when there is none", () => {
    const id = "a11y-fixtures-contrast--dark-on-dark";
    assert.strictEqual(
        fixtureVerdict([
            result(id, { "color-contrast": 1 }, { "color-contrast": 1 }),
        ]),
        1
    );
    assert.strictEqual(
        fixtureVerdict([result(id, { "color-contrast": 1 }, {})]),
        2
    );
    assert.strictEqual(fixtureVerdict([result(id)]), 2);
    assert.strictEqual(fixtureVerdict([]), 2);
    // Only fixture stories count.
    assert.strictEqual(
        fixtureVerdict([
            result(
                "other--x",
                { "color-contrast": 1 },
                { "color-contrast": 1 }
            ),
        ]),
        2
    );
});

test("CI comparison: a count above the base branch's fails; equal or lower passes", (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dash-a11y-test-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const git = (...args) =>
        execFileSync("git", args, { cwd: dir, stdio: "pipe" });
    git("init", "-q", "-b", "main");
    git("config", "user.email", "t@example.com");
    git("config", "user.name", "t");
    fs.mkdirSync(path.join(dir, "scripts"));
    fs.writeFileSync(
        path.join(dir, "scripts/a11y-baseline.json"),
        JSON.stringify({ s: { dark: { label: 2 } } })
    );
    git("add", ".");
    git("commit", "-q", "-m", "base");

    const opts = { cwd: dir };
    assert.deepStrictEqual(
        risesSinceBase("main", { s: { dark: { label: 1 } } }, opts),
        []
    );
    assert.deepStrictEqual(
        risesSinceBase(
            "main",
            { s: { dark: { label: 3 } }, t: { light: { label: 1 } } },
            opts
        ),
        [
            { story: "s", mode: "dark", rule: "label", baseline: 2, now: 3 },
            { story: "t", mode: "light", rule: "label", baseline: 0, now: 1 },
        ]
    );
    assert.throws(() => risesSinceBase("no-such-ref", {}, opts));
});

test("a base ref without a baseline file has nothing to rise from", (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dash-a11y-test-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const git = (...args) =>
        execFileSync("git", args, { cwd: dir, stdio: "pipe" });
    git("init", "-q", "-b", "main");
    git("config", "user.email", "t@example.com");
    git("config", "user.name", "t");
    fs.writeFileSync(path.join(dir, "x"), "x");
    git("add", ".");
    git("commit", "-q", "-m", "base");
    assert.deepStrictEqual(
        risesSinceBase("main", { s: { dark: { label: 1 } } }, { cwd: dir }),
        []
    );
});

test("the committed baseline is valid: no fixtures, only known rules and modes", () => {
    const baseline = require("./a11y-baseline.json");
    assert.deepStrictEqual(baselineProblems(baseline), []);
    for (const id of Object.keys(baseline)) {
        assert.ok(!id.startsWith("a11y-fixtures-"), id);
    }
});

test("baselineProblems: a fixture id, an unknown rule or mode is an error", () => {
    assert.strictEqual(
        baselineProblems({
            "a11y-fixtures-contrast--x": { dark: { "color-contrast": 1 } },
            s: { sepia: { label: 1 }, dark: { nope: 1 } },
        }).length,
        3
    );
});

test("package.json: check:a11y builds a static Storybook and serves it, no dev server", () => {
    const script = pkg.scripts["check:a11y"];
    assert.ok(script.includes("storybook build"));
    assert.ok(script.includes("http-server"));
    assert.ok(script.includes("test-storybook"));
    assert.ok(!/storybook dev/.test(script));
    assert.ok(!/npm run storybook\b/.test(script));
    assert.ok(pkg.scripts["check:a11y:fixture"].includes("a11y -- --fixture"));
    for (const dep of [
        "@storybook/addon-a11y",
        "axe-playwright",
        "axe-core",
        "http-server",
    ]) {
        assert.ok(pkg.devDependencies[dep], dep);
    }
});

test("ci.sh runs the check, the fixture, the baseline check and these tests", () => {
    const ci = fs.readFileSync(path.join(root, "scripts/ci.sh"), "utf8");
    assert.ok(ci.includes("npm run check:a11y\n"));
    assert.ok(ci.includes("check:a11y:fixture"));
    assert.ok(ci.includes("scripts/a11y.js --check-base origin/main"));
    assert.ok(ci.includes("node --test scripts/a11y.test.js"));
});

test("addon-a11y is on in Storybook", () => {
    const main = fs.readFileSync(path.join(root, ".storybook/main.js"), "utf8");
    assert.ok(main.includes("@storybook/addon-a11y"));
});

test("axe leaves out the Monaco editor (third-party, loads from a CDN)", () => {
    const runner = fs.readFileSync(
        path.join(__dirname, "../.storybook/test-runner.js"),
        "utf8"
    );
    assert.match(runner, /EXCLUDE = \[".monaco-editor"\]/);
    assert.match(runner, /exclude: EXCLUDE/);
});
