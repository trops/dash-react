/**
 * Panel scrolling is opt-in (DASH-279), checked on the real styles (no
 * mocks): a default Panel has no overflow scroll; `scrollable` gives it one,
 * and only one container in the tree scrolls.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Panel } from "./Panel";

const wrap = (node) =>
    render(
        <ThemeContext.Provider
            value={{ currentTheme: {}, themeVariant: "dark" }}
        >
            {node}
        </ThemeContext.Provider>
    );

const scrolls = (el) => /\boverflow-(y-)?(auto|scroll)\b/.test(el.className);
const panelOf = (text) => screen.getByText(text).closest(".dr-panel");

test("a default Panel doesn't scroll", () => {
    wrap(<Panel>Body</Panel>);
    expect(scrolls(panelOf("Body"))).toBe(false);
});

test("scrollable: the Panel is the scroll area", () => {
    wrap(<Panel scrollable>Long body</Panel>);
    expect(scrolls(panelOf("Long body"))).toBe(true);
});

test("a Panel holding a scrolling list doesn't scroll too (no scroll in a scroll)", () => {
    wrap(
        <Panel>
            <div className="overflow-y-auto" data-testid="list">
                Rows
            </div>
        </Panel>
    );
    const scrollers = [panelOf("Rows"), screen.getByTestId("list")].filter(
        scrolls
    );
    expect(scrollers).toEqual([screen.getByTestId("list")]);
});
