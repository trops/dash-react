import { useContext } from "react";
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

const Modal = ({
    children,
    isOpen,
    setIsOpen,
    width = "w-5/6",
    // Content height unless a caller sets one (e.g. "h-5/6").
    height = "h-auto",
}) => {
    const { currentTheme } = useContext(ThemeContext) || {};
    return (
        <Dialog
            open={isOpen}
            onClose={() => setIsOpen(false)}
            className="relative z-40 overflow-clip rounded-lg"
            style={themeVarsStyle(currentTheme)}
        >
            {/* The backdrop, rendered as a fixed sibling to the panel container */}
            <div
                className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
                aria-hidden="true"
                onClick={() => setIsOpen(false)}
            />
            {/* Full-screen container to center the panel */}
            <div className="fixed inset-0 flex items-center justify-center h-full w-full rounded-lg overflow-clip">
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
