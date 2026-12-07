/**
 * SettingsModal (DASH-279): a header with a ✕ close, a Sidebar for the menu
 * (Header search, Groups, Items with attention and danger, a Footer), the
 * body at full width, and a footer across the window. The original
 * children-only API keeps working.
 */
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { SettingsModal } from "./SettingsModal";
import { Sidebar } from "./Sidebar";
import { SkillsList } from "./SettingsModal.stories";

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
            <Sidebar>
                <Sidebar.Header>
                    <input aria-label="Find a setting" />
                </Sidebar.Header>
                <Sidebar.Content>
                    <Sidebar.Group label="Watch">
                        <Sidebar.Item
                            attention
                            onClick={() => onPick("activity")}
                        >
                            Activity
                        </Sidebar.Item>
                    </Sidebar.Group>
                    <Sidebar.Group label="The bot">
                        <Sidebar.Item active>Skills</Sidebar.Item>
                    </Sidebar.Group>
                </Sidebar.Content>
                <Sidebar.Footer border={false}>
                    <Sidebar.Item danger>Delete bot…</Sidebar.Item>
                </Sidebar.Footer>
            </Sidebar>
            <SettingsModal.Body>
                <h2>Skills</h2>
            </SettingsModal.Body>
            <SettingsModal.Footer note="Changes apply from the next job.">
                <button type="button">Save</button>
            </SettingsModal.Footer>
        </SettingsModal>
    );
}

test("header: avatar, title, status line, actions and a named ✕ that closes", () => {
    const setIsOpen = jest.fn();
    wrap(<BotSettings setIsOpen={setIsOpen} />);
    expect(screen.getByRole("heading", { name: "Triage" })).toBeVisible();
    expect(screen.getByText("Idle · on 2 dashboards")).toBeVisible();
    expect(screen.getByRole("button", { name: "Run now" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(setIsOpen).toHaveBeenCalledWith(false);
});

test("a Sidebar is the menu: search on top, groups, Delete at the bottom", () => {
    const onPick = jest.fn();
    wrap(<BotSettings onPick={onPick} />);
    const menu = screen.getByRole("complementary");
    // The window places the Sidebar at the left of the body.
    const body = screen.getByRole("heading", { name: "Skills" }).parentElement;
    expect(menu.parentElement).toContainElement(body);
    expect(menu.firstChild).toContainElement(
        screen.getByRole("textbox", { name: "Find a setting" })
    );
    expect(
        within(screen.getByRole("group", { name: "Watch" })).getByText(
            "Activity"
        )
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Skills" })).toHaveAttribute(
        "aria-current",
        "page"
    );
    expect(menu.lastChild).toContainElement(
        screen.getByRole("button", { name: "Delete bot…" })
    );
    fireEvent.click(screen.getByRole("button", { name: /Activity/ }));
    expect(onPick).toHaveBeenCalledWith("activity");
});

test("body p-6 at full width; the footer spans the window, note left, actions right", () => {
    wrap(<BotSettings />);
    const body = screen.getByRole("heading", { name: "Skills" }).parentElement;
    expect(body).toHaveClass("p-6", "w-full");
    const note = screen.getByText("Changes apply from the next job.");
    const footer = note.parentElement;
    expect(footer).toHaveClass("flex-nowrap", "justify-between");
    expect(footer.lastChild).toContainElement(
        screen.getByRole("button", { name: "Save" })
    );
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

// The Skills page is one list: chosen skills on top, the rest below.
describe("Skills list (one list, chosen first)", () => {
    const names = (testId) =>
        within(screen.getByTestId(testId))
            .queryAllByRole("checkbox")
            .map((c) => c.getAttribute("aria-label").replace(/^Attach /, ""));

    test("ticking a skill moves it to the top; unticking puts it back", () => {
        wrap(<SkillsList />);
        expect(names("skills-chosen")).toEqual(["Ticket sizing"]);
        expect(names("skills-rest")[0]).toBe("Dash repo map");

        fireEvent.click(
            screen.getByRole("checkbox", { name: "Attach Writing tests" })
        );
        expect(names("skills-chosen")).toEqual([
            "Ticket sizing",
            "Writing tests",
        ]);
        expect(names("skills-rest")).not.toContain("Writing tests");

        fireEvent.click(
            screen.getByRole("checkbox", { name: "Attach Ticket sizing" })
        );
        expect(names("skills-chosen")).toEqual(["Writing tests"]);
        expect(names("skills-rest")[0]).toBe("Ticket sizing");
    });

    test("only attached skills show Always load; Clear all empties the top", () => {
        wrap(<SkillsList />);
        expect(
            screen.getByRole("switch", { name: "Always load Ticket sizing" })
        ).toBeVisible();
        expect(
            screen.queryByRole("switch", { name: "Always load Jira labels" })
        ).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
        expect(names("skills-chosen")).toEqual([]);
        expect(screen.queryByRole("switch")).toBeNull();
    });
});
