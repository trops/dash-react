// Tests for scripts/a11y.js's baseline logic (DASH-195). Run: node --test scripts/a11y.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const {
    parseResults,
    compare,
    baselineProblems,
    planUpdate,
    risesSinceBase,
    fixtureVerdict,
    failedStories,
    failedFixtures,
    readReport,
    RULES,
    MODES,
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

test("parseResults: a story with no result file is not baselined (the report fails it); a fixture with none is no problem", () => {
    const { current, problems } = parseResults(
        [],
        ["a--x", "a11y-fixtures-broken--throws-on-render"]
    );
    assert.deepStrictEqual(problems, []);
    assert.deepStrictEqual(current, {});
});

test("baselineProblems: a no-result entry is rejected, so no known-broken list can exist", () => {
    const problems = baselineProblems({
        "a--x": { dark: { "no-result": 1 }, light: { "no-result": 1 } },
    });
    assert.strictEqual(problems.length, 2);
    assert.ok(problems.every((p) => p.includes("no-result")));
});

const failedTest = (title, name, message) => ({
    ancestorTitles: [title, name],
    title: "smoke-test",
    fullName: `${title} ${name} smoke-test`,
    status: "failed",
    failureMessages: [message],
});
const passedTest = (title, name) => ({
    ancestorTitles: [title, name],
    title: "smoke-test",
    status: "passed",
    failureMessages: [],
});
const reportOf = (...assertionResults) => ({
    testResults: [
        { name: "/x/y.stories.js", status: "failed", assertionResults },
    ],
});

test("failedStories: the title and the error of a failed non-fixture test", () => {
    const report = reportOf(
        passedTest("Common/Ok", "Primary"),
        failedTest(
            "Common/AlgoliaUI/AlgoliaSearchBox",
            "Primary",
            "\u001b[31mError: boom\u001b[0m\n    at render"
        ),
        failedTest(
            "A11y Fixtures/Broken",
            "ThrowsOnRender",
            "Error: on purpose"
        )
    );
    assert.deepStrictEqual(failedStories(report), [
        {
            title: "Common/AlgoliaUI/AlgoliaSearchBox / Primary",
            error: "Error: boom",
        },
    ]);
    assert.deepStrictEqual(failedFixtures(report), [
        {
            title: "A11y Fixtures/Broken / ThrowsOnRender",
            error: "Error: on purpose",
        },
    ]);
});

test("failedStories: a suite that failed before any test ran is a failure", () => {
    const failed = failedStories({
        testResults: [
            {
                name: path.join(root, "src/X.stories.js"),
                status: "failed",
                assertionResults: [],
                message: "SyntaxError: nope",
            },
        ],
    });
    assert.strictEqual(failed.length, 1);
    assert.strictEqual(failed[0].error, "SyntaxError: nope");
});

test("failedStories: nothing failed, nothing returned", () => {
    assert.deepStrictEqual(failedStories(null), []);
    assert.deepStrictEqual(
        failedStories({
            testResults: [
                {
                    status: "passed",
                    assertionResults: [passedTest("A/B", "C")],
                },
            ],
        }),
        []
    );
});

test("readReport: a missing or unparseable report is an error", (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dash-a11y-report-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    assert.throws(() => readReport(dir), /missing/);
    fs.writeFileSync(path.join(dir, "report.json"), "{ not json");
    assert.throws(() => readReport(dir));
    fs.writeFileSync(path.join(dir, "report.json"), '{"testResults":[]}');
    assert.deepStrictEqual(readReport(dir), { testResults: [] });
});

// Runs `node scripts/a11y.js` on a fake root: a static build index, result
// files and (optionally) a test-storybook report.
function runMain(t, { report, args = [] }) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dash-a11y-main-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    fs.mkdirSync(path.join(dir, "storybook-static"));
    fs.writeFileSync(
        path.join(dir, "storybook-static/index.json"),
        JSON.stringify({
            entries: { "a--x": { id: "a--x", type: "story" } },
        })
    );
    fs.mkdirSync(path.join(dir, "__a11y__"));
    fs.writeFileSync(
        path.join(dir, "__a11y__/a--x.json"),
        JSON.stringify(result("a--x"))
    );
    if (report !== undefined) {
        fs.writeFileSync(
            path.join(dir, "__a11y__/report.json"),
            typeof report === "string" ? report : JSON.stringify(report)
        );
    }
    const r = spawnSync(
        process.execPath,
        [path.join(__dirname, "a11y.js"), ...args],
        { env: { ...process.env, A11Y_ROOT: dir }, encoding: "utf8" }
    );
    return { code: r.status, out: r.stdout + r.stderr };
}

