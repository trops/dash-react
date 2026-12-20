import { useContext, Children, createContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";
import { getDashTokens } from "@dash/Hooks/useDashTokens";
import { Modal } from "../Modal";
import { ButtonIcon3 } from "../ButtonIcon";
import { Sidebar } from "./Sidebar";

// Lets SettingsModal.Title close the modal without the caller wiring it.
const SettingsModalContext = createContext({ close: null });

/**
 * The original left column, kept for existing callers. New settings windows
 * put a `Sidebar` here instead (Sidebar.Header for a search, Sidebar.Group /
 * Sidebar.Item for the menu, Sidebar.Footer for "Delete …"): SettingsModal
 * places either one at the left.
 */
const SettingsModalSidebar = ({ children, className = "", width = "w-56" }) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(
        themeObjects.SETTINGS_MODAL_SIDEBAR,
        currentTheme,
        {
            scrollable: false,
            grow: false,
        }
    );

    return (
        <div
            className={`flex flex-col flex-shrink-0 ${width} border-r ${styles.backgroundColor || ""} ${styles.borderColor || ""} ${styles.textColor || ""} p-2 space-y-1 overflow-y-auto ${className}`}
        >
            {children}
        </div>
    );
};

const SettingsModalHeader = ({
    children,
    className = "",
    border = true,
    padding = "p-4",
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_HEADER, currentTheme, {
        grow: false,
    });

    return (
        <div
            className={`flex flex-row justify-between items-center flex-shrink-0 ${padding} ${border ? "border-b" : ""} ${styles.borderColor || ""} ${styles.textColor || ""} ${className}`}
        >
            {children}
        </div>
    );
};

const SettingsModalBody = ({
    children,
    className = "",
    padding = "p-6",
    scrollable = true,
}) => {
    const scrollClasses = scrollable
        ? "overflow-y-auto scrollbar scrollbar-thumb-gray-700 scrollbar-thin scrollbar-track-transparent"
        : "";

    return (
        <div
            className={`dr-settings-body flex-1 min-h-0 w-full min-w-0 ${padding} ${scrollClasses} ${className}`}
        >
            {children}
        </div>
    );
};

/**
 * The footer: a `note` at the left, the actions (children) at the right, on
 * one line. `leftContent` is the older name for `note`.
 */
