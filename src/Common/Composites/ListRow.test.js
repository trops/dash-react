/**
 * ListRow on one line (DASH-278): a leading checkbox outside the row's
 * button, one always-visible control, and an expand arrow that shows the
 * details under the row.
 */
import React, { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { ListRow } from "./ListRow";

jest.mock("@fortawesome/react-fontawesome", () => ({
    FontAwesomeIcon: () => null,
}));

const wrap = (node) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            {node}
        </ThemeContext.Provider>
    );

const Expandable = ({ onClick = null, start = false }) => {
    const [open, setOpen] = useState(start);
    return (
        <ListRow
            title="Size a task"
            onClick={onClick}
            leading={<input type="checkbox" aria-label="Attach Size a task" />}
            control={
                <button
                    role="switch"
                    aria-checked="false"
                    aria-label="Always load"
                />
            }
            expanded={open}
            onToggle={setOpen}
            details={<p>Estimates a ticket in points.</p>}
        />
    );
};

describe("ListRow one line", () => {
    test("leading sits outside the row's button", () => {
        const onClick = jest.fn();
        wrap(<Expandable onClick={onClick} />);
        const box = screen.getByRole("checkbox", {
            name: "Attach Size a task",
        });
        const main = screen.getByRole("button", { name: /Size a task/ });
        expect(main.contains(box)).toBe(false);
        fireEvent.click(box);
        expect(onClick).not.toHaveBeenCalled();
    });

    test("the control is always shown, outside the row button and the hover-only actions", () => {
        const { container } = wrap(<Expandable />);
        const sw = screen.getByRole("switch", { name: "Always load" });
        expect(sw).toBeVisible();
        expect(sw.closest(".dr-list-row-control")).not.toBeNull();
        expect(sw.closest(".dr-list-row-trail")).toBeNull();
        expect(container.querySelector(".dr-list-row-main").contains(sw)).toBe(
            false
        );
    });

    test("the arrow toggles the details, with aria-expanded and aria-controls", () => {
        wrap(<Expandable onClick={() => {}} />);
        const arrow = screen.getByRole("button", { name: "Show details" });
        expect(arrow).toHaveAttribute("aria-expanded", "false");
        expect(arrow).not.toHaveAttribute("aria-controls");
        expect(screen.queryByText("Estimates a ticket in points.")).toBeNull();

        fireEvent.click(arrow);
        expect(arrow).toHaveAttribute("aria-expanded", "true");
        const details = screen.getByText(
            "Estimates a ticket in points."
        ).parentElement;
        expect(details).toHaveClass("dr-list-row-details");
        expect(arrow).toHaveAttribute("aria-controls", details.id);

        fireEvent.click(arrow);
        expect(screen.queryByText("Estimates a ticket in points.")).toBeNull();
    });

    test("without onClick, the title toggles the details too", () => {
        wrap(<Expandable />);
        const title = screen.getByRole("button", { name: "Size a task" });
        expect(title).toHaveAttribute("aria-expanded", "false");
        fireEvent.click(title);
        expect(title).toHaveAttribute("aria-expanded", "true");
        expect(
            screen.getByText("Estimates a ticket in points.")
        ).toBeInTheDocument();
    });

    test("with onClick, the title keeps its own action", () => {
        const onClick = jest.fn();
        wrap(<Expandable onClick={onClick} />);
        const title = screen.getByRole("button", { name: "Size a task" });
        expect(title).not.toHaveAttribute("aria-expanded");
        fireEvent.click(title);
        expect(onClick).toHaveBeenCalled();
        expect(screen.queryByText("Estimates a ticket in points.")).toBeNull();
    });

    test("one line: items centered and no meta line unless one is given", () => {
        const { container } = wrap(<ListRow title="Size a task" />);
        expect(container.querySelector(".dr-list-row")).toHaveClass(
            "items-center"
        );
        expect(container.querySelector(".dr-list-row-main")).toHaveClass(
            "items-center"
        );
        expect(container.querySelector(".dr-list-row-meta")).toBeNull();
    });

    test("no arrow without onToggle, and existing props still work", () => {
        const onClick = jest.fn();
        wrap(
            <ListRow
                title="Morning Brief"
                meta="1h ago"
                onClick={onClick}
                trailing={<button aria-label="Remove">x</button>}
            />
        );
        expect(
            screen.queryByRole("button", { name: "Show details" })
        ).toBeNull();
        const main = screen.getByRole("button", { name: /Morning Brief/ });
        expect(main).toHaveTextContent("1h ago");
        fireEvent.click(main);
        expect(onClick).toHaveBeenCalled();
    });
    test("size: md rows by default, lg rows for settings lists", () => {
        const { container } = wrap(
            <>
                <ListRow title="Default" />
                <ListRow title="Large" size="lg" />
            </>
        );
        const [md, lg] = container.querySelectorAll(".dr-list-row-main");
        expect(md).toHaveClass("py-2");
        expect(lg).toHaveClass("py-4");
        expect(lg).not.toHaveClass("py-2");
    });
    test("a ticked (chosen) row is tinted, never selected", () => {
        const { container } = wrap(
            <ListRow
                title="Size a task"
                chosen
                onClick={() => {}}
                leading={
                    <input
                        type="checkbox"
                        aria-label="Attach"
                        checked
                        readOnly
                    />
                }
            />
        );
        const row = container.querySelector(".dr-list-row");
        expect(row).toHaveClass("dr-list-row-chosen");
        expect(row).not.toHaveClass("dr-list-row-selected");
        expect(
            screen.getByRole("button", { name: "Size a task" })
        ).not.toHaveAttribute("aria-current");
    });

    // DASH-280
    test('size="sm" is a 32px row; flush drops the outer padding', () => {
        const { container } = wrap(
            <>
                <ListRow
                    title="Plain"
                    leading={<span>x</span>}
                    onToggle={() => {}}
                />
                <ListRow
                    title="Flush"
                    size="sm"
                    flush
                    leading={<span>x</span>}
                    onToggle={() => {}}
                />
            </>
        );
        const [plain, flush] = container.querySelectorAll(".dr-list-row");
        expect(plain.querySelector(".dr-list-row-lead")).toHaveClass("pl-2.5");
        expect(plain.querySelector(".dr-list-row-chevron")).toHaveClass("mr-2");
        expect(flush.querySelector(".dr-list-row-lead")).not.toHaveClass(
            "pl-2.5"
        );
        expect(flush.querySelector(".dr-list-row-chevron")).not.toHaveClass(
            "mr-2"
        );
        expect(flush.querySelector(".dr-list-row-main")).toHaveClass("py-1.5");
        expect(flush).toHaveAttribute("data-flush", "true");
    });
});
