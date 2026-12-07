/**
 * Sidebar.Item `attention` and `danger` (DASH-279): a dot that names itself,
 * and red text; Sidebar.Group labels with SectionLabel in the body font.
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Sidebar } from "./Sidebar";

const wrap = (node, themeVariant = "dark") =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {}, themeVariant }}>
            <Sidebar>
                <Sidebar.Content>{node}</Sidebar.Content>
            </Sidebar>
        </ThemeContext.Provider>
    );

test("attention: a dot with an accessible name, inside the item", () => {
    wrap(<Sidebar.Item attention>Spending</Sidebar.Item>);
    const item = screen.getByRole("button", { name: /Spending/ });
    const dot = screen.getByRole("img", { name: "Needs attention" });
    expect(item).toContainElement(dot);
    expect(item).toHaveAccessibleName("Spending Needs attention");
});

test("no attention: no dot", () => {
    wrap(<Sidebar.Item>Activity</Sidebar.Item>);
    expect(screen.queryByRole("img")).toBeNull();
});

test.each([
    ["dark", "text-red-400"],
    ["light", "text-red-700"],
])("danger (%s): red text, still a working button", (mode, red) => {
    const onClick = jest.fn();
    wrap(
        <Sidebar.Item danger onClick={onClick}>
            Delete bot…
        </Sidebar.Item>,
        mode
    );
    const del = screen.getByRole("button", { name: "Delete bot…" });
    expect(del).toHaveAttribute("data-danger", "true");
    expect(del).toHaveClass(red);
    fireEvent.click(del);
    expect(onClick).toHaveBeenCalledTimes(1);
});

test("a group is named by its label, drawn with SectionLabel (sans, regular)", () => {
    wrap(
        <Sidebar.Group label="Watch">
            <Sidebar.Item>Activity</Sidebar.Item>
        </Sidebar.Group>
    );
    const group = screen.getByRole("group", { name: "Watch" });
    const label = screen.getByText("Watch");
    expect(group).toContainElement(label);
    expect(label).toHaveClass("dr-section-label");
    expect(label).toHaveAttribute("data-variant", "sans");
    expect(label).toHaveAttribute("data-weight", "regular");
});
