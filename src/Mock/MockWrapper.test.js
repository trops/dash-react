/**
 * Storybook preview (DASH-194): each story renders twice, dark and light, in a
 * real Dash theme picked from the toolbar, through the app's ThemeContext.
 * MockWrapper steps aside inside those frames.
 */
import React, { useContext } from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context";
import { MockWrapper, MockFrameContext, mock } from "@dash/Mock";
import preview, { withThemes } from "../../.storybook/preview";
import { themes, theme1, hex, indigo } from "../../.storybook/themes";

const Probe = ({ id = "probe" }) => {
    const { currentTheme, themeVariant, themeKey } = useContext(ThemeContext);
    return (
        <span
            data-testid={id}
            data-variant={themeVariant}
            data-key={themeKey}
            data-bg={currentTheme && currentTheme["bg-primary-medium"]}
        />
    );
};

describe("theme fixtures", () => {
    it("export theme-1, hex and indigo, each with dark and light entries and per-mode cssVars", () => {
        expect(Object.keys(themes)).toEqual(["theme-1", "hex", "indigo"]);
        [theme1, hex].forEach((t) => {
            expect(t.dark["bg-primary-medium"]).toBeTruthy();
            expect(t.light["bg-primary-medium"]).toBeTruthy();
            ["dark", "light"].forEach((mode) => {
                expect(t.cssVarsByMode[mode]["--accent"]).toMatch(/^#/);
                expect(t.cssVarsByMode[mode]["--bg"]).toBeTruthy();
            });
        });
    });

    it("give each theme the app's accent: the first colourful channel", () => {
        // theme-1 (Dash's Default 1: gray, indigo, blue) has a grey primary,
        // so its accent comes from indigo; hex's from emerald. The two
        // themes must look different.
        expect(theme1.cssVarsByMode.light["--accent"]).toBe("#6366f1");
        expect(hex.cssVarsByMode.light["--accent"]).toBe("#10b981");
        expect(theme1.cssVarsByMode.dark["--bg"]).not.toEqual(
            hex.cssVarsByMode.dark["--bg"]
        );
    });
});

describe("preview decorator", () => {
    it("renders the story twice, dark and light, each with that theme's currentTheme", () => {
        const { container } = render(
            withThemes(() => <Probe />, { globals: { theme: "theme-1" } })
        );
        const frames = container.querySelectorAll("[data-mode]");
        expect(
            Array.from(frames).map((f) => f.getAttribute("data-mode"))
        ).toEqual(["dark", "light"]);
        const probes = screen.getAllByTestId("probe");
        expect(probes).toHaveLength(2);
        expect(probes[0]).toHaveAttribute("data-variant", "dark");
        expect(probes[1]).toHaveAttribute("data-variant", "light");
        expect(probes[0]).toHaveAttribute(
            "data-bg",
            theme1.dark["bg-primary-medium"]
        );
        expect(probes[1]).toHaveAttribute(
            "data-bg",
            theme1.light["bg-primary-medium"]
        );
    });

    it("has a toolbar select listing theme-1, hex and indigo, and uses the chosen theme's cssVars for each mode", () => {
        const { toolbar } = preview.globalTypes.theme;
        expect(toolbar.items.map((i) => i.value)).toEqual([
            "theme-1",
            "hex",
            "indigo",
        ]);
        expect(preview.decorators).toContain(withThemes);

        const { container } = render(
            withThemes(() => <Probe />, { globals: { theme: "hex" } })
        );
        const frame = container.querySelector("[data-mode='dark']");
        expect(frame.style.getPropertyValue("--secondary-500")).toBe(
            hex.cssVarsByMode.dark["--secondary-500"]
        );
        expect(screen.getAllByTestId("probe")[0]).toHaveAttribute(
            "data-key",
            "hex"
        );
    });
});

describe("MockWrapper", () => {
    it("inside a frame renders only its children", () => {
        const { container } = render(
            <ThemeContext.Provider
                value={{ currentTheme: { "bg-primary-medium": "outer" } }}
            >
                <MockFrameContext.Provider value={true}>
                    <MockWrapper api={mock.api} theme={mock.themes}>
                        <Probe />
                    </MockWrapper>
                </MockFrameContext.Provider>
            </ThemeContext.Provider>
        );
        expect(screen.getByTestId("probe")).toHaveAttribute("data-bg", "outer");
        expect(container.querySelector("[style]")).toBeNull();
    });

    it("standalone provides the mock theme and its own background", () => {
        const { container } = render(
            <MockWrapper api={mock.api} theme={mock.themes}>
                <Probe />
            </MockWrapper>
        );
        expect(screen.getByTestId("probe")).toHaveAttribute(
            "data-bg",
            mock.themes.dark["bg-primary-medium"]
        );
        expect(container.firstChild.style.backgroundColor).not.toBe("");
    });
});

describe("portalMode (DASH-279)", () => {
    it("renders one frame and puts its Aurora attributes and variables on <html>", () => {
        const { container, unmount } = render(
            withThemes(() => <Probe />, {
                globals: { theme: "indigo" },
                parameters: { portalMode: "light" },
            })
        );
        const frames = container.querySelectorAll("[data-testid^=frame-]");
        expect(frames).toHaveLength(1);
        expect(frames[0]).toHaveAttribute("data-mode", "light");
        const root = document.documentElement;
        expect(root).toHaveAttribute("data-design", "aurora");
        expect(root).toHaveAttribute("data-mode", "light");
        // The boards' theme takes Dash's theme math (Default 1): indigo-500.
        expect(root.style.getPropertyValue("--accent")).toBe(
            indigo.cssVarsByMode.light["--accent"]
        );
        expect(indigo.cssVarsByMode.light["--accent"]).toBe("#6366f1");
        unmount();
        expect(root).not.toHaveAttribute("data-mode");
    });
});
