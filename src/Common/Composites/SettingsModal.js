import { useContext, Children, createContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";
import { getDashTokens } from "@dash/Hooks/useDashTokens";
import { getStatusColors } from "@dash/Utils/statusColors";
import { Modal } from "../Modal";
import { ButtonIcon3 } from "../ButtonIcon";

// Lets SettingsModal.Title close the modal without the caller wiring it.
const SettingsModalContext = createContext({ close: null });

/**
 * The left menu. `search` is an optional slot at the top (a SearchInput),
 * `footer` is pinned at the bottom (e.g. a danger Item "Delete bot…").
 * Children are SettingsModal.Group / SettingsModal.Item, or any buttons.
 */
const SettingsModalSidebar = ({
    children,
    className = "",
    width = "w-56",
    padding = "p-2",
    search = null,
    footer = null,
    ariaLabel = undefined,
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(
        themeObjects.SETTINGS_MODAL_SIDEBAR,
        currentTheme,
        {
            scrollable: false,
            grow: false,
        }
    );

    const sidebarClasses = `dr-settings-sidebar flex flex-col flex-shrink-0 ${width} border-r ${styles.backgroundColor || ""} ${styles.borderColor || ""} ${styles.textColor || ""} ${padding} overflow-y-auto ${className}`;

    // No slots: the original single column, unchanged for existing callers.
    if (!search && !footer) {
        return (
            <nav
                aria-label={ariaLabel}
                className={`${sidebarClasses} space-y-1`}
            >
                {children}
            </nav>
        );
    }

    return (
        <nav aria-label={ariaLabel} className={sidebarClasses}>
            {search && <div className="flex-shrink-0 mb-2">{search}</div>}
            <div className="flex flex-col flex-1 space-y-1">{children}</div>
            {footer && (
                <div className="flex flex-col flex-shrink-0 pt-2">{footer}</div>
            )}
        </nav>
    );
};

/** A labelled group of sidebar items ("WATCH", "THE BOT"). */
const SettingsModalGroup = ({ label = null, children, className = "" }) => {
    const { currentTheme } = useContext(ThemeContext);
    const t = getDashTokens(currentTheme);
    return (
        <div
            role="group"
            aria-label={typeof label === "string" ? label : undefined}
            className={`flex flex-col gap-0.5 ${className}`}
        >
            {label && (
                <div
                    className={`dr-section-label px-2.5 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider ${t.faint}`}
                >
                    {label}
                </div>
            )}
            {children}
        </div>
    );
};

/**
 * One sidebar entry. `active` marks the open page, `attention` adds a small
 * dot (something there needs a look), `danger` is red text ("Delete bot…").
 */
const SettingsModalItem = ({
    children,
    active = false,
    onClick = null,
    attention = false,
    attentionLabel = "Needs attention",
    danger = false,
    icon = null,
    className = "",
}) => {
    const { currentTheme, themeVariant } = useContext(ThemeContext) || {};
    const t = getDashTokens(currentTheme);
    const status = getStatusColors(themeVariant);
    const color = danger
        ? `dr-settings-item-danger ${status.error.icon}`
        : active
          ? `${t.accentSoft} ${t.text}`
          : `${t.muted} dr-hover-text`;
    return (
        <button
            type="button"
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            data-active={active ? "true" : undefined}
            className={`dr-settings-item flex flex-row items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${color} ${className}`}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span className="flex-1 min-w-0 truncate">{children}</span>
            {attention && (
                <span
                    className={`dr-settings-attention flex-shrink-0 w-1.5 h-1.5 rounded-full ${status.warning.solidBg}`}
                    role="img"
                    aria-label={attentionLabel}
                />
            )}
        </button>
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
    padding = "p-5",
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
                            iconSize="h-4 w-4"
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
    width = "w-11/12 xl:w-5/6",
    height = "h-5/6",
    children,
    className = "",
    // Render the surface in place instead of in a dialog (docs, previews).
    inline = false,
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
        } else if (child && child.type === SettingsModalSidebar) {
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
                    width={width}
                    height={height}
                >
                    {surface}
                </Modal>
            )}
        </SettingsModalContext.Provider>
    );
};

SettingsModal.Title = SettingsModalTitle;
SettingsModal.Sidebar = SettingsModalSidebar;
SettingsModal.Group = SettingsModalGroup;
SettingsModal.Item = SettingsModalItem;
SettingsModal.Header = SettingsModalHeader;
SettingsModal.Body = SettingsModalBody;
SettingsModal.Footer = SettingsModalFooter;

export { SettingsModal };
