import { useContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

// ─── Sub-components ─────────────────────────────────────────────────────────────

/**
 * One label/value pair. By default the value sits at the right (a summary
 * list). DASH-280: `align="start"` puts the value next to its label, left
 * aligned, with the labels in a column `labelWidth` wide (a Tailwind width,
 * e.g. "w-28") — the Bot settings mockup's details grid. `padding` replaces
 * the row's vertical padding (e.g. "py-1" for a dense grid).
 */
const DataListItem = ({
    label,
    value = null,
    children = null,
    divider = true,
    className = "",
    align = "end",
    labelWidth = null,
    padding = null,
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.DATA_LIST_ITEM, currentTheme, {
        scrollable: false,
        grow: false,
    });

    const start = align === "start";

    return (
        <div
            data-align={start ? "start" : undefined}
            className={`flex flex-row items-start ${start ? "" : "justify-between"} gap-4 ${padding || styles.spacing || "py-2.5"} ${divider ? `border-b ${styles.borderColor || ""}` : ""} last:border-b-0 ${className}`}
        >
            <dt
                className={`dr-datalist-label flex-shrink-0 text-sm ${labelWidth || ""} ${styles.textColor || ""}`}
            >
                {label}
            </dt>
            <dd
                className={`text-sm ${start ? "flex-1 min-w-0 text-left m-0" : "text-right"} ${styles.textColor || ""}`}
            >
                {children || value}
            </dd>
        </div>
    );
};

// ─── Root Component ─────────────────────────────────────────────────────────────

const DataList = ({ children, className = "" }) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.DATA_LIST, currentTheme, {
        scrollable: false,
        grow: false,
    });

    return (
        <dl className={`flex flex-col ${styles.textColor || ""} ${className}`}>
            {children}
        </dl>
    );
};

DataList.Item = DataListItem;

export { DataList };
