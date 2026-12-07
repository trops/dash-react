import { forwardRef, useContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";
import { getDashTokens } from "@dash/Hooks/useDashTokens";
import { SubHeading3 } from "./Text/Heading";

/**
 * The title row of a card that has a `title` (DASH-279): a 14px semibold
 * heading (SubHeading3), stronger than the rows below it, with `actions` on
 * the right.
 */
function CardTitleRow({ id, title, actions }) {
    return (
        <div className="dr-card-title-row flex flex-row items-center justify-between gap-3 mb-3">
            <SubHeading3
                as="h3"
                padding={false}
                className="dr-card-title min-w-0"
            >
                <span id={id}>{title}</span>
            </SubHeading3>
            {actions && (
                <div className="flex flex-row items-center gap-2 flex-shrink-0">
                    {actions}
                </div>
            )}
        </div>
    );
}

// variant="outline": a flat bordered box on the well fill (a section on a
// settings screen): hairline border, no shadow, ~14px padding. Pass
// padding="p-0" for a list whose rows run edge to edge.
const OUTLINE = {
    padding: "px-4 py-3",
    rounded: "rounded-lg",
    shadow: "shadow-none",
};

/**
 * A card with `onClick` is a button (WCAG 2.1.1 / 4.1.2): it takes focus,
 * Enter and Space activate it, `ariaLabel` names it, and `disabled` makes it
 * inert and says so. Without `onClick` a card is plain content.
 */
function clickableProps(onClick, { disabled = false, ariaLabel } = {}) {
    if (!onClick) return {};
    return {
        role: "button",
        tabIndex: disabled ? -1 : 0,
        "aria-disabled": disabled || undefined,
        "aria-label": ariaLabel || undefined,
        "data-clickable": "true",
        onClick: disabled ? undefined : onClick,
        onKeyDown: disabled
            ? undefined
            : (e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onClick(e);
                  }
              },
    };
}

const Card = forwardRef(
    (
        {
            children,
            size = "md", // xs · sm · md · lg · xl: the title on the type scale (DASH-196)
            onClick = null,
            // "default" (raised) or "outline" (flat, hairline, no shadow)
            variant = "default",
            // A heading row at the top; `actions` sit at its right.
            title = null,
            actions = null,
            padding: paddingProp,
            rounded: roundedProp,
            shadow: shadowProp,
            className = "",
            hover = false,
            selected = false,
            disabled = false,
            ariaLabel = null,
            // DASH-280: a clickable card that shows or hides something
            // (a run's details): aria-expanded, and the accent edge while
            // it's open. null (default) leaves it out.
            expanded = null,
            testId,
            ...props
        },
        ref
    ) => {
        const outline = variant === "outline";
        const padding = paddingProp ?? (outline ? OUTLINE.padding : "p-6");
        const rounded =
            roundedProp ?? (outline ? OUTLINE.rounded : "rounded-lg");
        const shadow = shadowProp ?? (outline ? OUTLINE.shadow : "shadow-sm");
        const { currentTheme } = useContext(ThemeContext);
        const styles = getStylesForItem(themeObjects.CARD, currentTheme, {
            ...props,
            scrollable: false,
            grow: false,
        });

        const uuid = getUUID("", "card");
        const hasTitle = title !== null && title !== undefined && title !== "";
        const titleId = hasTitle ? `${uuid}-title` : undefined;
        const tokens = getDashTokens(currentTheme);
        const outlineBorder = outline ? tokens.hairline : "";
        const outlineFill = outline ? tokens.well : "";

        const hoverBg = styles.hoverBackgroundColor || "";
        const hoverBorder = styles.hoverBorderColor || "";
        const selectedBg = selected ? hoverBg.replace(/^hover:/, "") : "";
        const selectedBorder = selected
            ? hoverBorder.replace(/^hover:/, "")
            : "";
        const hoverStyles =
            hover && !selected
                ? `hover:shadow-md ${hoverBg} ${hoverBorder}`
                : hover
                  ? "hover:shadow-md"
                  : "";
        const clickableStyles = onClick
            ? disabled
                ? "cursor-not-allowed"
                : "cursor-pointer"
            : "";

        return (
            <div
                ref={ref}
                id={uuid}
                data-testid={testId}
                data-size={size}
                data-variant={outline ? "outline" : undefined}
                role={!onClick && hasTitle ? "group" : undefined}
                aria-labelledby={!onClick && hasTitle ? titleId : undefined}
                {...clickableProps(onClick, { disabled, ariaLabel })}
                aria-expanded={
                    onClick && expanded !== null ? !!expanded : undefined
                }
                className={`dr-card ${outline && !selected ? outlineFill : selected ? selectedBg : styles.backgroundColor} ${outline && !selected ? outlineBorder : selected ? selectedBorder : styles.borderColor} ${styles.textColor} ${padding} ${rounded} ${shadow} transition-all duration-200 ${hoverStyles} ${clickableStyles} border ${className}`}
            >
                {hasTitle && (
                    <CardTitleRow
                        id={titleId}
                        title={title}
                        actions={actions}
                    />
                )}
                {children}
            </div>
        );
    }
);

