/**
 * DASH-293: the settings-page parts dash-core's Bot settings use (PageHead,
 * Field, OneList, NumberStepper), SelectInput's singleLine and ChatAvatar's
 * palette colors.
 */
import React, { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { contrastRatio } from "@dash/Utils/colorMath";
import { PageHead } from "./PageHead";
import { Field } from "./Field";
import { OneList } from "./OneList";
import { NumberStepper } from "./NumberStepper";
import { ChatAvatar } from "./Chat";
import { SelectInput } from "../Input/SelectInput";
// The package root pulls in the code editor, which jest can't load; it
// re-exports this index.
import * as Package from "./index";

const { auroraColors } = require("../../../aurora-palette.cjs");

function renderWithTheme(ui) {
    return render(
        <ThemeContext.Provider
            value={{ currentTheme: {}, themeVariant: "dark" }}
        >
            {ui}
        </ThemeContext.Provider>
    );
}

describe("package exports", () => {
    it.each(["PageHead", "Field", "OneList", "NumberStepper"])(
        "exports %s",
        (name) => {
            expect(typeof Package[name]).toBe("function");
        }
    );
});

describe("PageHead", () => {
    it("renders the title as an h1 and both boxes", () => {
        renderWithTheme(
            <PageHead
                title="Skills"
                what="Know-how it loads."
                when="It keeps getting work wrong."
                testId="head"
            />
        );
        expect(
            screen.getByRole("heading", { level: 1, name: "Skills" })
        ).toBeInTheDocument();
        expect(screen.getByText("What this is")).toBeInTheDocument();
        expect(screen.getByText("When you'd change it")).toBeInTheDocument();
        expect(screen.getByTestId("head")).toHaveClass("grid-cols-2");
    });

    it("shows only the boxes it's given, and none without text", () => {
        const { rerender } = renderWithTheme(
            <PageHead title="SOUL.md" what="Who it is." testId="head" />
        );
        expect(screen.getByText("What this is")).toBeInTheDocument();
        expect(screen.queryByText("When you'd change it")).toBeNull();
        expect(screen.getByTestId("head")).toHaveClass("grid-cols-1");
        rerender(
            <ThemeContext.Provider
                value={{ currentTheme: {}, themeVariant: "dark" }}
            >
                <PageHead title="SOUL.md" testId="head" />
            </ThemeContext.Provider>
        );
        expect(screen.queryByTestId("head")).toBeNull();
        expect(screen.getByRole("heading", { name: "SOUL.md" })).toBeVisible();
    });
});

describe("Field", () => {
    it("puts the label, then the hint, then the control", () => {
        renderWithTheme(
            <Field label="Name" hint="Shown everywhere." testId="f">
                <input aria-label="Name" />
            </Field>
        );
        const f = screen.getByTestId("f");
        expect(f).toHaveClass("flex", "flex-col", "gap-1.5");
        const kids = Array.from(f.children);
        expect(kids[0]).toHaveTextContent("Name");
        expect(kids[0]).toHaveClass("text-sm", "font-semibold");
        expect(kids[1]).toHaveTextContent("Shown everywhere.");
        expect(kids[1]).toHaveClass("text-sm");
        expect(kids[2].tagName).toBe("INPUT");
    });

    it("puts the hint under the control with hintBelow", () => {
        renderWithTheme(
            <Field label="Name" hint="Below." hintBelow testId="f">
                <input aria-label="Name" />
            </Field>
        );
        const kids = Array.from(screen.getByTestId("f").children);
        expect(kids[1].tagName).toBe("INPUT");
        expect(kids[2]).toHaveTextContent("Below.");
    });
});

describe("OneList", () => {
    const items = (prefix, n) =>
        Array.from({ length: n }, (_, i) => ({
            key: `${prefix}${i}`,
            name: `${prefix} ${i}`,
        }));
    const row = (item) => <span>{item.name}</span>;

    it("draws each section as a labelled group with its rows", () => {
        renderWithTheme(
            <OneList
                testId="list"
                renderRow={row}
                sections={[
                    { label: "Attached", items: items("a", 2) },
                    { label: "Library", items: items("l", 1) },
                    { label: "Empty", items: [] },
                ]}
            />
        );
        expect(screen.getByRole("group", { name: "Attached" })).toBeVisible();
        expect(screen.getByRole("group", { name: "Library" })).toBeVisible();
        expect(screen.queryByRole("group", { name: "Empty" })).toBeNull();
        expect(screen.getByText("l 0")).toBeInTheDocument();
        // No scroll of its own.
        expect(screen.getByTestId("list").className).not.toMatch(
            /overflow-(y-)?(auto|scroll)/
        );
    });

    it('hides rows past initialCount behind "Show N more" (uncontrolled)', () => {
        const onShowAll = jest.fn();
        renderWithTheme(
            <OneList
                renderRow={row}
                initialCount={3}
                onShowAll={onShowAll}
                sections={[
                    { label: "Attached", items: items("a", 2) },
                    { label: "Library", items: items("l", 4) },
                ]}
            />
        );
        expect(screen.getByText("l 0")).toBeInTheDocument();
        expect(screen.queryByText("l 1")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Show 3 more" }));
        expect(onShowAll).toHaveBeenCalled();
        expect(screen.getByText("l 3")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /more/ })).toBeNull();
    });

    it("follows a controlled showAll", () => {
        function Controlled() {
            const [all, setAll] = useState(false);
            return (
                <OneList
                    renderRow={row}
                    initialCount={1}
                    showAll={all}
                    onShowAll={() => setAll(true)}
                    sections={[{ label: "Library", items: items("l", 3) }]}
                />
            );
        }
        renderWithTheme(<Controlled />);
        fireEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
        expect(screen.getByText("l 2")).toBeInTheDocument();
    });

    it("puts a Clear all link in a section's heading", () => {
        const clear = jest.fn();
        renderWithTheme(
            <OneList
                renderRow={row}
                sections={[
                    {
                        label: "Attached",
                        items: items("a", 1),
                        onClearAll: clear,
                    },
                    { label: "Library", items: items("l", 1) },
                ]}
            />
        );
        const b = screen.getByRole("button", { name: "Clear all: Attached" });
        expect(b).toHaveTextContent("Clear all");
        fireEvent.click(b);
        expect(clear).toHaveBeenCalled();
        expect(
            screen.getAllByRole("button", { name: /Clear all/ })
        ).toHaveLength(1);
    });

    it("draws Clear all at 14px with a 16px line, in the strong accent (DASH-294)", () => {
        renderWithTheme(
            <OneList
                renderRow={row}
                sections={[
                    {
                        label: "Attached",
                        items: items("a", 1),
                        onClearAll: () => {},
                    },
                ]}
            />
        );
        const b = screen.getByRole("button", { name: "Clear all: Attached" });
        // lg is Aurora's 14px button text; text-sm is 14px outside it.
        expect(b).toHaveAttribute("data-size", "lg");
        expect(b).toHaveClass("text-sm", "leading-4", "py-0");
        // No taller than the 16px line: the heading row keeps its height.
        expect(b.className).not.toMatch(/(^|\s)py-[1-9]/);
        expect(b).toHaveClass("dr-role-accent-strong");
        expect(b).not.toHaveClass("dr-role-accent");
    });

    it("shows `empty` when no section has rows", () => {
        renderWithTheme(
            <OneList
                renderRow={row}
                empty="Nothing yet."
                sections={[{ label: "Attached", items: [] }]}
            />
        );
        expect(screen.getByText("Nothing yet.")).toBeInTheDocument();
    });
});

