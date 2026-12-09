/**
 * designSystem.css — DASH-196 pins: the type and spacing scales exist, and
 * the variant rules never set a colour other than the design tokens.
 */
const fs = require("fs");
const path = require("path");

const css = fs.readFileSync(path.join(__dirname, "designSystem.css"), "utf8");

describe("designSystem.css scales", () => {
    test("defines the six type sizes and the spacing scale", () => {
        [11, 12, 13, 14, 16, 20, 24].forEach((n) =>
            expect(css).toMatch(new RegExp(`--fs-${n}: ${n}px;`))
        );
        [1, 2, 3, 4, 6, 8].forEach((n) =>
            expect(css).toMatch(new RegExp(`--sp-${n}: ${n * 4}px;`))
        );
    });
});

describe("variant rules (DASH-196)", () => {
    const section = css.slice(css.indexOf("DASH-196 — design pass"));
    test("use only tokens for colour, never a literal", () => {
        const colourDecls = section.match(
            /(?:^|\s)(?:color|background|border-color):[^;]+;/g
        );
        expect(colourDecls.length).toBeGreaterThan(10);
        colourDecls.forEach((d) =>
            expect(d).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i)
        );
    });
    test("cover panels, cards, tags, tables, tabs and stat cards", () => {
        [
            ".dr-panel.dr-v2",
            ".dr-panel.dr-v3",
            ".dr-card.dr-v2",
            ".dr-tag.dr-v2",
            ".dr-table th",
            ".dr-tabs-content",
            ".dr-stat",
        ].forEach((sel) => expect(section).toContain(sel));
    });
    test.each([
        ["dr-panel-header", "md", 14],
        ["dr-panel-header", "lg", 16],
        ["dr-panel-header", "xl", 20],
        ["dr-btn", "md", 13],
        ["dr-menu-item", "lg", 14],
        ["dr-tag", "md", 11], // DASH-309: the boards' 11px chips
        ["dr-badge", "lg", 13],
    ])("%s size=%s is %ipx", (cls, size, px) => {
        const re = new RegExp(
            String.raw`\.${cls}\[data-size="${size}"\][^{]*\{\s*font-size: var\(--fs-${px}\)`
        );
        expect(section).toMatch(re);
    });
});

describe("DASH-281 pins", () => {
    test("SectionLabel's sans variant and weight win inside a Panel", () => {
        // `.dr-panel .uppercase.tracking-wide` (mono, 500) matches a
        // SectionLabel in a panel; the sans and weight rules need the same
        // reach, or a label in a detail panel turns mono.
        [
            '.dr-panel .dr-section-label[data-variant="sans"]',
            '.dr-panel .dr-section-label[data-weight="regular"]',
            '.dr-panel .dr-section-label[data-weight="semibold"]',
        ].forEach((sel) => expect(css).toContain(sel));
        expect(
            css.indexOf('.dr-panel .dr-section-label[data-variant="sans"]')
        ).toBeGreaterThan(css.indexOf(".dr-panel .uppercase.tracking-wide"));
    });

    test("ActionMenu's outline trigger has its Aurora surface", () => {
        expect(css).toContain('.dr-action-menu[data-variant="outline"]');
    });
});
