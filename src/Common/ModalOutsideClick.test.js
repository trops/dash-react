/**
 * A click outside the window closes a Modal (DASH-294): the centring layer
 * covers the backdrop, so the layer takes the click and calls the same
 * setIsOpen(false) the backdrop and Escape do.
 */
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { Modal } from "./Modal";
import { SettingsModal } from "./Composites/SettingsModal";
import { ConfirmationModal } from "./Composites/ConfirmationModal";

beforeAll(() => {
    global.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

const wrap = (ui) =>
    render(
        <ThemeContext.Provider value={{ currentTheme: {} }}>
            {ui}
        </ThemeContext.Provider>
    );

const layer = () => document.querySelector("[data-modal-layer]");

const clickOn = (el) => {
    fireEvent.mouseDown(el);
    fireEvent.mouseUp(el);
    fireEvent.click(el);
};

const outsideClick = () => {
    const l = layer();
    fireEvent.mouseDown(l);
    fireEvent.mouseUp(l);
    fireEvent.click(l);
};

test("a click on the area outside the window calls setIsOpen(false)", () => {
    const setIsOpen = jest.fn();
    wrap(
        <Modal isOpen setIsOpen={setIsOpen}>
            <div>Body</div>
        </Modal>
    );
    outsideClick();
    expect(setIsOpen).toHaveBeenCalledTimes(1);
    expect(setIsOpen).toHaveBeenCalledWith(false);
});

test("a click inside the window doesn't close it", () => {
    const setIsOpen = jest.fn();
    wrap(
        <Modal isOpen setIsOpen={setIsOpen}>
            <button>Inside</button>
        </Modal>
    );
    clickOn(screen.getByText("Inside"));
    // The window's own padding/surface (the panel) too.
    clickOn(screen.getByText("Inside").parentElement);
    expect(setIsOpen).not.toHaveBeenCalled();
});

test("a drag that starts inside and ends outside doesn't close it", () => {
    const setIsOpen = jest.fn();
    wrap(
        <Modal isOpen setIsOpen={setIsOpen}>
            <p>Some text</p>
        </Modal>
    );
    fireEvent.mouseDown(screen.getByText("Some text"));
    fireEvent.mouseUp(layer());
    // The click lands on the common ancestor: the layer.
    fireEvent.click(layer());
    expect(setIsOpen).not.toHaveBeenCalled();
    // The next real outside click still closes it.
    outsideClick();
    expect(setIsOpen).toHaveBeenCalledTimes(1);
});

test("a drag that starts outside and ends inside doesn't close it", () => {
    const setIsOpen = jest.fn();
    wrap(
        <Modal isOpen setIsOpen={setIsOpen}>
            <p>Some text</p>
        </Modal>
    );
    fireEvent.mouseDown(layer());
    fireEvent.mouseUp(screen.getByText("Some text"));
    // The click lands on the common ancestor: the layer.
    fireEvent.click(layer());
    expect(setIsOpen).not.toHaveBeenCalled();
});

test("a click in a menu portalled from inside the window doesn't close it", () => {
    const setIsOpen = jest.fn();
    const Menu = () =>
        createPortal(<button>Portalled item</button>, document.body);
    wrap(
        <Modal isOpen setIsOpen={setIsOpen}>
            <div>
                Body
                <Menu />
            </div>
        </Modal>
    );
    const item = screen.getByText("Portalled item");
    // React events bubble through the portal to the layer's handlers.
    fireEvent.mouseDown(item);
    fireEvent.mouseUp(item);
    fireEvent.click(item);
    expect(setIsOpen).not.toHaveBeenCalled();
});

test("closeOnOutsideClick={false} keeps it open", () => {
    const setIsOpen = jest.fn();
    wrap(
        <Modal isOpen setIsOpen={setIsOpen} closeOnOutsideClick={false}>
            <div>Body</div>
        </Modal>
    );
    outsideClick();
    fireEvent.click(document.querySelector("[aria-hidden='true']"));
    expect(setIsOpen).not.toHaveBeenCalled();
});

test("a host guarding unsaved changes can keep it open (and ask)", () => {
    // Like dash-core's NewBotModal / BotPageModal: the guard is in setIsOpen.
    const Host = () => {
        const [open, setOpen] = useState(true);
        const [dirty, setDirty] = useState(false);
        const [asks, setAsks] = useState(false);
        return (
            <>
                <Modal
                    isOpen={open}
                    setIsOpen={(o) => {
                        if (o) return;
                        if (dirty) setAsks(true);
                        else setOpen(false);
                    }}
                >
                    <button onClick={() => setDirty(true)}>edit</button>
                    {asks ? (
                        <ConfirmationModal
                            isOpen
                            setIsOpen={() => setAsks(false)}
                            title="Discard unsaved changes?"
                            confirmLabel="Discard"
                            onConfirm={() => {
                                setAsks(false);
                                setOpen(false);
                            }}
                            onCancel={() => setAsks(false)}
                        />
                    ) : null}
                </Modal>
                <span>{open ? "open" : "closed"}</span>
            </>
        );
    };
    wrap(<Host />);
    fireEvent.click(screen.getByText("edit"));
    outsideClick();
    expect(screen.getByText("open")).toBeInTheDocument();
    expect(screen.getByText("Discard unsaved changes?")).toBeInTheDocument();
    // A click outside the confirmation closes only the confirmation.
    const layers = document.querySelectorAll("[data-modal-layer]");
    const inner = layers[layers.length - 1];
    fireEvent.mouseDown(inner);
    fireEvent.mouseUp(inner);
    fireEvent.click(inner);
    expect(
        screen.queryByText("Discard unsaved changes?")
    ).not.toBeInTheDocument();
    expect(screen.getByText("open")).toBeInTheDocument();
    // Asked again, Discard closes it.
    outsideClick();
    fireEvent.click(screen.getByText("Discard"));
    expect(screen.getByText("closed")).toBeInTheDocument();
});

test("SettingsModal closes on a click outside, and passes the opt-out", () => {
    const setIsOpen = jest.fn();
    const { unmount } = wrap(
        <SettingsModal isOpen setIsOpen={setIsOpen}>
            <SettingsModal.Body>Settings body</SettingsModal.Body>
        </SettingsModal>
    );
    clickOn(screen.getByText("Settings body"));
    expect(setIsOpen).not.toHaveBeenCalled();
    outsideClick();
    expect(setIsOpen).toHaveBeenCalledWith(false);
    unmount();

    const kept = jest.fn();
    wrap(
        <SettingsModal isOpen setIsOpen={kept} closeOnOutsideClick={false}>
            <SettingsModal.Body>Settings body</SettingsModal.Body>
        </SettingsModal>
    );
    outsideClick();
    expect(kept).not.toHaveBeenCalled();
});

test("Escape still calls setIsOpen(false)", () => {
    const setIsOpen = jest.fn();
    wrap(
        <Modal isOpen setIsOpen={setIsOpen}>
            <button>Inside</button>
        </Modal>
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(setIsOpen).toHaveBeenCalledWith(false);
});
