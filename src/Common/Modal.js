import { useContext, useEffect, useRef } from "react";
import { Dialog } from "@headlessui/react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { themeVarsStyle } from "@dash/Utils/themeVars";

const ModalFooter = ({ children }) => {
    return <div className="flex flex-row justify-end p-4">{children}</div>;
};

/**
 * A height class for the dialog panel. Bare values ("auto", "5/6") get the
 * `h-` prefix they were missing: the old default "5/6" was no class at all,
 * so those modals have always been content-height (DASH-279).
 */
function modalHeightClass(height) {
    if (!height) return "h-auto";
    return String(height)
        .split(/\s+/)
        .filter(Boolean)
        .map((c) =>
            /^[\d/]+$|^(auto|full|screen|fit)$/.test(c) ? `h-${c}` : c
        )
        .join(" ");
}

/**
 * A dialog over a dimmed page. Escape, or a click on the dimmed area outside
 * the window, calls `setIsOpen(false)`; a host that guards unsaved changes
 * does so in its `setIsOpen` (ask first, or ignore it). Pass
 * `closeOnOutsideClick={false}` to keep it open on a click outside.
 *
 * A click outside is one that both starts and ends on the dimmed area
 * (DASH-294): a drag from inside the window (selecting text) that ends
 * outside doesn't count, and neither does a click in a menu or popover
 * portalled from inside the window (its target isn't the dimmed area).
 * Headless UI's own close on a mousedown outside its root is ignored: it
 * took a press in a menu portalled to document.body (SelectInput,
 * DropdownPanel) as a click outside.
 */
/**
 * The standard window sizes (John, 2026-12-20). Every size is centered;
 * a window names its size instead of its own width and height.
 *   xl  windows: 32px from every edge, 1600 × 1100 at most
 *   lg  big dialogs: 70% wide × 80% tall, 1120 × 880 at most
 *   md  forms: 640px wide, as tall as their content
 *   sm  confirms: 440px wide, as tall as their content
 */
export const MODAL_SIZES = {
    xl: {
        width: "w-[min(1600px,calc(100vw-64px))]",
        height: "h-[min(1100px,calc(100vh-64px))]",
    },
    lg: {
        width: "w-[min(1120px,70vw)]",
        height: "h-[min(880px,80vh)]",
    },
    md: { width: "w-[min(640px,calc(100vw-64px))]", height: "h-auto" },
    sm: { width: "w-[min(440px,calc(100vw-64px))]", height: "h-auto" },
};

const Modal = ({
    children,
    isOpen,
    setIsOpen,
    // One of MODAL_SIZES' keys; `width` / `height` still override it.
    size = null,
    width: widthProp = null,
    // Content height unless a caller sets one (e.g. "h-5/6").
    height: heightProp = null,
    closeOnOutsideClick = true,
}) => {
    const sized = (size && MODAL_SIZES[size]) || null;
    const width = widthProp || (sized ? sized.width : "w-5/6");
    const height = heightProp || (sized ? sized.height : "h-auto");
    const { currentTheme } = useContext(ThemeContext) || {};
    // Whether the press started, and ended, on the dimmed area itself. The
    // browser fires a drag's click on the common ancestor, the layer, so the
    // click's target alone can't tell a drag in or out from a click outside.
    const pressedOutside = useRef(false);
    const releasedOutside = useRef(false);
    // Set while a mousedown is being dispatched, so the Dialog's onClose
    // can tell its outside-press close from Escape.
    const pressing = useRef(false);
    useEffect(() => {
        if (!isOpen) return undefined;
        let timer = null;
        const onPress = () => {
            pressing.current = true;
            clearTimeout(timer);
            timer = setTimeout(() => {
                pressing.current = false;
            }, 0);
        };
        window.addEventListener("mousedown", onPress, true);
        return () => {
            window.removeEventListener("mousedown", onPress, true);
            clearTimeout(timer);
            pressing.current = false;
        };
    }, [isOpen]);
    const onLayerMouseDown = (e) => {
        pressedOutside.current = e.target === e.currentTarget;
        releasedOutside.current = false;
    };
    const onLayerMouseUp = (e) => {
        releasedOutside.current = e.target === e.currentTarget;
    };
    const onLayerClick = (e) => {
        const outside = pressedOutside.current && releasedOutside.current;
        pressedOutside.current = false;
        releasedOutside.current = false;
        if (!closeOnOutsideClick || !outside) return;
        // Only the layer itself: a click in the window, or in a portalled
        // menu (React events bubble through portals), has another target.
        if (e.target !== e.currentTarget) return;
        setIsOpen(false);
    };
    return (
        <Dialog
            open={isOpen}
            onClose={() => {
                // Escape. A press outside is the layer's click below.
                if (pressing.current) return;
                setIsOpen(false);
            }}
            className="relative z-40 overflow-clip rounded-lg"
            style={themeVarsStyle(currentTheme)}
        >
            {/* The backdrop, rendered as a fixed sibling to the panel container */}
            <div
                className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
                aria-hidden="true"
                onClick={() => {
                    if (closeOnOutsideClick) setIsOpen(false);
                }}
            />
            {/* Full-screen container to center the panel. It covers the
                backdrop, so it takes the click outside the window. */}
            <div
                className="fixed inset-0 flex items-center justify-center h-full w-full rounded-lg overflow-clip"
                data-modal-layer=""
                onMouseDown={onLayerMouseDown}
                onMouseUp={onLayerMouseUp}
                onClick={onLayerClick}
            >
                {/* The actual dialog panel  */}
                <div
                    className={`mx-auto ${width} ${modalHeightClass(height)} flex flex-col shadow-xl overflow-clip rounded-lg`}
                >
                    {children}
                </div>
            </div>
        </Dialog>
    );
};

Modal.Footer = ModalFooter;

export { Modal };
