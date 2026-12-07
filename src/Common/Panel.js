import React, { useContext } from "react";
import { ThemeContext, WidgetContext } from "@dash/Context";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";
import { LayoutContainer } from "@dash/Layout";
/**
 * Panel
 */

const PanelHeader = ({
    children,
    size = "md", // xs · sm · md · lg · xl: the title on the type scale (DASH-196); never set by the variant
    border = false,
    className = "",
    padding = true,
    defaultPadding = "p-6",
    rounded = "rounded-t",
    direction = "horizontal",
    ...props
}) => {
    const { widgetData } = useContext(WidgetContext);
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_HEADER, currentTheme, {
        ...props,
        grow: false,
    });
    // since we do not have a layout container we can create an id like so
    const id = getUUID("", "panel-header");
    return (
        <div
            id={id}
            data-size={size}
            className={`dr-panel-header flex ${direction === "horizontal" ? "flex-row" : "flex-col"} ${rounded} ${
                border === true ? "border-b" : ""
            } justify-between items-center ${
                padding === true ? defaultPadding : "p-0"
            } ${className} ${styles.string}`}
        >
            {children}
        </div>
    );
};

// PanelBody is not scrollable by default; pass `scrollable` to the one
// container (Panel or Panel.Body) that should scroll.

const PanelBody = ({
    children,
    scrollable = false,
    className = "",
    onClick = undefined,
    defaultPadding = "p-6",
    padding = true,
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL, currentTheme, {
        ...props,
        scrollable: false,
    });

    return (
        <LayoutContainer
            {...props}
            prefix="panel-body"
            className={`dr-panel-body ${className} ${styles.string} ${
                padding === true ? defaultPadding : "p-0"
            }`}
            scrollable={scrollable}
            width={"w-full"}
            height={"h-full"}
            direction={props.horizontal === true ? "row" : "col"}
            space={false}
            onClick={onClick}
        >
            {children}
        </LayoutContainer>
    );
};

const PanelFooter = ({
    children,
    className = "",
    defaultPadding = "p-6",
    padding = true,
    rounded = "rounded-b",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_FOOTER, currentTheme, {
        ...props,
        height: "h-fit",
        grow: false,
    });
    return (
        <div
            className={`dr-panel-footer flex flex-row ${rounded} justify-between items-center ${className} ${
                styles.string
            } ${padding === true ? defaultPadding : "p-0"}`}
        >
            {children}
        </div>
    );
};

const Panel = ({
    horizontal = false,
    children,
    onClick = undefined,
    width = "w-full",
    height = "h-full", // leave as blank so the panel will not take up full height if not warranted
    padding = true,
    // Opt-in (DASH-279): a Panel scrolls only when it is the one scroll area
    // of its screen. Defaulting to true put a scroll box inside every
    // scrolling screen ("no scroll inside a scroll").
    scrollable = false,
    grow = true,
    className = "",
    direction = "col",
    defaultPadding = "p-6",
    border = true,
    rounded = "rounded-lg",
    brand = undefined, // optional provider brand hex → Aurora brand treatment
    ...props
}) => {
    // Fetch the Styles from the utility
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL, currentTheme, {
        ...props,
        direction: horizontal === true ? "row" : "col",
        scrollable,
        grow,
        width,
        height,
    });

    return (
        <LayoutContainer
            prefix="panel"
            direction={horizontal === true ? "row" : "col"}
            className={`dr-panel ${brand ? "dr-brand" : ""} ${className} ${
                styles.string
            } ${height} ${width} ${rounded} ${border === true ? "border" : ""} ${
                padding === true ? defaultPadding : "p-0"
            }`}
            style={brand ? { "--brand": brand } : undefined}
            onClick={onClick}
            scrollable={scrollable} // must include this here as we separated props
            space={false}
            width={width}
            height={height}
        >
            {children}
        </LayoutContainer>
    );
};

Panel.Header = PanelHeader;
Panel.Body = PanelBody;
Panel.Footer = PanelFooter;

/**
 *
 * Panel2
 */

const PanelHeader2 = ({
    children,
    size = "md", // xs · sm · md · lg · xl: the title on the type scale (DASH-196); never set by the variant
    border = false,
    className = "",
    padding = true,
    defaultPadding = "p-4",
    rounded = "rounded-t",
    direction = "horizontal",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_HEADER_2, currentTheme, {
        ...props,
        height: "h-auto",
        grow: false,
    });
    return (
        <div
            data-size={size}
            className={`dr-panel-header dr-v2 flex ${direction === "horizontal" ? "flex-row" : "flex-col"} ${rounded} ${
                border === true ? "border-b" : ""
            } justify-between items-center ${
                padding === true ? defaultPadding : "p-0"
            } ${className} ${styles.string}`}
        >
            {children}
        </div>
    );
};

const PanelBody2 = ({
    children,
    scrollable = false,
    className = "",
    onClick = undefined,
    defaultPadding = "p-4",
    padding = true,
    height = "h-full",
    width = "w-full",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_2, currentTheme, {
        ...props,
        scrollable: false,
        scrollable,
        padding,
        width: "w-full",
        height,
    });

    return (
        <LayoutContainer
            {...props}
            className={`dr-panel-body dr-v2 ${className} ${styles.string} ${
                padding === true ? defaultPadding : "p-0"
            }`}
            scrollable={scrollable}
            width={"w-full"}
            height={"h-full"}
            direction={props.horizontal === true ? "row" : "col"}
            space={false}
            onClick={onClick}
        >
            {children}
        </LayoutContainer>
    );
};

