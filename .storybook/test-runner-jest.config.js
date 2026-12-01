// The repo's test-runner-jest.config.js plus a synchronous transform for
// stories: this repo's stories are .js files that Jest loads as CommonJS,
// which the runner's async transform can't serve (see test-runner-transform.js,
// DASH-195). The runner picks this file up before the one in the repo root.
const path = require("path");
const rootConfig = require("../test-runner-jest.config.js");

module.exports = {
    ...rootConfig,
    transform: {
        ...rootConfig.transform,
        "^.+\\.(story|stories)\\.[jt]sx?$": path.join(
            __dirname,
            "test-runner-transform.js"
        ),
    },
};
