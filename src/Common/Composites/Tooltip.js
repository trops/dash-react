import {
    useContext,
    useState,
    useRef,
    useCallback,
    useEffect,
    useId,
    cloneElement,
    isValidElement,
} from "react";
import { createPortal } from "react-dom";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { getStylesForItem } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

const GAP = 8;

// Where the bubble goes, from the trigger's box. The bubble is `fixed` and
// portaled to <body>, so a glass panel (backdrop-filter) or an overflow:hidden
// row can't clip or misplace it, and the trigger needs no positioned wrapper.
function placement(rect, side) {
    const midX = rect.left + rect.width / 2;
    const midY = rect.top + rect.height / 2;
    switch (side) {
        case "bottom":
            return {
                top: rect.bottom + GAP,
                left: midX,
                transform: "translateX(-50%)",
            };
        case "left":
            return {
                top: midY,
                left: rect.left - GAP,
                transform: "translate(-100%, -50%)",
            };
        case "right":
            return {
                top: midY,
                left: rect.right + GAP,
                transform: "translateY(-50%)",
            };
        default:
            return {
                top: rect.top - GAP,
                left: midX,
                transform: "translate(-50%, -100%)",
            };
    }
}

// The arrow is a small square turned 45deg, half under the bubble, filled
// with the bubble's own background so the two match in every theme.
const ARROW = {
    top: { left: "50%", top: "100%" },
    bottom: { left: "50%", top: "0%" },
    left: { left: "100%", top: "50%" },
    right: { left: "0%", top: "50%" },
};

function chain(a, b) {
    if (!a) return b;
    if (!b) return a;
    return (event) => {
        a(event);
        b(event);
    };
}

/**
 * The tooltip behaviour without a wrapper: spread `triggerProps` on the
 * trigger and render `bubble` beside it (it's portaled, so it adds nothing to
 * the trigger's layout). `describe` links the bubble to the trigger with
 * aria-describedby; the bubble then stays mounted (hidden) so the description
 * is there before it shows. Turn it off when the tooltip only repeats the
 * trigger's accessible name.
 */
export function useTooltip({
    content,
    side = "top",
    delay = 200,
    className = "",
    describe = true,
    getAnchor = null,
}) {
    const [style, setStyle] = useState(null); // null: hidden
    const timeoutRef = useRef(null);
    const id = `dr-tooltip-${useId().replace(/:/g, "")}`;
    const context = useContext(ThemeContext) || {};
    const styles = getStylesForItem(
        themeObjects.TOOLTIP,
        context.currentTheme || {},
        { scrollable: false, grow: false }
    );

    const hide = useCallback(() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
        setStyle(null);
    }, []);

    const show = useCallback(
        (event) => {
            const anchor =
                (getAnchor && getAnchor()) || (event && event.currentTarget);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
                timeoutRef.current = null;
                if (!anchor || !anchor.getBoundingClientRect) return;
                setStyle(placement(anchor.getBoundingClientRect(), side));
            }, delay);
        },
        [delay, side, getAnchor]
    );

    // A fixed bubble would drift away from its trigger on scroll: hide it.
    useEffect(() => {
        if (!style) return undefined;
        window.addEventListener("scroll", hide, true);
        return () => window.removeEventListener("scroll", hide, true);
    }, [style, hide]);

    // No timer left running after unmount.
    useEffect(
        () => () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        },
        []
    );

    const onKeyDown = useCallback(
        (event) => {
            if (event.key === "Escape") hide();
        },
        [hide]
    );

    const has = content !== null && content !== undefined && content !== "";
    const triggerProps = has
        ? {
              onMouseEnter: show,
              onMouseLeave: hide,
              onFocus: show,
              onBlur: hide,
              onKeyDown,
              ...(describe ? { "aria-describedby": id } : {}),
          }
        : {};

    const mounted = has && (describe || !!style);
    const bubble =
        mounted && typeof document !== "undefined"
            ? createPortal(
                  <span
                      id={id}
                      role="tooltip"
                      hidden={!style}
                      style={style || undefined}
                      className={`dr-tooltip fixed z-50 pointer-events-none whitespace-nowrap ${styles.backgroundColor || ""} ${styles.textColor || ""} ${styles.borderRadius || "rounded-md"} ${styles.textSize || "text-xs"} ${styles.shadow || "shadow-lg"} ${styles.spacing || "px-2.5 py-1.5"} ${className}`}
                  >
                      {content}
                      <span
                          aria-hidden="true"
                          className={`dr-tooltip-arrow absolute -z-10 ${styles.backgroundColor || ""}`}
                          style={{
                              ...(ARROW[side] || ARROW.top),
                              width: 8,
                              height: 8,
                              transform: "translate(-50%, -50%) rotate(45deg)",
                          }}
                      />
                  </span>,
                  document.body
              )
            : null;

    return { id, triggerProps, bubble, visible: !!style, hide };
}

/**
 * A short label shown on hover and focus, linked to its trigger with
 * aria-describedby. A single element child (a <button>, an <a>) gets the
 * handlers itself: no wrapper. A component child sits in a `display:
 * contents` span, which adds no box, and the description goes on its first
 * focusable element.
 */
const Tooltip = ({
    content,
    children,
    side = "top", // "top" | "bottom" | "left" | "right"
    delay = 200,
    className = "",
}) => {
    const wrapRef = useRef(null);
    const isDomChild =
        isValidElement(children) && typeof children.type === "string";
    const getAnchor = useCallback(
        () => (wrapRef.current ? wrapRef.current.firstElementChild : null),
        []
    );
    const { id, triggerProps, bubble } = useTooltip({
        content,
        side,
        delay,
        className,
        getAnchor: isDomChild ? null : getAnchor,
    });
    const hasTip = !!triggerProps["aria-describedby"];

    // Component child: the description goes on what takes focus inside it.
    useEffect(() => {
        if (isDomChild || !hasTip || !wrapRef.current) return undefined;
        const target =
            wrapRef.current.querySelector(
                "button, a[href], input, select, textarea, [tabindex]"
            ) || wrapRef.current.firstElementChild;
        if (!target) return undefined;
        const before = target.getAttribute("aria-describedby");
        const ids = (before || "").split(/\s+/).filter(Boolean);
        if (!ids.includes(id)) ids.push(id);
        target.setAttribute("aria-describedby", ids.join(" "));
        return () => {
            if (before) target.setAttribute("aria-describedby", before);
            else target.removeAttribute("aria-describedby");
        };
    }, [isDomChild, hasTip, id]);

    if (isDomChild) {
        const own = children.props || {};
        const merged = {};
        Object.keys(triggerProps).forEach((key) => {
            merged[key] =
                key === "aria-describedby"
                    ? [own[key], triggerProps[key]].filter(Boolean).join(" ")
                    : chain(own[key], triggerProps[key]);
        });
        return (
            <>
                {cloneElement(children, merged)}
                {bubble}
            </>
        );
    }

    // eslint-disable-next-line no-unused-vars -- set on the focusable child above
    const { "aria-describedby": _describedBy, ...handlers } = triggerProps;
    return (
        <>
            <span ref={wrapRef} className="contents" {...handlers}>
                {children}
            </span>
            {bubble}
        </>
    );
};

export { Tooltip };
