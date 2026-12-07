/**
 * DASH-280: DataList.Item align="start" puts the value beside its label (a
 * details grid); the default keeps the value at the right.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { DataList } from "./DataList";
import { ThemeContext } from "@dash/Context/ThemeContext";

const wrap = (ui) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            <DataList>{ui}</DataList>
        </ThemeContext.Provider>
    );

test("by default the value sits at the right", () => {
    wrap(<DataList.Item label="Status" value="On" />);
    const dd = screen.getByText("On");
    expect(dd).toHaveClass("text-right");
    expect(dd.parentElement).toHaveClass("justify-between");
    expect(dd.parentElement).toHaveClass("py-2.5");
});

test('align="start": the value beside a fixed-width label, left aligned', () => {
    wrap(
        <DataList.Item
            label="Loads when"
            value="A new ticket arrives"
            align="start"
            labelWidth="w-28"
            padding="py-0.5"
        />
    );
    const dd = screen.getByText("A new ticket arrives");
    expect(dd).toHaveClass("text-left");
    expect(dd).not.toHaveClass("text-right");
    expect(dd.parentElement).not.toHaveClass("justify-between");
    expect(dd.parentElement).toHaveClass("py-0.5");
    expect(dd.parentElement).toHaveAttribute("data-align", "start");
    expect(screen.getByText("Loads when")).toHaveClass("w-28");
});
