/**
 * SettingsModal groups, items, search and footer slots, and the header with
 * a ✕ close (DASH-279). The original children-only API keeps working.
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { SettingsModal } from "./SettingsModal";

// The Modal is Headless UI's Dialog, which needs IntersectionObserver.
beforeAll(() => {
    global.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

const wrap = (node) =>
    render(
        <ThemeContext.Provider
            value={{ currentTheme: {}, themeVariant: "dark" }}
        >
            {node}
        </ThemeContext.Provider>
    );

function BotSettings({ setIsOpen = () => {}, onPick = () => {} }) {
    return (
        <SettingsModal isOpen setIsOpen={setIsOpen}>
            <SettingsModal.Title
                avatar={<span>Tr</span>}
                title="Triage"
                status="Idle · on 2 dashboards"
                actions={<button type="button">Run now</button>}
            />
            <SettingsModal.Sidebar
                ariaLabel="Bot sections"
                search={<input aria-label="Find a setting" />}
                footer={
                    <SettingsModal.Item danger>Delete bot…</SettingsModal.Item>
                }
            >
                <SettingsModal.Group label="Watch">
                    <SettingsModal.Item
                        attention
                        onClick={() => onPick("activity")}
                    >
                        Activity
                    </SettingsModal.Item>
                </SettingsModal.Group>
                <SettingsModal.Group label="The bot">
                    <SettingsModal.Item active>Skills</SettingsModal.Item>
                </SettingsModal.Group>
            </SettingsModal.Sidebar>
            <SettingsModal.Body>
                <h1>Skills</h1>
            </SettingsModal.Body>
            <SettingsModal.Footer note="Changes apply from the next job.">
                <button type="button">Save</button>
            </SettingsModal.Footer>
        </SettingsModal>
    );
}

test("header: avatar, title, status line, actions and a named ✕", () => {
    const setIsOpen = jest.fn();
    wrap(<BotSettings setIsOpen={setIsOpen} />);
    expect(screen.getByRole("heading", { name: "Triage" })).toBeVisible();
    expect(screen.getByText("Idle · on 2 dashboards")).toBeVisible();
    expect(screen.getByRole("button", { name: "Run now" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(setIsOpen).toHaveBeenCalledWith(false);
});

test("sidebar: search on top, labelled groups, items, danger item at the bottom", () => {
    const onPick = jest.fn();
    wrap(<BotSettings onPick={onPick} />);
    const nav = screen.getByRole("navigation", { name: "Bot sections" });
    expect(nav.firstChild).toContainElement(
        screen.getByRole("textbox", { name: "Find a setting" })
    );
    expect(screen.getByRole("group", { name: "Watch" })).toBeVisible();
    expect(screen.getByRole("group", { name: "The bot" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Skills" })).toHaveAttribute(
        "aria-current",
        "page"
    );
    const del = screen.getByRole("button", { name: "Delete bot…" });
    expect(del).toHaveClass("dr-settings-item-danger");
    expect(nav.lastChild).toContainElement(del);
    fireEvent.click(screen.getByRole("button", { name: /Activity/ }));
    expect(onPick).toHaveBeenCalledWith("activity");
});

test("attention: a small dot with an accessible name", () => {
    wrap(<BotSettings />);
    expect(screen.getByRole("img", { name: "Needs attention" })).toHaveClass(
        "rounded-full"
    );
});

test("body p-5 at full width; footer note left, actions right", () => {
    wrap(<BotSettings />);
    const body = screen.getByRole("heading", { name: "Skills" }).parentElement;
    expect(body).toHaveClass("p-5", "w-full");
    const note = screen.getByText("Changes apply from the next job.");
    const footer = note.parentElement;
    expect(footer).toHaveClass("flex-nowrap", "justify-between");
    expect(footer.lastChild).toContainElement(
        screen.getByRole("button", { name: "Save" })
    );
    // The footer spans the window, under the menu too: it's a child of the
    // surface, not of the content column beside the menu.
    const surface = footer.parentElement;
    expect(surface).toHaveClass("dr-modal-surface");
    expect(surface.lastChild).toBe(footer);
});

test("the original API still works: free-form title, no ✕ added", () => {
    wrap(
        <SettingsModal isOpen setIsOpen={() => {}}>
            <SettingsModal.Title>
                <span>Widget settings</span>
            </SettingsModal.Title>
            <SettingsModal.Sidebar>
                <button type="button">General</button>
            </SettingsModal.Sidebar>
            <SettingsModal.Body>Fields</SettingsModal.Body>
            <SettingsModal.Footer leftContent="Widget: CPU">
                <button type="button">Save Changes</button>
            </SettingsModal.Footer>
        </SettingsModal>
    );
    expect(screen.getByText("Widget settings")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.getByText("Widget: CPU")).toBeVisible();
    expect(screen.getByRole("button", { name: "General" })).toBeVisible();
});
