import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { HelpTip } from "./HelpTip";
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
