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
    // SubHeading3 as an h3; Aurora sets it to 14px semibold.
    expect(heading.tagName).toBe("H3");
    expect(heading).toHaveClass("dr-heading", "dr-card-title");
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

test("outline: flat, hairline border, well fill, no shadow, ~14px padding", () => {
    wrap(
        <Card variant="outline" testId="o" title="If it fails">
            x
        </Card>
    );
    const card = screen.getByTestId("o");
    expect(card).toHaveAttribute("data-variant", "outline");
    expect(card).toHaveClass("shadow-none", "px-4", "py-3", "rounded-lg");
    expect(card).toHaveClass("dr-role-well", "dr-role-hairline", "border");
});

test("outline with padding p-0: a list sits flush to the border", () => {
    wrap(
        <Card variant="outline" padding="p-0" testId="o">
            <div data-testid="row">row</div>
        </Card>
    );
    const card = screen.getByTestId("o");
    expect(card).toHaveClass("p-0");
    expect(card).not.toHaveClass("px-4");
    expect(card.firstChild).toBe(screen.getByTestId("row"));
});

test("existing callers are unchanged: no title row, default look", () => {
    wrap(<Card testId="c">Plain</Card>);
    const card = screen.getByTestId("c");
    expect(card).toHaveClass("p-6", "rounded-lg", "shadow-sm");
    expect(card).not.toHaveAttribute("data-variant");
    expect(card).not.toHaveAttribute("role");
    expect(screen.queryByRole("heading")).toBeNull();
});
