import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemePreviewBanner } from "./ThemePreviewBanner";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { useThemePreview } from "@dash/Context/ThemePreviewProvider";

jest.mock("@dash/Utils", () => ({
    getStylesForItem: () => ({ string: "" }),
}));

jest.mock("@dash/Utils/themeObjects", () => ({
    themeObjects: { BUTTON: "button" },
}));

jest.mock("@dash/Context/ThemePreviewProvider", () => ({
    useThemePreview: jest.fn(),
}));

jest.mock("@fortawesome/react-fontawesome", () => ({
    FontAwesomeIcon: () => <i />,
}));

function preview(overrides = {}) {
    useThemePreview.mockReturnValue({
        isPreview: true,
        showPreview: true,
        previewTheme: { name: "preview" },
        togglePreview: jest.fn(),
        clearPreview: jest.fn(),
        ...overrides,
    });
}

function ui() {
    return (
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            <ThemePreviewBanner />
        </ThemeContext.Provider>
    );
}

describe("ThemePreviewBanner", () => {
    test("shows 'Preview Mode' when a preview theme is loaded", () => {
        preview();
        render(ui());
        expect(screen.getByText("Preview Mode")).toBeInTheDocument();
    });

    test("rerenders from no preview theme to a loaded one", () => {
        preview({ previewTheme: null });
        const { rerender } = render(ui());
        expect(screen.queryByText("Preview Mode")).toBeNull();

        preview();
        rerender(ui());
        expect(screen.getByText("Preview Mode")).toBeInTheDocument();
    });

    test("rerenders from the early-return path to visible", () => {
        preview({ isPreview: false, showPreview: true });
        const { rerender } = render(ui());
        expect(screen.queryByText("Preview Mode")).toBeNull();

        preview({ isPreview: true, showPreview: true });
        rerender(ui());
        expect(screen.getByText("Preview Mode")).toBeInTheDocument();
    });
});