const SettingsModalFooter = ({
    children,
    note = null,
    leftContent = null,
    className = "",
    padding = "px-5 py-3",
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(
        themeObjects.SETTINGS_MODAL_FOOTER,
        currentTheme,
        {
            scrollable: false,
            grow: false,
        }
    );
    const left = note ?? leftContent;

    return (
        <div
            className={`dr-settings-footer flex flex-row flex-nowrap items-center gap-3 flex-shrink-0 border-t ${padding} ${styles.backgroundColor || ""} ${styles.borderColor || ""} ${styles.textColor || ""} rounded-b-lg ${left ? "justify-between" : "justify-end"} ${className}`}
        >
            {left && (
                <div
                    className={`dr-settings-note flex-1 min-w-0 truncate text-sm ${getDashTokens(currentTheme).muted}`}
                >
                    {left}
                </div>
            )}
            <div className="flex flex-row flex-shrink-0 items-center gap-2 whitespace-nowrap">
                {children}
            </div>
        </div>
    );
};

/**
 * The title bar. Either pass children (the original free-form bar), or the
 * header slots: `avatar`, `title`, `status` (one muted line), `actions`
 * (icon buttons). The structured bar ends with a ✕ close button; pass
 * `onClose` to handle it yourself, or `closable={false}` to hide it.
 * The title names the thing being edited ("Triage"), not the open page:
 * the page heading in the body says that, so nothing shows twice.
 */
const SettingsModalTitle = ({
    children,
    className = "",
    padding = null,
    avatar = null,
    title = null,
    status = null,
    actions = null,
    onClose = null,
    closable = undefined,
    closeLabel = "Close",
    // DASH-280: the ✕ icon's size (a Tailwind h/w pair); the mockups' is 13px.
    closeIconSize = "h-4 w-4",
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const { close } = useContext(SettingsModalContext);
    const styles = getStylesForItem(themeObjects.PANEL_HEADER, currentTheme, {
        grow: false,
    });
    const t = getDashTokens(currentTheme);
    const structured = title !== null || avatar !== null || status !== null;
    const showClose = closable ?? (structured || onClose !== null);
    const handleClose = onClose || close;
    const pad = padding || (structured ? "px-5 py-3.5" : "px-4 py-3");

    return (
        <div
            className={`dr-settings-title flex flex-row items-center gap-3 flex-shrink-0 border-b ${pad} ${styles.borderColor || ""} ${styles.textColor || ""} ${className}`}
        >
            {structured && (
                <div className="flex flex-row items-center gap-3 flex-1 min-w-0">
                    {avatar && <div className="flex-shrink-0">{avatar}</div>}
                    <div className="flex flex-col min-w-0">
                        {title && (
                            <h2
                                className={`dr-heading text-lg font-semibold leading-tight truncate ${t.text}`}
                            >
                                {title}
                            </h2>
                        )}
                        {status && (
                            <div
                                className={`dr-settings-status text-sm truncate ${t.muted}`}
                            >
                                {status}
                            </div>
                        )}
                    </div>
                </div>
            )}
            {children}
            {(actions || (showClose && handleClose)) && (
                <div className="flex flex-row items-center gap-2 flex-shrink-0 ml-auto">
                    {actions}
                    {actions && showClose && handleClose && (
                        <span
                            aria-hidden="true"
                            className={`w-px h-5 mx-1 border-l ${t.hairline}`}
                        />
                    )}
                    {showClose && handleClose && (
                        <ButtonIcon3
                            icon="xmark"
                            ariaLabel={closeLabel}
                            onClick={handleClose}
                            size="md"
                            iconSize={closeIconSize}
                            className="dr-settings-close"
                        />
                    )}
                </div>
            )}
        </div>
    );
};

const SettingsModal = ({
    isOpen,
    setIsOpen,
    // A standard size (Modal's MODAL_SIZES: xl, lg, md, sm), or width /
    // height of its own.
    size = null,
    width = null,
    height = null,
    children,
    className = "",
    // Render the surface in place instead of in a dialog (docs, previews).
    inline = false,
    // A click on the dimmed area outside the window closes it (DASH-294).
    closeOnOutsideClick = true,
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const panelStyles = getStylesForItem(themeObjects.PANEL, currentTheme, {
        scrollable: false,
        grow: false,
    });

    // Separate title, sidebar, and other children
    let title = null;
    let sidebar = null;
    let footer = null;
    const otherChildren = [];

    Children.forEach(children, (child) => {
        if (child && child.type === SettingsModalTitle) {
            title = child;
        } else if (
            child &&
            (child.type === SettingsModalSidebar || child.type === Sidebar)
        ) {
            sidebar = child;
        } else if (child && child.type === SettingsModalFooter) {
            // The footer spans the window, under the menu too (DASH-279).
            footer = child;
        } else {
            otherChildren.push(child);
        }
    });

    const surface = (
        <div
            className={`dr-modal-surface flex flex-col h-full w-full rounded-lg overflow-clip ${panelStyles.backgroundColor || ""} ${panelStyles.borderColor || ""} ${panelStyles.textColor || ""} border ${className}`}
        >
            {title}
            <div className="flex flex-row flex-1 min-h-0">
                {sidebar}
                <div className="flex flex-col flex-1 min-w-0 min-h-0">
                    {otherChildren}
                </div>
            </div>
            {footer}
        </div>
    );

    return (
        <SettingsModalContext.Provider
            value={{ close: setIsOpen ? () => setIsOpen(false) : null }}
        >
            {inline ? (
                surface
            ) : (
                <Modal
                    isOpen={isOpen}
                    setIsOpen={setIsOpen}
                    size={size}
                    width={width || (size ? null : "w-11/12 xl:w-5/6")}
                    height={height || (size ? null : "h-5/6")}
                    closeOnOutsideClick={closeOnOutsideClick}
                >
                    {surface}
                </Modal>
            )}
        </SettingsModalContext.Provider>
    );
};

SettingsModal.Title = SettingsModalTitle;
SettingsModal.Sidebar = SettingsModalSidebar;
SettingsModal.Header = SettingsModalHeader;
SettingsModal.Body = SettingsModalBody;
SettingsModal.Footer = SettingsModalFooter;

export { SettingsModal };
