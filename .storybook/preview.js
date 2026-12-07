import React, { useEffect } from "react";
import { ThemeContext } from "@dash/Context";
import { MockFrameContext } from "@dash/Mock";
import { themes, DEFAULT_THEME_KEY } from "./themes";

import "@dash/tailwind.css";
import "@dash/designSystem.css";

// One frame per mode: the same ThemeContext, data attributes and CSS
// variables the app sets (data-design and data-mode gate designSystem.css).
const ThemeFrame = ({ theme, mode, children }) => (
    <div
        data-design="aurora"
        data-mode={mode}
        data-testid={`frame-${mode}`}
        style={{
            ...(theme.cssVarsByMode?.[mode] || theme.cssVars),
            flex: "1 1 0",
            minWidth: 0,
            padding: "20px",
            background: "var(--bg)",
            color: "var(--text)",
            fontFamily: "var(--font)",
        }}
    >
        <ThemeContext.Provider
            value={{
                currentTheme: theme[mode],
                currentThemeKey: theme.key,
                theme,
                themeKey: theme.key,
                themeVariant: mode,
                themes,
            }}
        >
            <MockFrameContext.Provider value={true}>
                {children}
            </MockFrameContext.Provider>
        </ThemeContext.Provider>
    </div>
);

// A dialog's portal leaves its frame, so a story that opens one sets
// `parameters.portalMode` ("dark" or "light"): it renders in that one frame
// (one dialog, not two) and the document gets the frame's Aurora attributes
// and variables, as the app sets them on <html> (DASH-279).
const DocumentTheme = ({ theme, mode }) => {
    useEffect(() => {
        const root = document.documentElement;
        const saved = root.getAttribute("style");
        const vars = theme.cssVarsByMode?.[mode] || theme.cssVars || {};
        root.setAttribute("data-design", "aurora");
        root.setAttribute("data-mode", mode);
        Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
        return () => {
            root.removeAttribute("data-design");
            root.removeAttribute("data-mode");
            if (saved === null) root.removeAttribute("style");
            else root.setAttribute("style", saved);
        };
    }, [theme, mode]);
    return null;
};

export const withThemes = (Story, context) => {
    const key = context?.globals?.theme;
    const theme = themes[key] || themes[DEFAULT_THEME_KEY];
    const portalMode = context?.parameters?.portalMode;
    const modes =
        portalMode === "dark" || portalMode === "light"
            ? [portalMode]
            : ["dark", "light"];
    return (
        <div style={{ display: "flex", width: "100%" }}>
            {portalMode && modes.length === 1 && (
                <DocumentTheme theme={theme} mode={modes[0]} />
            )}
            {modes.map((mode) => (
                <ThemeFrame key={mode} theme={theme} mode={mode}>
                    <Story />
                </ThemeFrame>
            ))}
        </div>
    );
};

/** @type { import('@storybook/react-webpack5').Preview } */
const preview = {
    parameters: {
        layout: "fullscreen",
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
    },
    globalTypes: {
        theme: {
            description: "Dash theme",
            toolbar: {
                title: "Theme",
                icon: "paintbrush",
                items: Object.keys(themes).map((key) => ({
                    value: key,
                    title: themes[key].name,
                })),
                dynamicTitle: true,
            },
        },
    },
    initialGlobals: {
        theme: DEFAULT_THEME_KEY,
    },
    decorators: [withThemes],
};

export default preview;
