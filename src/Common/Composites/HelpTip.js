import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDashTokens } from "@dash/Hooks/useDashTokens";

const WIDTH = 280;
const GAP = 8;
// The least room between the note and the window's edge.
const EDGE = 8;

/**
 * Where the note's top goes: under the ⓘ, over it when it doesn't fit under,
 * and when it fits neither way, as low as keeps all of it on screen.
 */
export function noteTop({ top, bottom }, height, windowHeight) {
    const under = bottom + GAP;
    if (under + height <= windowHeight - EDGE) return under;
    const over = top - GAP - height;
    return over >= EDGE ? over : Math.max(EDGE, windowHeight - height - EDGE);
}

/**
 * HelpTip — the ⓘ beside a setting's name (John, 2026-12-20): click it for
 * a short note on what the setting does; click away or press Escape to
 * close. It opens under the ⓘ, or over it near the bottom of the window.
 * The note is portaled and `fixed`, so a panel's overflow can't clip
 * it. Field draws one when given `help`.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children  the note
 * @param {string} [props.title]  the setting's name: the note's heading and
 *   the button's "About <title>"
 * @param {string} [props.testId]
 */
export function HelpTip({ children, title = "", testId }) {
    const t = useDashTokens();
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState(null);
    const btn = useRef(null);
    const pop = useRef(null);
    const id = `dr-help-${useId().replace(/:/g, "")}`;

    // Before paint: the note is measured, then shown where it fits.
    useLayoutEffect(() => {
        if (!open) return undefined;
        const place = () => {
            const r = btn.current && btn.current.getBoundingClientRect();
            if (!r) return;
            const vw = window.innerWidth || 1024;
            const left = Math.max(
                EDGE,
                Math.min(r.left - 12, vw - WIDTH - EDGE)
            );
            const height = pop.current ? pop.current.offsetHeight : 0;
            const top = noteTop(r, height, window.innerHeight || 768);
            setPos({ top, left });
        };
        place();
        const away = (e) => {
            if (btn.current && btn.current.contains(e.target)) return;
            if (pop.current && pop.current.contains(e.target)) return;
            setOpen(false);
        };
        const key = (e) => {
            if (e.key !== "Escape") return;
            // Escape closes the note, not the window it's in.
            e.stopPropagation();
            setOpen(false);
        };
        window.addEventListener("mousedown", away, true);
        window.addEventListener("keydown", key, true);
        window.addEventListener("resize", place);
        window.addEventListener("scroll", place, true);
        return () => {
            window.removeEventListener("mousedown", away, true);
            window.removeEventListener("keydown", key, true);
            window.removeEventListener("resize", place);
            window.removeEventListener("scroll", place, true);
        };
    }, [open]);

    const note =
        open && typeof document !== "undefined"
            ? createPortal(
                  <div
                      ref={pop}
                      id={id}
                      role="note"
                      data-testid={testId ? `${testId}-note` : undefined}
                      className={`dr-help-note dr-modal-surface fixed z-[60] rounded-lg border px-3.5 py-3 text-sm leading-5 shadow-xl ${t.text}`}
                      style={{
                          top: pos ? pos.top : 0,
                          left: pos ? pos.left : 0,
                          width: WIDTH,
                          visibility: pos ? undefined : "hidden",
                      }}
                  >
                      {title ? (
                          <div className="font-semibold mb-1">{title}</div>
                      ) : null}
                      <div className={t.muted}>{children}</div>
                  </div>,
                  document.body
              )
            : null;

    return (
        <>
            <button
                ref={btn}
                type="button"
                className={`dr-help-tip inline-flex shrink-0 items-center justify-center rounded-full border text-[10px] font-bold leading-none ${t.muted}`}
                style={{ width: 16, height: 16, fontFamily: "Georgia, serif" }}
                aria-label={title ? `About ${title}` : "About this setting"}
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                data-testid={testId}
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen((o) => !o);
                }}
            >
                i
            </button>
            {note}
        </>
    );
}

export default HelpTip;
