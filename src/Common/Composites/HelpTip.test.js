import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { HelpTip, noteTop } from "./HelpTip";
import { Field } from "./Field";

test("the ⓘ opens its note; Escape and a click away close it", () => {
    render(
        <div>
            <HelpTip title="Folder">Folders group dashboards.</HelpTip>
            <span>elsewhere</span>
        </div>
    );
    const btn = screen.getByRole("button", { name: "About Folder" });
    expect(screen.queryByRole("note")).toBeNull();
    fireEvent.click(btn);
    expect(screen.getByRole("note")).toHaveTextContent(
        "FolderFolders group dashboards."
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("note")).toBeNull();
    fireEvent.click(btn);
    fireEvent.mouseDown(screen.getByText("elsewhere"));
    expect(screen.queryByRole("note")).toBeNull();
});

test("Field draws the ⓘ only when given help", () => {
    const { rerender } = render(<Field label="Theme">x</Field>);
    expect(screen.queryByRole("button", { name: "About Theme" })).toBeNull();
    rerender(
        <Field label="Theme" help="The colors.">
            x
        </Field>
    );
    expect(
        screen.getByRole("button", { name: "About Theme" })
    ).toBeInTheDocument();
});

test("the note opens under the ⓘ, over it near the bottom, always on screen", () => {
    const at = (top) => ({ top, bottom: top + 16 });
    expect(noteTop(at(100), 120, 800)).toBe(124);
    // 16 + 8 + 120 doesn't fit under an ⓘ at 700 of 800.
    expect(noteTop(at(700), 120, 800)).toBe(572);
    // Too tall for either side: as low as shows all of it.
    expect(noteTop(at(150), 200, 300)).toBe(92);
    // Taller than the window: from its top.
    expect(noteTop(at(150), 400, 300)).toBe(8);
});

test("an ⓘ near the bottom of the window shows its note over it", () => {
    const rect = jest
        .spyOn(HTMLButtonElement.prototype, "getBoundingClientRect")
        .mockReturnValue({ top: 740, bottom: 756, left: 300 });
    const height = jest
        .spyOn(HTMLElement.prototype, "offsetHeight", "get")
        .mockReturnValue(100);
    render(<HelpTip title="Folder">Folders group dashboards.</HelpTip>);
    fireEvent.click(screen.getByRole("button", { name: "About Folder" }));
    // jsdom's window is 768 high.
    expect(screen.getByRole("note")).toHaveStyle({ top: "632px" });
    rect.mockRestore();
    height.mockRestore();
});
