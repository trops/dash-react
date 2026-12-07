/**
 * Panel scrolling is opt-in (DASH-279): a Panel scrolls only when it's the
 * one scroll area of its screen, so screens don't nest scroll boxes.
 */
import React from "react";
import { render } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";

const mockGetStyles = jest.fn(() => ({ string: "" }));
jest.mock("@dash/Utils", () => ({
    getStylesForItem: (...args) => mockGetStyles(...args),
    getUUID: (id, prefix) => id || `${prefix}-test-id`,
    themeObjects: { LAYOUT_CONTAINER: "layout-container" },
}));
jest.mock("@dash/Utils/themeObjects", () => ({
    themeObjects: { PANEL: "panel" },
}));

import { Panel } from "./Panel";

const panelScrollable = () =>
    mockGetStyles.mock.calls
        .filter(([item]) => item === "panel")
        .map(([, , opts]) => opts.scrollable);

const wrap = (node) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            {node}
        </ThemeContext.Provider>
    );

beforeEach(() => mockGetStyles.mockClear());

test("a Panel doesn't scroll unless asked", () => {
    wrap(<Panel>Body</Panel>);
    expect(panelScrollable()).toEqual([false]);
});

test("scrollable makes it the scroll area", () => {
    wrap(<Panel scrollable>Body</Panel>);
    expect(panelScrollable()).toEqual([true]);
});
