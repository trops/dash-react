// Storybook's test runner must load this repo's stories (*.stories.js,
// CommonJS). Without .storybook/test-runner-transform.js every story file
// fails with "Invalid synchronous transformer module".
const { test } = require("node:test");
const assert = require("node:assert");
const path = require("path");

const root = path.join(__dirname, "..");

test("the runner's Jest config sends story files to the sync transform", () => {
    const config = require(
        path.join(root, ".storybook/test-runner-jest.config.js")
    );
    const entry = Object.entries(config.transform).find(([re]) =>
        new RegExp(re).test("src/Common/Tag.stories.js")
    );
    assert.ok(entry, "no transform matches a .stories.js file");
    assert.match(String(entry[1]), /test-runner-transform\.js$/);
});

test("the transform turns a story file into runnable test code", () => {
    const transform = require(
        path.join(root, ".storybook/test-runner-transform.js")
    );
    const src = [
        'export default { title: "Probe/Story" };',
        "export const Primary = () => null;",
    ].join("\n");
    const { code } = transform.process(
        src,
        path.join(root, "src/Probe.stories.js")
    );
    assert.match(code, /Probe\/Story/);
    assert.match(code, /smoke-test/);
});