test("main: a report with a failed story exits 1 and prints its title and error", (t) => {
    const { code, out } = runMain(t, {
        report: reportOf(
            failedTest("Common/Broken", "Primary", "Error: it threw")
        ),
    });
    assert.strictEqual(code, 1);
    assert.ok(out.includes("Common/Broken / Primary"), out);
    assert.ok(out.includes("Error: it threw"), out);
});

test("main: a missing or unparseable report exits 1", (t) => {
    assert.strictEqual(runMain(t, {}).code, 1);
    assert.strictEqual(runMain(t, { report: "{ nope" }).code, 1);
});

test("main: a report with no failures passes", (t) => {
    const { code, out } = runMain(t, {
        report: reportOf(passedTest("A/B", "C")),
    });
    assert.strictEqual(code, 0, out);
});

test("main --fixture: exits 2 when the report lacks the broken fixture's failure", (t) => {
    const { code } = runMain(t, {
        args: ["--fixture"],
        report: reportOf(passedTest("A11y Fixtures/Broken", "ThrowsOnRender")),
    });
    assert.strictEqual(code, 2);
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

test("fixture verdict: exit 1 for color-contrast in both modes and a failed broken fixture, 2 otherwise", () => {
    const id = "a11y-fixtures-contrast--dark-on-dark";
    const both = result(id, { "color-contrast": 1 }, { "color-contrast": 1 });
    const broken = reportOf(
        failedTest("A11y Fixtures/Broken", "ThrowsOnRender", "Error: x")
    );
    assert.strictEqual(fixtureVerdict([both], broken), 1);
    // The report lacks the broken fixture's failure, or there is no report.
    assert.strictEqual(
        fixtureVerdict(
            [both],
            reportOf(passedTest("A11y Fixtures/Broken", "ThrowsOnRender"))
        ),
        2
    );
    assert.strictEqual(fixtureVerdict([both]), 2);
    assert.strictEqual(fixtureVerdict([both], null), 2);
    assert.strictEqual(
        fixtureVerdict([result(id, { "color-contrast": 1 }, {})], broken),
        2
    );
    assert.strictEqual(fixtureVerdict([result(id)], broken), 2);
    assert.strictEqual(fixtureVerdict([], broken), 2);
    // Only fixture stories count.
    assert.strictEqual(
        fixtureVerdict(
            [
                result(
                    "other--x",
                    { "color-contrast": 1 },
                    { "color-contrast": 1 }
                ),
            ],
            broken
        ),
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

test("the committed baseline is empty: no known-broken stories are listed", () => {
    assert.deepStrictEqual(require("./a11y-baseline.json"), {});
});

test("MockAlgolia is a real InstantSearch provider with a static search client", () => {
    const src = fs.readFileSync(path.join(root, "src/Mock/index.js"), "utf8");
    assert.ok(!/export const MockAlgolia = null/.test(src));
    assert.match(src, /export const MockAlgolia = /);
    assert.ok(src.includes("<InstantSearch searchClient={mockSearchClient}"));
    assert.ok(src.includes("MOCK_ALGOLIA_HITS"));
});

test("the broken fixture story exists and throws on render", () => {
    const src = fs.readFileSync(
        path.join(root, "src/A11yFixtures/BrokenFixture.stories.js"),
        "utf8"
    );
    assert.ok(src.includes('title: "A11y Fixtures/Broken"'));
    assert.ok(src.includes("throw new Error"));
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
    // test-storybook writes its Jest report, which names the failed stories.
    for (const name of ["check:a11y", "check:a11y:fixture"]) {
        assert.ok(
            pkg.scripts[name].includes(
                "--json --outputFile __a11y__/report.json"
            ),
            name
        );
    }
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