describe("NumberStepper", () => {
    function Stepper(props) {
        const [v, setV] = useState(props.start);
        return <NumberStepper value={v} onChange={setV} {...props} />;
    }

    it("steps within min and max with 30px outline ButtonIcon3s", () => {
        renderWithTheme(
            <Stepper start={10} min={5} max={15} step={5} unit="turns" />
        );
        const less = screen.getByRole("button", { name: "Fewer turns" });
        const more = screen.getByRole("button", { name: "More turns" });
        for (const b of [less, more]) {
            expect(b).toHaveClass("dr-btn-icon", "dr-v3");
            expect(b).toHaveAttribute("data-variant", "outline");
            expect(b).toHaveAttribute("data-size", "sm");
            expect(b).not.toHaveAttribute("data-padding");
        }
        fireEvent.click(more);
        expect(screen.getByText("15")).toHaveClass("font-mono");
        expect(more).toBeDisabled();
        fireEvent.click(less);
        fireEvent.click(less);
        expect(screen.getByText("5")).toBeInTheDocument();
        expect(less).toBeDisabled();
    });

    it('says "Default" at the default and offers "Use default (N)" otherwise', () => {
        renderWithTheme(<Stepper start={40} step={5} defaultValue={40} />);
        expect(screen.getByText("Default")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Increase" }));
        expect(screen.queryByText("Default")).toBeNull();
        fireEvent.click(
            screen.getByRole("button", { name: "Use default (40)" })
        );
        expect(screen.getByText("40")).toBeInTheDocument();
        expect(screen.getByText("Default")).toBeInTheDocument();
    });

    it("takes its own default words, isDefault and onUseDefault", () => {
        const use = jest.fn();
        renderWithTheme(
            <NumberStepper
                value={15}
                isDefault={false}
                defaultValue={40}
                onUseDefault={use}
                useDefaultTitle="Use Dash default (40)"
                defaultHint="Dash default"
            />
        );
        fireEvent.click(
            screen.getByRole("button", { name: "Use Dash default (40)" })
        );
        expect(use).toHaveBeenCalled();
    });

    it("shows nothing after the value without a default", () => {
        renderWithTheme(
            <NumberStepper value={2} ariaLabel="Workers" testId="s" />
        );
        expect(screen.getByRole("group", { name: "Workers" })).toBeVisible();
        expect(screen.getAllByRole("button")).toHaveLength(2);
    });
});

describe("SelectInput singleLine", () => {
    const options = [
        { value: "a", label: "Default", description: "now Opus 5.5" },
        { value: "b", label: "Fast", description: "cheaper" },
    ];

    it("shows the chosen option's description by default", () => {
        renderWithTheme(
            <SelectInput ariaLabel="Model" value="a" options={options} />
        );
        expect(screen.getByText("now Opus 5.5")).toBeInTheDocument();
    });

    it("keeps the field to the label with singleLine; the list still has it", () => {
        renderWithTheme(
            <SelectInput
                singleLine
                ariaLabel="Model"
                value="a"
                options={options}
            />
        );
        expect(screen.queryByText("now Opus 5.5")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Model" }));
        expect(screen.getByText("now Opus 5.5")).toBeInTheDocument();
    });
});

describe("ChatAvatar palette colors", () => {
    const families = Object.keys(auroraColors());

    it("keeps the accent default and amber unchanged", () => {
        const { container } = renderWithTheme(
            <>
                <ChatAvatar>A</ChatAvatar>
                <ChatAvatar color="amber">B</ChatAvatar>
            </>
        );
        const [accent, amber] = container.querySelectorAll(".dr-chat-avatar");
        expect(accent).not.toHaveAttribute("data-color");
        expect(accent.className).not.toMatch(/palette|amber/);
        expect(amber).toHaveClass("dr-chat-avatar-amber");
        expect(amber.className).not.toMatch(/palette/);
    });

    it("falls back to the accent for an unknown name", () => {
        const { container } = renderWithTheme(
            <ChatAvatar color="chartreuse">C</ChatAvatar>
        );
        expect(
            container.querySelector(".dr-chat-avatar").className
        ).not.toMatch(/palette/);
    });

    it.each(families.filter((f) => f !== "amber"))(
        "%s: 400 with dark ink, 700 with white ink, 4.5:1 or better",
        (family) => {
            const { container } = renderWithTheme(
                <ChatAvatar color={family}>Tr</ChatAvatar>
            );
            const el = container.querySelector(".dr-chat-avatar");
            expect(el).toHaveClass("dr-chat-avatar-palette");
            expect(el).toHaveAttribute("data-color", family);
            // Each class names the family's 400 and 700 (spelled out here in
            // pieces so Tailwind doesn't read this file's text as a class).
            const fill = (v, n) =>
                [
                    "[--dr-avatar-",
                    v,
                    ":theme(colors.",
                    family,
                    ".",
                    n,
                    ")]",
                ].join("");
            expect(el.className).toContain(fill("fill", 400));
            expect(el.className).toContain(fill("fill-light", 700));
            const scale = auroraColors()[family];
            // The inks designSystem.css sets on .dr-chat-avatar-palette.
            expect(contrastRatio(scale[400], "#11131a")).toBeGreaterThanOrEqual(
                4.5
            );
            expect(contrastRatio(scale[700], "#ffffff")).toBeGreaterThanOrEqual(
                4.5
            );
        }
    );
});

// DASH-294: the strong accent keeps 4.5:1 on an outline card's fill in light
// mode, with the default Storybook theme's (theme-1) blue accent text.
describe("strong accent text contrast", () => {
    const css = require("fs").readFileSync(
        require("path").join(__dirname, "../../designSystem.css"),
        "utf8"
    );
    const rgb = (hex) =>
        [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const hex = (c) =>
        "#" +
        c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    // `pct`% of a over b, as color-mix(in srgb) or alpha compositing.
    const mix = (a, pct, b) =>
        hex(
            rgb(a).map((v, i) => v * (pct / 100) + rgb(b)[i] * (1 - pct / 100))
        );
    const colors = require("tailwindcss/colors");

    it("mixes accent text a fifth toward the text color in light mode", () => {
        expect(css).toMatch(
            /\[data-mode="light"\] \.dr-role-accent-strong[\s\S]*?color-mix\(\s*in srgb,\s*var\(--accent-text\) 80%,\s*var\(--text\)\s*\)/
        );
    });

    it("passes 4.5:1 on the outline card fill where plain accent text doesn't", () => {
        const text = "#1a1d23"; // light --text
        const accentText = colors.blue[600]; // theme-1's light --accent-text
        // theme-1's light page: gray-100 at 24% into Aurora's #f6f7fb, under
        // the outline card's --raised-2 (rgba(16, 18, 24, 0.04)).
        const page = mix(colors.gray[100], 24, "#f6f7fb");
        const card = mix("#101218", 4, page);
        const strong = mix(accentText, 80, text);
        expect(contrastRatio(accentText, card)).toBeLessThan(4.5);
        expect(contrastRatio(strong, card)).toBeGreaterThanOrEqual(4.5);
    });
});
