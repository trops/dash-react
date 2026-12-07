/**
 * DASH-284: shared parts brought to the mockups. New options default to the
 * old behaviour; these pin both sides.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Button, Button2, Button3 } from "./Button";
import { ButtonIcon3 } from "./ButtonIcon";
import { AlertBanner } from "./AlertBanner";
import { WidgetChrome } from "./WidgetChrome";
import { StatusBadge } from "./Composites/StatusBadge";
import { SelectInput } from "./Input/SelectInput";

function renderWithTheme(ui) {
    return render(
        <ThemeContext.Provider
            value={{ currentTheme: {}, themeVariant: "dark" }}
        >
            {ui}
        </ThemeContext.Provider>
    );
}

describe.each([
    ["Button", Button],
    ["Button2", Button2],
    ["Button3", Button3],
])("%s padding and danger (DASH-284)", (_name, Component) => {
    it("honours the padding prop and marks the button as custom-padded", () => {
        renderWithTheme(<Component title="Go" padding="px-1 py-0.5" />);
        const b = screen.getByRole("button", { name: "Go" });
        expect(b.className).toContain("px-1 py-0.5");
        expect(b).toHaveAttribute("data-padding", "custom");
    });

    it("has no data-padding by default, so the size's height applies", () => {
        renderWithTheme(<Component title="Go" />);
        expect(screen.getByRole("button", { name: "Go" })).not.toHaveAttribute(
            "data-padding"
        );
    });

    it('danger="text" is the quiet red look; danger stays the soft fill', () => {
        renderWithTheme(
            <>
                <Component title="Remove" danger="text" />
                <Component title="Delete" danger />
            </>
        );
        const quiet = screen.getByRole("button", { name: "Remove" });
        const soft = screen.getByRole("button", { name: "Delete" });
        expect(quiet).toHaveClass("dr-btn-danger", "dr-btn-danger-text");
        expect(soft).toHaveClass("dr-btn-danger");
        expect(soft).not.toHaveClass("dr-btn-danger-text");
    });
});

describe("ButtonIcon3 shape (DASH-284)", () => {
    it('sets data-shape="square" only when asked', () => {
        renderWithTheme(
            <>
                <ButtonIcon3 text="M" ariaLabel="Monday" shape="square" />
                <ButtonIcon3 text="T" ariaLabel="Tuesday" />
            </>
        );
        expect(screen.getByRole("button", { name: "Monday" })).toHaveAttribute(
            "data-shape",
            "square"
        );
        expect(
            screen.getByRole("button", { name: "Tuesday" })
        ).not.toHaveAttribute("data-shape");
    });
});

describe("AlertBanner quiet (DASH-284)", () => {
    it("has an even 1px edge and no left bar", () => {
        renderWithTheme(<AlertBanner variant="error" quiet message="Gone" />);
        const alert = screen.getByRole("alert");
        expect(alert).toHaveClass("dr-alert-banner-quiet", "border");
        expect(alert.className).not.toContain("border-l-4");
        expect(alert).toHaveAttribute("data-status", "error");
    });

    it("keeps the left bar by default", () => {
        renderWithTheme(<AlertBanner variant="error" message="Gone" />);
        expect(screen.getByRole("alert").className).toContain("border-l-4");
    });
});

describe("StatusBadge dot (DASH-284)", () => {
    it("shows the dot by default and drops it with dot={false}", () => {
        const { container, rerender } = renderWithTheme(
            <StatusBadge state="success">Done</StatusBadge>
        );
        expect(container.querySelector("span[aria-hidden]")).not.toBeNull();
        rerender(
            <ThemeContext.Provider
                value={{ currentTheme: {}, themeVariant: "dark" }}
            >
                <StatusBadge state="success" dot={false}>
                    Done
                </StatusBadge>
            </ThemeContext.Provider>
        );
        expect(container.querySelector("span[aria-hidden]")).toBeNull();
        expect(screen.getByText("Done")).toBeInTheDocument();
    });
});

describe("WidgetChrome divider (DASH-284)", () => {
    it("draws the header line by default and drops it with divider={false}", () => {
        const { container, rerender } = renderWithTheme(
            <WidgetChrome title="Open tickets">x</WidgetChrome>
        );
        expect(container.querySelector(".border-b")).not.toBeNull();
        rerender(
            <ThemeContext.Provider
                value={{ currentTheme: {}, themeVariant: "dark" }}
            >
                <WidgetChrome title="Open tickets" divider={false}>
                    x
                </WidgetChrome>
            </ThemeContext.Provider>
        );
        expect(container.querySelector(".border-b")).toBeNull();
    });
});

describe("SelectInput size and variant (DASH-284)", () => {
    const options = [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
    ];

    it('size="sm" is the dense 32px field', () => {
        renderWithTheme(
            <SelectInput ariaLabel="Pick" options={options} size="sm" />
        );
        const select = screen.getByRole("combobox", { name: "Pick" });
        expect(select.className).toContain("py-[5px]");
        expect(select.className).not.toContain("py-2");
    });

    it('variant="heading" is marked for the borderless title look', () => {
        renderWithTheme(
            <SelectInput
                ariaLabel="Workflow"
                options={options}
                variant="heading"
            />
        );
        const select = screen.getByRole("combobox", { name: "Workflow" });
        expect(select).toHaveAttribute("data-variant", "heading");
        expect(select.className).toContain("text-lg");
    });

    it("an explicit padding still wins over size", () => {
        renderWithTheme(
            <SelectInput
                ariaLabel="Pick"
                options={options}
                size="sm"
                padding="px-1 py-1"
            />
        );
        const select = screen.getByRole("combobox", { name: "Pick" });
        expect(select.className).toContain("px-1 py-1");
        expect(select.className).not.toContain("py-[5px]");
    });
});
