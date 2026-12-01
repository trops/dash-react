// A synchronous Jest transform for *.stories.js (DASH-195).
//
// @storybook/test-runner's own transform is async-only, and Jest only calls
// an async transform for files it loads as ESM. This repo's stories are .js
// files and package.json isn't "type": "module", so Jest loads them as
// CommonJS and rejects it ("must export a `process` function"). This runs the
// runner's own transform in a child node process, and hands Jest the result.
const { execFileSync } = require("child_process");

const CHILD = `
const fs = require("fs");
const filename = process.argv[1];
const src = fs.readFileSync(0, "utf8");
(async () => {
    const { transformPlaywright } = require("@storybook/test-runner");
    const swcPath = require.resolve("@swc/core", {
        paths: [require.resolve("@storybook/test-runner")],
    });
    const { transform } = require(swcPath);
    const csfTest = await transformPlaywright(src, filename);
    const result = await transform(csfTest, {
        filename,
        isModule: true,
        module: { type: "commonjs" },
        jsc: {
            parser: { syntax: "typescript", tsx: true },
            target: "es2015",
        },
    });
    process.stdout.write(result.code);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
`;

module.exports = {
    process(src, filename) {
        const code = execFileSync(process.execPath, ["-e", CHILD, filename], {
            input: src,
            encoding: "utf8",
            maxBuffer: 64 * 1024 * 1024,
            stdio: ["pipe", "pipe", "inherit"],
        });
        return { code };
    },
};