const PanelFooter2 = ({
    children,
    className = "",
    defaultPadding = "p-4",
    padding = true,
    rounded = "rounded-b",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_FOOTER_2, currentTheme, {
        ...props,
        height: "h-auto",
        grow: false,
    });
    return (
        <div
            className={`dr-panel-footer dr-v2 flex flex-row ${rounded} justify-between items-center ${className} ${
                styles.string
            } ${padding === true ? defaultPadding : "p-0"}`}
        >
            {children}
        </div>
    );
};

const Panel2 = ({
    horizontal,
    children,
    onClick = undefined,
    width = "w-full",
    height = "",
    padding = true,
    scrollable = true,
    className = "",
    direction = "col",
    grow = true,
    defaultPadding = "p-4",
    border = true,
    rounded = "rounded-md",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_2, currentTheme, {
        ...props,
        direction: horizontal === true ? "row" : "col",
        scrollable,
        width,
        height,
        grow,
    });

    return (
        <LayoutContainer
            direction={horizontal === true ? "row" : "col"}
            className={`dr-panel dr-v2 ${className} ${
                styles.string
            } ${height} ${width} ${rounded} ${border === true ? "border" : ""} ${
                padding === true ? defaultPadding : "p-0"
            }`}
            onClick={onClick}
            scrollable={scrollable}
            space={false}
            {...props}
        >
            {children}
        </LayoutContainer>
    );
};

Panel2.Header = PanelHeader2;
Panel2.Body = PanelBody2;
Panel2.Footer = PanelFooter2;

/**
 * Panel3
 *
 *
 */

const PanelHeader3 = ({
    children,
    size = "md", // xs · sm · md · lg · xl: the title on the type scale (DASH-196); never set by the variant
    border = false,
    className = "",
    padding = true,
    defaultPadding = "p-2",
    rounded = "rounded-t",
    direction = "horizontal",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_HEADER_3, currentTheme, {
        ...props,
        height: "h-auto",
        grow: false,
    });

    return (
        <div
            data-size={size}
            className={`dr-panel-header dr-v3 flex ${direction === "horizontal" ? "flex-row" : "flex-col"} ${rounded} ${
                border === true ? "border-b" : ""
            } justify-between items-center ${
                padding === true ? defaultPadding : "p-0"
            } ${className} ${styles.string}`}
        >
            {children}
        </div>
    );
};

const PanelBody3 = ({
    children,
    scrollable = false,
    className = "",
    space = true,
    onClick = undefined,
    defaultPadding = "p-2",
    padding = true,
    height = "h-full",
    width = "w-full",
    ...props
}) => {
    const themeContext = useContext(ThemeContext);
    try {
        const { currentTheme } = themeContext;
        const styles = getStylesForItem(themeObjects.PANEL_3, currentTheme, {
            ...props,
            direction: props.horizontal === true ? "row" : "col",
            scrollable,
            padding,
            width: "w-full",
            height,
        });

        return (
            <LayoutContainer
                {...props}
                className={`dr-panel-body dr-v3 ${className} ${styles.string} ${
                    padding === true ? defaultPadding : "p-0"
                }`}
                scrollable={scrollable}
                width={"w-full"}
                height={height}
                direction={props.horizontal === true ? "row" : "col"}
                space={false}
                onClick={onClick}
            >
                {children}
            </LayoutContainer>
        );
    } catch (e) {
        return null;
    }
};

const PanelFooter3 = ({
    children,
    className = "",
    padding = true,
    defaultPadding = "p-2",
    rounded = "rounded-b",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_FOOTER_3, currentTheme, {
        ...props,
        height: "h-auto",
        grow: false,
    });
    return (
        <div
            className={`dr-panel-footer dr-v3 flex flex-row ${rounded} justify-between items-center ${
                padding === true ? defaultPadding : "p-0"
            } ${className} ${styles.string}`}
        >
            {children}
        </div>
    );
};

const Panel3 = ({
    horizontal,
    children,
    onClick = undefined,
    width = "w-full",
    height = "",
    padding = true,
    scrollable = true,
    className = "",
    grow = true,
    defaultPadding = "p-2",
    border = true,
    rounded = "rounded",
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL_3, currentTheme, {
        ...props,
        direction: horizontal === true ? "row" : "col",
        scrollable,
        padding,
        width,
        height,
        grow,
    });

    return (
        <LayoutContainer
            direction={horizontal === true ? "row" : "col"}
            className={`dr-panel dr-v3 ${className} ${
                styles.string
            } ${height} ${width} ${rounded} ${border === true ? "border" : ""} ${
                padding === true ? defaultPadding : "p-0"
            }`}
            onClick={onClick}
            scrollable={scrollable}
            space={false}
            {...props}
        >
            {children}
        </LayoutContainer>
    );
};

Panel3.Header = PanelHeader3;
Panel3.Body = PanelBody3;
Panel3.Footer = PanelFooter3;

export { Panel, Panel2, Panel3 };
