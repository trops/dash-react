/**
 * Card `title`, `actions` and `variant="outline"` (DASH-279): a section on a
 * settings screen is a flat bordered box with a bold heading.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Card } from "./Card";

const wrap = (node) =>
    render(
        <ThemeContext.Provider
            value={{ currentTheme: {}, themeVariant: "dark" }}
        >
            {node}
        </ThemeContext.Provider>
    );

test("title renders a heading that names the card", () => {
    wrap(
        <Card title="Starts when">
            <span>By hand</span>
        </Card>
    );
    const heading = screen.getByRole("heading", { name: "Starts when" });
    expect(heading).toHaveClass("text-sm", "font-semibold");
    expect(screen.getByRole("group", { name: "Starts when" })).toBeVisible();
});

test("actions sit in the title row", () => {
    wrap(
        <Card title="Skills" actions={<button type="button">Clear all</button>}>
            rows
        </Card>
    );
    const heading = screen.getByRole("heading", { name: "Skills" });
    const button = screen.getByRole("button", { name: "Clear all" });
    expect(heading.parentElement).toContainElement(button);
});

test("outline: flat, hairline border, no shadow, ~14px padding", () => {
    wrap(
        <Card variant="outline" testId="o" title="If it fails">
            x
        </Card>
    );
    const card = screen.getByTestId("o");
    expect(card).toHaveAttribute("data-variant", "outline");
    expect(card).toHaveClass("shadow-none", "px-4", "py-3", "rounded-xl");
    expect(card).toHaveClass("bg-transparent", "dr-role-hairline", "border");
});

test("outline padding can still be overridden", () => {
    wrap(
        <Card variant="outline" padding="p-2" testId="o">
            x
        </Card>
    );
    expect(screen.getByTestId("o")).toHaveClass("p-2");
});

test("existing callers are unchanged: no title row, default look", () => {
    wrap(<Card testId="c">Plain</Card>);
    const card = screen.getByTestId("c");
    expect(card).toHaveClass("p-6", "rounded-lg", "shadow-sm");
    expect(card).not.toHaveAttribute("data-variant");
    expect(card).not.toHaveAttribute("role");
    expect(screen.queryByRole("heading")).toBeNull();
});
