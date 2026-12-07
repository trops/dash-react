/**
 * Modal's height is always a real class (DASH-279): the old default "5/6"
 * had no `h-` prefix, so it never applied.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Modal } from "./Modal";

beforeAll(() => {
    global.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

const panelOf = (height) => {
    const props = height === undefined ? {} : { height };
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            <Modal isOpen setIsOpen={() => {}} {...props}>
                <span>Body {String(height)}</span>
            </Modal>
        </ThemeContext.Provider>
    );
    return screen.getByText(`Body ${String(height)}`).parentElement;
};

test("the default is content height, a valid class", () => {
    const panel = panelOf(undefined);
    expect(panel).toHaveClass("h-auto");
    expect(panel.className).not.toMatch(/(^|\s)5\/6(\s|$)/);
});

test("a bare value gets its h- prefix", () => {
    expect(panelOf("5/6")).toHaveClass("h-5/6");
});

test('"auto" becomes h-auto', () => {
    expect(panelOf("auto")).toHaveClass("h-auto");
});

test("a full class is kept as given", () => {
    expect(panelOf("max-h-full")).toHaveClass("max-h-full");
    expect(panelOf("h-[70vh]")).toHaveClass("h-[70vh]");
});
