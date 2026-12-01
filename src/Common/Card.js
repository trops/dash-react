import { forwardRef, useContext } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem, getUUID } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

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
            padding = "p-6",
            rounded = "rounded-lg",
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
        const styles = getStylesForItem(themeObjects.CARD, currentTheme, {
            ...props,
            scrollable: false,
            grow: false,
        });

        const uuid = getUUID("", "card");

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
                className={`dr-card ${selected ? selectedBg : styles.backgroundColor} ${selected ? selectedBorder : styles.borderColor} ${styles.textColor} ${padding} ${rounded} ${shadow} transition-all duration-200 ${hoverStyles} ${clickableStyles} border ${className}`}
            >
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
