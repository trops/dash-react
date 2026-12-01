/**
 * Story rules (DASH-194): the preview decorator owns theme, mode and
 * background, so stories show only the component.
 */
import fs from "fs";
import path from "path";
import React from "react";
import { render } from "@testing-library/react";
import { withThemes } from "../../.storybook/preview";

const root = path.resolve(__dirname, "../..");

const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return walk(full);
        return entry.name.endsWith(".stories.js") ? [full] : [];
    });

const storyFiles = walk(path.join(root, "src"));
const read = (file) => fs.readFileSync(file, "utf8");

describe("story files", () => {
    it("finds the stories", () => {
        expect(storyFiles.length).toBeGreaterThan(20);
    });

    it("have no GOOD: notes (stories and template)", () => {
        const files = [
            ...storyFiles,
            path.join(root, "templates/ComponentVariants.stories.template.js"),
        ];
        const offenders = files.filter((f) => read(f).includes("GOOD:"));
        expect(offenders).toEqual([]);
    });

    it("set no theme, mode or background of their own", () => {
        const banned = [
            "ThemeContext.Provider",
            "data-mode",
            /bg-gray-/,
            /bg-white/,
            /bg-black/,
        ];
        const offenders = storyFiles.filter((f) => {
            const text = read(f);
            return banned.some((b) =>
                typeof b === "string" ? text.includes(b) : b.test(text)
            );
        });
        expect(offenders).toEqual([]);
    });

    it("Tag stories use the Aurora text variables, not gray/black text", () => {
        const text = read(path.join(root, "src/Common/Tag.stories.js"));
        expect(text).not.toMatch(/text-gray-|text-black/);
        expect(text).toContain("var(--text)");
    });
});

describe("preview frames", () => {
    it("carry data-design=aurora and non-empty cssVars", () => {
        ["theme-1", "hex"].forEach((key) => {
            const { container, unmount } = render(
                withThemes(() => <div />, { globals: { theme: key } })
            );
            const frames = container.querySelectorAll("[data-design='aurora']");
            expect(frames).toHaveLength(2);
            frames.forEach((frame) => {
                expect(frame.style.getPropertyValue("--primary-500")).not.toBe(
                    ""
                );
                expect(frame.style.background).toContain("var(--bg)");
            });
            unmount();
        });
    });
});

describe("README", () => {
    it("has an 'Adding a story' heading under the Storybook section", () => {
        const readme = read(path.join(root, "README.md"));
        const storybook = readme.indexOf("### Development with Storybook");
        const adding = readme.search(/^#+ Adding a story/m);
        expect(storybook).toBeGreaterThan(-1);
        expect(adding).toBeGreaterThan(storybook);
    });
});
