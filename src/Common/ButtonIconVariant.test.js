/**
 * ButtonIcon3 `variant` (DASH-279): "outline" is a bordered square for a
 * window's header actions; "primary" is the same square in the accent.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { ButtonIcon3 } from "./ButtonIcon";

const wrap = (node) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            {node}
        </ThemeContext.Provider>
    );

test.each(["outline", "primary"])("variant=%s: bordered, marked", (v) => {
    wrap(<ButtonIcon3 icon="play" ariaLabel="Run now" variant={v} />);
    const b = screen.getByRole("button", { name: "Run now" });
    expect(b).toHaveAttribute("data-variant", v);
    expect(b).toHaveClass(`dr-btn-icon-${v}`, "border");
});

test("no variant: unchanged", () => {
    wrap(<ButtonIcon3 icon="xmark" ariaLabel="Close" />);
    const b = screen.getByRole("button", { name: "Close" });
    expect(b).not.toHaveAttribute("data-variant");
    expect(b.className).not.toMatch(/dr-btn-icon-(outline|primary)/);
});

// DASH-298: a destructive icon action is marked for the soft red.
test("danger: marked for the destructive style; off by default", () => {
    wrap(
        <ButtonIcon3
            icon="trash"
            ariaLabel="Delete provider"
            variant="outline"
            danger
        />
    );
    expect(
        screen.getByRole("button", { name: "Delete provider" })
    ).toHaveAttribute("data-danger", "true");
    wrap(<ButtonIcon3 icon="plug" ariaLabel="Edit connection" />);
    expect(
        screen.getByRole("button", { name: "Edit connection" })
    ).not.toHaveAttribute("data-danger");
});
