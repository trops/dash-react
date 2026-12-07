/**
 * Tooltip, ButtonIcon3's tooltip and Checkbox's indeterminate state
 * (DASH-278).
 */
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Tooltip } from "./Composites/Tooltip";
import { ButtonIcon3 } from "./ButtonIcon";
import { Checkbox } from "./Input/Checkbox";

jest.mock("@fortawesome/react-fontawesome", () => ({
    FontAwesomeIcon: () => null,
}));

const wrap = (node) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            {node}
        </ThemeContext.Provider>
    );

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const hover = (el) => {
    fireEvent.mouseEnter(el);
    act(() => {
        jest.advanceTimersByTime(250);
    });
};

describe("Tooltip", () => {
    test("an element child gets aria-describedby, with no wrapper", () => {
        const { container } = wrap(
            <div data-testid="row" className="flex">
                <Tooltip content="Last synced 2 minutes ago">
                    <button type="button">Sync</button>
                </Tooltip>
            </div>
        );
        const button = screen.getByRole("button", { name: "Sync" });
        // The button is the row's direct child: no span around it.
        expect(button.parentElement).toBe(
            container.querySelector('[data-testid="row"]')
        );
        const tip = document.getElementById(
            button.getAttribute("aria-describedby")
        );
        expect(tip).toHaveAttribute("role", "tooltip");
        expect(tip).toHaveTextContent("Last synced 2 minutes ago");
        expect(button).toHaveAccessibleDescription("Last synced 2 minutes ago");
        expect(tip).not.toBeVisible();

        hover(button);
        expect(screen.getByRole("tooltip")).toBeVisible();
        fireEvent.mouseLeave(button);
        expect(tip).not.toBeVisible();
    });

    test("keeps the child's own handlers and description", () => {
        const onFocus = jest.fn();
        wrap(
            <>
                <span id="own">Own</span>
                <Tooltip content="More">
                    <button
                        type="button"
                        aria-describedby="own"
                        onFocus={onFocus}
                    >
                        Go
                    </button>
                </Tooltip>
            </>
        );
        const button = screen.getByRole("button", { name: "Go" });
        expect(button.getAttribute("aria-describedby")).toMatch(
            /^own dr-tooltip-/
        );
        fireEvent.focus(button);
        expect(onFocus).toHaveBeenCalled();
        fireEvent.keyDown(button, { key: "Escape" });
    });

    test("Escape hides it", () => {
        wrap(
            <Tooltip content="Hi">
                <button type="button">Go</button>
            </Tooltip>
        );
        const button = screen.getByRole("button", { name: "Go" });
        fireEvent.focus(button);
        act(() => {
            jest.advanceTimersByTime(250);
        });
        expect(screen.getByRole("tooltip")).toBeVisible();
        fireEvent.keyDown(button, { key: "Escape" });
        expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
    });

    test("a component child: the description goes on its button", () => {
        const Fancy = () => <button type="button">Fancy</button>;
        wrap(
            <Tooltip content="Opens the editor">
                <Fancy />
            </Tooltip>
        );
        const button = screen.getByRole("button", { name: "Fancy" });
        expect(button).toHaveAccessibleDescription("Opens the editor");
        // The wrapper adds no box.
        expect(button.parentElement).toHaveClass("contents");
    });
});

describe("ButtonIcon3 tooltip", () => {
    test("defaults to ariaLabel on an icon-only button", () => {
        wrap(<ButtonIcon3 icon="xmark" ariaLabel="Close" />);
        const button = screen.getByRole("button", { name: "Close" });
        // Same text as the name: not repeated as a description.
        expect(button).not.toHaveAttribute("aria-describedby");
        hover(button);
        expect(screen.getByRole("tooltip")).toHaveTextContent("Close");
        fireEvent.mouseLeave(button);
        expect(screen.queryByRole("tooltip")).toBeNull();
    });

    test("a tooltip that says more becomes the description", () => {
        wrap(
            <ButtonIcon3
                icon="trash"
                ariaLabel="Remove"
                tooltip="Remove (you can undo)"
            />
        );
        const button = screen.getByRole("button", { name: "Remove" });
        expect(button).toHaveAccessibleDescription("Remove (you can undo)");
        hover(button);
        expect(screen.getByRole("tooltip")).toHaveTextContent(
            "Remove (you can undo)"
        );
    });

    test("tooltip={false} turns it off; a button with text has none by default", () => {
        wrap(
            <>
                <ButtonIcon3 icon="xmark" ariaLabel="Close" tooltip={false} />
                <ButtonIcon3 icon="plus" text="Add" />
            </>
        );
        hover(screen.getByRole("button", { name: "Close" }));
        hover(screen.getByRole("button", { name: "Add" }));
        expect(screen.queryByRole("tooltip")).toBeNull();
    });
});

describe("Checkbox indeterminate", () => {
    test("sets the DOM property and reads as mixed", () => {
        const { rerender } = wrap(
            <Checkbox label="GitHub tools" indeterminate checked={false} />
        );
        const box = screen.getByRole("checkbox", { name: "GitHub tools" });
        expect(box.indeterminate).toBe(true);
        expect(box).toHaveAttribute("aria-checked", "mixed");
        expect(box).toBePartiallyChecked();

        rerender(
            <ThemeContext.Provider value={{ currentTheme: {} }}>
                <Checkbox label="GitHub tools" indeterminate={false} checked />
            </ThemeContext.Provider>
        );
        expect(box.indeterminate).toBe(false);
        expect(box).not.toHaveAttribute("aria-checked");
        expect(box).toBeChecked();
    });

    test("checked wins over indeterminate; ariaLabel names a bare box", () => {
        wrap(<Checkbox ariaLabel="Attach Size a task" indeterminate checked />);
        const box = screen.getByRole("checkbox", {
            name: "Attach Size a task",
        });
        expect(box.indeterminate).toBe(false);
        expect(box).toBeChecked();
    });

    test("clicking it reports the new value", () => {
        const onChange = jest.fn();
        wrap(
            <Checkbox
                label="GitHub tools"
                indeterminate
                checked={false}
                onChange={onChange}
            />
        );
        fireEvent.click(screen.getByRole("checkbox", { name: "GitHub tools" }));
        expect(onChange).toHaveBeenCalledWith(true, expect.anything());
    });
});
