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

// ---- Review follow-ups -------------------------------------------------------
const fs = require("fs");
const path = require("path");
const { ListRow } = require("./Composites/ListRow");
const { Tag } = require("./Tag");
const { Switch } = require("./Input/Switch");
const { ChatAvatar } = require("./Composites/Chat");

describe("unticked Checkbox edge in light mode (WCAG 1.4.11)", () => {
    const css = fs.readFileSync(
        path.join(__dirname, "..", "designSystem.css"),
        "utf8"
    );
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const lum = (rgb) => {
        const c = rgb.map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const ratio = (a, b) => {
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x + 0.05) / (y + 0.05);
    };
    // The light rule's mix of --text into a transparent edge.
    const rule = css.match(
        /\[data-mode="light"\][^{]*\.dr-checkbox:not\(:checked\):not\(:indeterminate\)[^{]*\{\s*border-color:\s*color-mix\(in srgb, var\(--text\) (\d+)%/
    );
    const light = css.match(/\[data-mode="light"\] \{([\s\S]*?)\}/)[1];
    const text = hex(light.match(/--text: (#[0-9a-f]{6})/)[1]);

    it.each([
        ["white (modal, solid)", "#ffffff"],
        ["--bg", light.match(/--bg: (#[0-9a-f]{6})/)[1]],
    ])("is at least 3:1 on %s", (_n, surface) => {
        expect(rule).not.toBeNull();
        const k = Number(rule[1]) / 100;
        const bg = hex(surface);
        const edge = bg.map((v, i) => Math.round(text[i] * k + v * (1 - k)));
        expect(ratio(edge, bg)).toBeGreaterThanOrEqual(3);
    });
});

describe("review follow-ups (DASH-284)", () => {
    it("ListRow ariaCurrent marks the row current without the selected fill", () => {
        renderWithTheme(
            <ListRow title="Triage" onClick={() => {}} ariaCurrent />
        );
        const main = screen.getByRole("button", { name: "Triage" });
        expect(main).toHaveAttribute("aria-current", "true");
        expect(main.closest(".dr-list-row")).not.toHaveClass(
            "dr-list-row-selected"
        );
    });

    it("Tag keeps a caller's own corners (data-rounded)", () => {
        renderWithTheme(
            <>
                <Tag rounded="rounded-full">1</Tag>
                <Tag>2</Tag>
            </>
        );
        expect(screen.getByText("1")).toHaveAttribute("data-rounded", "true");
        expect(screen.getByText("2")).not.toHaveAttribute("data-rounded");
    });

    it('Button shape="pill" is marked for round ends', () => {
        renderWithTheme(<Button2 title="Tonight" shape="pill" />);
        expect(screen.getByRole("button", { name: "Tonight" })).toHaveAttribute(
            "data-shape",
            "pill"
        );
    });

    it('Switch size="sm" is the 34×19 track; labelPosition="start" puts the label first', () => {
        const { container } = renderWithTheme(
            <Switch label="Queue jobs" size="sm" labelPosition="start" />
        );
        const sw = screen.getByRole("switch", { name: "Queue jobs" });
        expect(sw.className).toContain("h-[19px] w-[34px]");
        // DASH-280: the label comes first in the DOM, the switch at the far
        // right of the row.
        const row = container.firstChild;
        expect(row.firstChild.tagName).toBe("LABEL");
        expect(row.lastChild).toBe(sw);
        expect(row.className).toContain("justify-between");
    });

    it('ChatAvatar color="amber" size="lg" is the bot\'s 36px amber face; variant="empty" a dashed +', () => {
        const { container } = renderWithTheme(
            <>
                <ChatAvatar color="amber" size="lg">
                    Tr
                </ChatAvatar>
                <ChatAvatar variant="empty" size="lg">
                    +
                </ChatAvatar>
            </>
        );
        const [amber, empty] = container.querySelectorAll(".dr-chat-avatar");
        expect(amber).toHaveClass("dr-chat-avatar-amber");
        expect(amber).toHaveClass("h-9");
        expect(amber).toHaveAttribute("data-color", "amber");
        expect(empty).toHaveClass("dr-chat-avatar-empty");
    });

    it('ChatAvatar variant="soft" uses the accent tint class', () => {
        const { container } = renderWithTheme(
            <ChatAvatar variant="soft">Tr</ChatAvatar>
        );
        expect(container.querySelector(".dr-chat-avatar")).toHaveClass(
            "dr-chat-avatar-soft"
        );
    });
});
