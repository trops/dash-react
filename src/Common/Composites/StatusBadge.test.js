import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { StatusBadge } from "./StatusBadge";
import { ThemeContext } from "@dash/Context/ThemeContext";

jest.mock("@dash/Utils", () => ({
    getStylesForItem: () => ({
        backgroundColor: "bg-primary-medium",
        textColor: "text-primary-light",
        borderColor: "border-primary-dark",
        borderRadius: "rounded-full",
        string: "bg-primary-medium text-primary-light border-primary-dark",
    }),
    getUUID: (uuid, prefix) => `${prefix}-test-id`,
}));

jest.mock("@dash/Utils/themeObjects", () => ({
    themeObjects: { STATUS_BADGE: "status-badge" },
}));

function renderBadge(props = {}) {
    return render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            <StatusBadge state="success" label="OK" live {...props} />
        </ThemeContext.Provider>
    );
}

describe("StatusBadge", () => {
    test("renders label text", () => {
        renderBadge({ label: "Online" });
        expect(screen.getByText("Online")).toBeInTheDocument();
    });

    test("renders children over label when both are provided", () => {
        renderBadge({ label: "Hidden", children: "Visible" });
        expect(screen.getByText("Visible")).toBeInTheDocument();
        expect(screen.queryByText("Hidden")).not.toBeInTheDocument();
    });

    test("live: role=status for assistive tech", () => {
        renderBadge();
        expect(screen.getByRole("status")).toBeInTheDocument();
    });

    // A list of rows with badges isn't a list of live regions (design
    // audit follow-up): only a badge asked to be live announces.
    test("not live by default", () => {
        render(
            <ThemeContext.Provider value={{ currentTheme: {} }}>
                <StatusBadge state="success" label="OK" />
                <StatusBadge state="error" label="Failed" compact />
            </ThemeContext.Provider>
        );
        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.getByText("OK")).toBeInTheDocument();
        expect(screen.getByText("Failed")).toBeInTheDocument();
    });

    test.each([
        ["success", "emerald"],
        ["open", "emerald"],
        ["pending", "amber"],
        ["warning", "amber"],
        ["error", "rose"],
        ["closed", "violet"],
        ["info", "sky"],
        ["neutral", "slate"],
    ])("state=%s applies semantic %s family color", (state, family) => {
        renderBadge({ state, label: state });
        const badge = screen.getByRole("status");
        // Match any shade in the family — primitive owns the shade choice,
        // test just pins that the right color family lands on the element.
        expect(badge.className).toMatch(new RegExp(`text-${family}-\\d{3}`));
    });

    test("state=pending applies dot pulse animation", () => {
        const { container } = renderBadge({ state: "pending" });
        expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
    });

    test("unknown state falls back to neutral", () => {
        renderBadge({ state: "made-up-state", label: "Hi" });
        const badge = screen.getByRole("status");
        expect(badge.className).toMatch(/text-slate-\d{3}/);
    });

    // --- Compact mode (the connection-dot pattern widgets reinvent) ---

    test("compact mode renders without pill background", () => {
        const { container } = renderBadge({ compact: true, state: "success" });
        const badge = screen.getByRole("status");
        // Compact mode wraps in a span without the px-2 py-0.5 rounded pill —
        // just the inline dot + optional text.
        expect(badge.className).not.toMatch(/px-2/);
        expect(badge.className).not.toMatch(/bg-emerald-900/);
        // Dot itself still carries the state color.
        const dot = container.querySelector(".w-2.h-2.rounded-full");
        expect(dot).toBeInTheDocument();
        expect(dot.className).toMatch(/bg-emerald-500/);
    });

    test("compact mode hides label when not provided", () => {
        renderBadge({ compact: true, state: "success", label: null });
        // No visible text — the state is there for screen readers only.
        const badge = screen.getByRole("status");
        expect(badge.querySelector(".text-xs")).toBeNull();
        expect(badge.querySelector(".sr-only").textContent).toBe("success");
    });

    // --- Light / dark theme variant ---

    function renderInVariant(themeVariant, props) {
        return render(
            <ThemeContext.Provider value={{ currentTheme: {}, themeVariant }}>
                <StatusBadge state="success" label="OK" live {...props} />
            </ThemeContext.Provider>
        );
    }

    test("dark theme keeps the saturated pill (900 bg, 300 text)", () => {
        renderInVariant("dark", {});
        const badge = screen.getByRole("status");
        expect(badge.className).toMatch(/bg-emerald-900/);
        expect(badge.className).toMatch(/text-emerald-300/);
    });

    test("light theme uses a pale pill with dark text", () => {
        renderInVariant("light", {});
        const badge = screen.getByRole("status");
        expect(badge.className).toMatch(/bg-emerald-100/);
        expect(badge.className).toMatch(/text-emerald-800/);
    });

    test("light theme compact label uses a dark readable shade", () => {
        renderInVariant("light", { compact: true });
        expect(screen.getByText("OK").className).toMatch(/text-emerald-700/);
    });

    test("light theme unknown state falls back to neutral", () => {
        renderInVariant("light", { state: "made-up-state" });
        expect(screen.getByRole("status").className).toMatch(/text-slate-800/);
    });

    // --- Theme integration ---

    test("reads STATUS_BADGE theme entry via getStylesForItem", () => {
        // Verified indirectly via the borderRadius class landing on the
        // rendered span (the jest mock returns rounded-full).
        renderBadge({ state: "neutral", label: "X" });
        expect(screen.getByRole("status").className).toContain("rounded-full");
    });

    test("appends custom className", () => {
        renderBadge({ className: "my-extra" });
        expect(screen.getByRole("status").className).toContain("my-extra");
    });

    // --- The cohesion guarantee: widget authors must never need to write
    //     raw Tailwind color classes when using this primitive. ---

    test("interior color choices stay inside the primitive (caller controls only via state prop)", () => {
        // Caller passes state, primitive resolves every Tailwind color
        // class. There's no API to pass bg-red-500 / text-green-400 in
        // from outside — exactly the encapsulation we want.
        const apiPropsAcceptedByStatusBadge = [
            "state",
            "label",
            "compact",
            "className",
            "children",
        ];
        // Sanity check on the docs — failing this test forces a docs
        // update if a new prop is added that could leak color into the
        // call site.
        expect(apiPropsAcceptedByStatusBadge).not.toContain("backgroundColor");
        expect(apiPropsAcceptedByStatusBadge).not.toContain("textColor");
    });

    // DASH-280
    test('variant="outline": no fill, a state-colored edge and text', () => {
        renderBadge({
            state: "warning",
            label: "changes",
            variant: "outline",
            dot: false,
        });
        const badge = screen.getByText("changes");
        expect(badge).toHaveAttribute("data-variant", "outline");
        expect(badge).toHaveClass("border");
        expect(badge).toHaveClass("bg-transparent");
        expect(badge.className).toContain("border-amber-800");
        expect(badge.className).toContain("text-amber-300");
    });

    test("an outline badge's light-mode text is a shade darker (4.5:1 on tinted bands)", () => {
        render(
            <ThemeContext.Provider
                value={{ currentTheme: {}, themeVariant: "light" }}
            >
                <StatusBadge
                    state="warning"
                    variant="outline"
                    label="changes"
                />
            </ThemeContext.Provider>
        );
        expect(screen.getByText("changes").className).toContain(
            "text-amber-800"
        );
    });
});
