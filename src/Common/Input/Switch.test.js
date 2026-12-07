/**
 * Switches show on or off by their track (design guide), so they carry the
 * `dr-switch` hook and `data-checked` the Aurora styles key off — Switch and
 * all three Toggles.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Switch } from "./Switch";
import { Toggle, Toggle2, Toggle3 } from "../Toggle";
import { ThemeContext } from "@dash/Context/ThemeContext";

const wrap = (ui) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            {ui}
        </ThemeContext.Provider>
    );

describe("switch on/off hooks", () => {
    test("Switch", () => {
        wrap(
            <>
                <Switch ariaLabel="on" checked />
                <Switch ariaLabel="off" checked={false} />
            </>
        );
        const on = screen.getByRole("switch", { name: "on" });
        const off = screen.getByRole("switch", { name: "off" });
        expect(on).toHaveClass("dr-switch");
        expect(on).toHaveAttribute("data-checked", "true");
        expect(off).toHaveAttribute("data-checked", "false");
        expect(on.querySelector(".dr-switch-knob")).not.toBeNull();
    });

    test.each([
        ["Toggle", Toggle],
        ["Toggle2", Toggle2],
        ["Toggle3", Toggle3],
    ])("%s", (_n, T) => {
        wrap(
            <>
                <T ariaLabel="on" enabled setEnabled={() => {}} />
                <T ariaLabel="off" enabled={false} setEnabled={() => {}} />
            </>
        );
        const on = screen.getByRole("switch", { name: "on" });
        expect(on).toHaveClass("dr-switch");
        expect(on).toHaveAttribute("data-checked", "true");
        expect(screen.getByRole("switch", { name: "off" })).toHaveAttribute(
            "data-checked",
            "false"
        );
        expect(on.querySelector(".dr-switch-knob")).not.toBeNull();
    });
});

// DASH-279: the knob's position doesn't depend on Tailwind's base layer.
test("a checked Switch puts its knob on the right, an unchecked one on the left", () => {
    wrap(
        <>
            <Switch ariaLabel="on" checked />
            <Switch ariaLabel="off" checked={false} />
        </>
    );
    const knob = (name) =>
        screen.getByRole("switch", { name }).querySelector(".dr-switch-knob");
    expect(knob("on")).toHaveStyle({ transform: "translateX(1.5rem)" });
    expect(knob("on")).toHaveAttribute("data-knob", "on");
    expect(knob("off")).toHaveStyle({ transform: "translateX(0.25rem)" });
    expect(knob("off")).toHaveAttribute("data-knob", "off");
});

// DASH-280: label first, switch at the far right; Toggle is Switch.
describe("label first, and Toggle as an alias of Switch", () => {
    test('labelPosition="start": the label, then the switch at the far right', () => {
        const { container } = wrap(
            <Switch label="Always load" size="sm" labelPosition="start" />
        );
        const row = container.firstChild;
        const sw = screen.getByRole("switch", { name: "Always load" });
        expect(row.firstChild).toHaveTextContent("Always load");
        expect(row.lastChild).toBe(sw);
        expect(row).toHaveClass("justify-between");
        expect(row).toHaveAttribute("data-label-position", "start");
    });

    test('the default ("end") keeps the switch before its label', () => {
        const { container } = wrap(<Switch label="Dark mode" />);
        const row = container.firstChild;
        expect(row.firstChild).toBe(
            screen.getByRole("switch", { name: "Dark mode" })
        );
        expect(row).not.toHaveClass("justify-between");
    });

    test("a disabled Switch doesn't change", () => {
        const onChange = jest.fn();
        wrap(<Switch ariaLabel="x" disabled onChange={onChange} />);
        const sw = screen.getByRole("switch", { name: "x" });
        expect(sw).toBeDisabled();
        sw.click();
        expect(onChange).not.toHaveBeenCalled();
    });

    test("Toggle renders a Switch: enabled → checked, setEnabled → onChange", () => {
        const setEnabled = jest.fn();
        wrap(<Toggle text="Auto-update" enabled setEnabled={setEnabled} />);
        const sw = screen.getByRole("switch", { name: "Auto-update" });
        expect(sw).toHaveAttribute("aria-checked", "true");
        expect(sw.className).toContain("h-6 w-11");
        // Toggle's 20px knob, 2px in from each end.
        const knob = sw.querySelector(".dr-switch-knob");
        expect(knob.className).toContain("h-5 w-5");
        expect(knob).toHaveStyle({ transform: "translateX(22px)" });
        sw.click();
        expect(setEnabled).toHaveBeenCalledWith(false);
    });

    test("Toggle2 and Toggle3 keep their old track sizes; children name it", () => {
        wrap(
            <>
                <Toggle2 enabled={false} setEnabled={() => {}}>
                    Two
                </Toggle2>
                <Toggle3 text="Three" enabled={false} />
            </>
        );
        expect(screen.getByRole("switch", { name: "Two" }).className).toContain(
            "h-5 w-9"
        );
        const three = screen.getByRole("switch", { name: "Three" });
        expect(three.className).toContain("h-4 w-7");
        expect(three.querySelector(".dr-switch-knob").className).toContain(
            "h-3 w-3"
        );
        // Toggle3's label stays 12px with a 6px gap.
        expect(screen.getByText("Three")).toHaveClass("text-xs");
        expect(three.parentElement).toHaveClass("gap-1.5");
        // No setEnabled: clicking is harmless.
        three.click();
    });

    test('size="xs" is the 30×17 track, its knob 15px across when on', () => {
        wrap(<Switch ariaLabel="xs" size="xs" checked />);
        const sw = screen.getByRole("switch", { name: "xs" });
        expect(sw.className).toContain("h-[17px] w-[30px]");
        expect(sw.querySelector(".dr-switch-knob")).toHaveStyle({
            transform: "translateX(15px)",
        });
    });

    test("a disabled Toggle doesn't call setEnabled", () => {
        const setEnabled = jest.fn();
        wrap(
            <Toggle
                ariaLabel="off"
                enabled={false}
                setEnabled={setEnabled}
                disabled
            />
        );
        screen.getByRole("switch", { name: "off" }).click();
        expect(setEnabled).not.toHaveBeenCalled();
    });

    test("a Toggle's color overrides still apply (ThemeTitlePane's Dark toggle)", () => {
        wrap(
            <Toggle
                text="Dark"
                enabled={false}
                setEnabled={() => {}}
                theme={false}
                backgroundColor="bg-gray-900"
                hoverBackgroundColor="hover:bg-gray-900"
            />
        );
        const sw = screen.getByRole("switch", { name: "Dark" });
        // Off, the track is the hover color without its hover: prefix.
        expect(sw.className).toContain("bg-gray-900");
        expect(sw.className).not.toContain("hover:bg-gray-900");
    });
});