const Card2 = forwardRef(
    (
        {
            children,
            size = "md", // xs · sm · md · lg · xl: the title on the type scale (DASH-196)
            onClick = null,
            padding = "p-4",
            rounded = "rounded-md",
            shadow = "shadow-sm",
            className = "",
            hover = false,
            selected = false,
            disabled = false,
            ariaLabel = null,
            testId,
            ...props
        },
        ref
    ) => {
        const { currentTheme } = useContext(ThemeContext);
        const styles = getStylesForItem(themeObjects.CARD_2, currentTheme, {
            ...props,
            scrollable: false,
            grow: false,
        });

        const uuid = getUUID("", "card-2");

        const hoverBg = styles.hoverBackgroundColor || "";
        const hoverBorder = styles.hoverBorderColor || "";
        const selectedBg = selected ? hoverBg.replace(/^hover:/, "") : "";
        const selectedBorder = selected
            ? hoverBorder.replace(/^hover:/, "")
            : "";
        const hoverStyles =
            hover && !selected
                ? `hover:shadow-md ${hoverBg} ${hoverBorder}`
                : hover
                  ? "hover:shadow-md"
                  : "";
        const clickableStyles = onClick
            ? disabled
                ? "cursor-not-allowed"
                : "cursor-pointer"
            : "";

        return (
            <div
                ref={ref}
                id={uuid}
                data-testid={testId}
                data-size={size}
                {...clickableProps(onClick, { disabled, ariaLabel })}
                className={`dr-card dr-v2 ${selected ? selectedBg : styles.backgroundColor} ${selected ? selectedBorder : styles.borderColor} ${styles.textColor} ${padding} ${rounded} ${shadow} transition-all duration-200 ${hoverStyles} ${clickableStyles} border ${className}`}
            >
                {children}
            </div>
        );
    }
);

const Card3 = forwardRef(
    (
        {
            children,
            size = "md", // xs · sm · md · lg · xl: the title on the type scale (DASH-196)
            onClick = null,
            padding = "p-2",
            rounded = "rounded",
            shadow = "shadow-none",
            className = "",
            hover = false,
            selected = false,
            disabled = false,
            ariaLabel = null,
            testId,
            ...props
        },
        ref
    ) => {
        const { currentTheme } = useContext(ThemeContext);
        const styles = getStylesForItem(themeObjects.CARD_3, currentTheme, {
            ...props,
            scrollable: false,
            grow: false,
        });

        const uuid = getUUID("", "card-3");

        const hoverBg = styles.hoverBackgroundColor || "";
        const hoverBorder = styles.hoverBorderColor || "";
        const selectedBg = selected ? hoverBg.replace(/^hover:/, "") : "";
        const selectedBorder = selected
            ? hoverBorder.replace(/^hover:/, "")
            : "";
        const hoverStyles =
            hover && !selected
                ? `hover:shadow-sm ${hoverBg} ${hoverBorder}`
                : hover
                  ? "hover:shadow-sm"
                  : "";
        const clickableStyles = onClick
            ? disabled
                ? "cursor-not-allowed"
                : "cursor-pointer"
            : "";

        return (
            <div
                ref={ref}
                id={uuid}
                data-testid={testId}
                data-size={size}
                {...clickableProps(onClick, { disabled, ariaLabel })}
                className={`dr-card dr-v3 ${selected ? selectedBg : styles.backgroundColor} ${selected ? selectedBorder : styles.borderColor} ${styles.textColor} ${padding} ${rounded} ${shadow} transition-all duration-200 ${hoverStyles} ${clickableStyles} border ${className}`}
            >
                {children}
            </div>
        );
    }
);

// Subcomponents for Card structure
Card.Header = ({ children, className = "" }) => (
    <div className={`border-b pb-2 mb-3 ${className}`}>{children}</div>
);

Card.Body = ({ children, className = "" }) => (
    <div className={className}>{children}</div>
);

Card.Footer = ({ children, className = "" }) => (
    <div className={`border-t pt-2 mt-3 ${className}`}>{children}</div>
);

// Apply same subcomponents to Card2 and Card3
Card2.Header = Card.Header;
Card2.Body = Card.Body;
Card2.Footer = Card.Footer;

Card3.Header = Card.Header;
Card3.Body = Card.Body;
Card3.Footer = Card.Footer;

export { Card, Card2, Card3 };
