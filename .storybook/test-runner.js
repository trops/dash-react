// Storybook test runner hooks (DASH-195): a screenshot of every story, and an
// axe check of both theme frames (frame-dark, frame-light) written to
// __a11y__/<storyId>.json. scripts/a11y.js compares those with its baseline.
const fs = require("fs");

// The rules that fail the check: AA text contrast, accessible names on
// buttons and inputs, and heading order.
const RULES = [
    "color-contrast",
    "button-name",
    "input-button-name",
    "label",
    "select-name",
    "heading-order",
];
const MODES = ["dark", "light"];

module.exports = {
    async preVisit(page) {
        const { injectAxe } = require("axe-playwright");
        await injectAxe(page);
    },

    async postVisit(page, context) {
        const { getViolations } = require("axe-playwright");

        // Take a screenshot of each story
        const screenshotsDir = `${process.cwd()}/__screenshots__`;

        // Create screenshots directory if it doesn't exist
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }

        // Generate a clean filename from the story ID
        const filename = `${context.id}.png`;
        const filepath = `${screenshotsDir}/${filename}`;

        // Capture screenshot
        await page.screenshot({
            path: filepath,
            fullPage: true,
        });

        console.log(`📸 Screenshot saved: ${filename}`);

        // Axe measures the colors on screen right now, so stop transitions
        // and animations first: a half-faded color would pass or fail by luck.
        await page.addStyleTag({
            content:
                "*, *::before, *::after { animation: none !important; transition: none !important; }",
        });
        await page.waitForTimeout(100);

        // Axe, once per theme frame: a node count per rule.
        const result = { id: context.id };
        for (const mode of MODES) {
            const selector = `[data-testid="frame-${mode}"]`;
            // A story that renders no theme frame (it errored, or draws
            // nothing) has nothing in it for axe to check.
            if (!(await page.$(selector))) {
                result[mode] = {};
                result.noFrame = true;
                continue;
            }
            const violations = await getViolations(page, selector, {
                runOnly: { type: "rule", values: RULES },
            });
            const counts = {};
            for (const v of violations) {
                counts[v.id] = (counts[v.id] || 0) + v.nodes.length;
            }
            result[mode] = counts;
        }

        const a11yDir = `${process.cwd()}/__a11y__`;
        fs.mkdirSync(a11yDir, { recursive: true });
        fs.writeFileSync(
            `${a11yDir}/${context.id}.json`,
            JSON.stringify(result, null, 2) + "\n"
        );
    },
};
