import React, { forwardRef, useContext, useState } from "react";
import { ThemeContext } from "@dash/Context/ThemeContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "../Button";

/**
 * The one chat (design guide: "Chat"). Every conversation in Dash — the AI
 * Assistant, Ask the lead, Create's Planner and Ask, the Widget Builder —
 * renders these, so they look and behave alike.
 *
 * Styling comes from the Aurora tokens (`.dr-chat-*` in designSystem.css);
 * the theme classes here are fallbacks outside Aurora.
 */

function useChatTokens() {
    // The default context carries currentTheme: null — fall back to {}.
    const currentTheme = (useContext(ThemeContext) || {}).currentTheme || {};
    return {
        you: currentTheme["bg-primary-medium"] || "",
        reply:
            currentTheme["bg-secondary-dark"] ||
            currentTheme["bg-primary-dark"] ||
            "",
        text: currentTheme["text-primary-medium"] || "",
        muted: currentTheme["text-neutral-medium"] || "",
        hairline: currentTheme["border-neutral-dark"] || "",
    };
}

/**
 * DASH-293: a bot's face in any Dash palette color (the theme's Tailwind
 * families, aurora-palette.cjs). The 400 shade with dark ink in dark mode,
 * the 700 shade with white ink in light mode: 4.5:1 or better for every
 * family in both. Written out in full so Tailwind generates each class.
 * "amber" keeps its own Aurora amber (DASH-280).
 */
const AVATAR_PALETTE = {
    red: "[--dr-avatar-fill:theme(colors.red.400)] [--dr-avatar-fill-light:theme(colors.red.700)]",
    orange: "[--dr-avatar-fill:theme(colors.orange.400)] [--dr-avatar-fill-light:theme(colors.orange.700)]",
    yellow: "[--dr-avatar-fill:theme(colors.yellow.400)] [--dr-avatar-fill-light:theme(colors.yellow.700)]",
    lime: "[--dr-avatar-fill:theme(colors.lime.400)] [--dr-avatar-fill-light:theme(colors.lime.700)]",
    green: "[--dr-avatar-fill:theme(colors.green.400)] [--dr-avatar-fill-light:theme(colors.green.700)]",
    emerald:
        "[--dr-avatar-fill:theme(colors.emerald.400)] [--dr-avatar-fill-light:theme(colors.emerald.700)]",
    teal: "[--dr-avatar-fill:theme(colors.teal.400)] [--dr-avatar-fill-light:theme(colors.teal.700)]",
    cyan: "[--dr-avatar-fill:theme(colors.cyan.400)] [--dr-avatar-fill-light:theme(colors.cyan.700)]",
    sky: "[--dr-avatar-fill:theme(colors.sky.400)] [--dr-avatar-fill-light:theme(colors.sky.700)]",
    blue: "[--dr-avatar-fill:theme(colors.blue.400)] [--dr-avatar-fill-light:theme(colors.blue.700)]",
    indigo: "[--dr-avatar-fill:theme(colors.indigo.400)] [--dr-avatar-fill-light:theme(colors.indigo.700)]",
    violet: "[--dr-avatar-fill:theme(colors.violet.400)] [--dr-avatar-fill-light:theme(colors.violet.700)]",
    purple: "[--dr-avatar-fill:theme(colors.purple.400)] [--dr-avatar-fill-light:theme(colors.purple.700)]",
    fuchsia:
        "[--dr-avatar-fill:theme(colors.fuchsia.400)] [--dr-avatar-fill-light:theme(colors.fuchsia.700)]",
    pink: "[--dr-avatar-fill:theme(colors.pink.400)] [--dr-avatar-fill-light:theme(colors.pink.700)]",
    rose: "[--dr-avatar-fill:theme(colors.rose.400)] [--dr-avatar-fill-light:theme(colors.rose.700)]",
    gray: "[--dr-avatar-fill:theme(colors.gray.400)] [--dr-avatar-fill-light:theme(colors.gray.700)]",
    slate: "[--dr-avatar-fill:theme(colors.slate.400)] [--dr-avatar-fill-light:theme(colors.slate.700)]",
    zinc: "[--dr-avatar-fill:theme(colors.zinc.400)] [--dr-avatar-fill-light:theme(colors.zinc.700)]",
    neutral:
        "[--dr-avatar-fill:theme(colors.neutral.400)] [--dr-avatar-fill-light:theme(colors.neutral.700)]",
    stone: "[--dr-avatar-fill:theme(colors.stone.400)] [--dr-avatar-fill-light:theme(colors.stone.700)]",
};

/**
 * The round avatar a reply has beside it (a letter or two, or a node), on the
 * accent fill. Exported so the same face can stand for the bot outside the
 * thread: a "Planner" launcher button, the header of its chat (DASH-283).
 * `className` sets its size and shape (default a 32px circle).
 * `variant="soft"` (DASH-284) puts the letters on the accent tint instead of
 * the fill: a team's members in a row, quieter than the bot's own face.
 */
export const ChatAvatar = ({
    children,
    className = null,
    variant = null,
    // DASH-280: "accent" (default) or "amber" — a bot's own color, with ink
    // that keeps 4.5:1 in both modes. DASH-293: or any Dash palette family
    // ("emerald", "sky", "rose", "slate", …), the same way. An unknown name
    // falls back to the accent. `variant="empty"` is a dashed outline for a
    // bot that doesn't exist yet (Add bot's "+").
    color = "accent",
    // DASH-280: "md" a 32px circle (default); "lg" a 36px rounded square, a
    // settings window's title avatar. `className` still wins.
    size = "md",
}) => {
    const t = useChatTokens();
    const shape =
        className ||
        (size === "lg"
            ? "h-9 w-9 rounded-[10px] text-sm"
            : "h-8 w-8 rounded-full text-sm");
    const look =
        variant === "soft"
            ? "dr-chat-avatar-soft"
            : variant === "empty"
              ? "dr-chat-avatar-empty font-normal"
              : color === "amber"
                ? "dr-chat-avatar-amber"
                : AVATAR_PALETTE[color]
                  ? `dr-chat-avatar-palette ${AVATAR_PALETTE[color]}`
                  : "";
    return (
        <span
            data-color={color === "accent" ? undefined : color}
            className={`dr-chat-avatar ${look} flex-shrink-0 flex items-center justify-center font-bold ${t.you} ${t.text} ${shape}`}
            aria-hidden="true"
        >
            {children}
        </span>
    );
};

/**
 * One message.
 *
 * - `role="you"`: what the user said — right-aligned, accent-soft fill, no label.
 * - `role="reply"`: an answer — raised surface with an edge, named by `label`
 *   ("Planner", "Algolia Search Lead") with `meta` beside it (model · tokens),
 *   and an optional `footer` (e.g. an "Open as a plan" button).
 * - `role="note"`: a centered divider ("New conversation", "Planner asked the Scout…").
 *
 * `children` is the content; callers render markdown themselves.
 * `streaming` marks a reply that's still arriving: a spinner beside the
 * label (role=status, "Working") shows it's being worked on.
 * A reply has an avatar beside it — the label's first letter, or `avatar`
 * (a letter or a node; `false` for none) — and its `footer` takes the
 * column's full width, so a card can sit under the question it answers.
 */
export const ChatMessage = ({
    role = "reply",
    label = null,
    meta = null,
    footer = null,
    streaming = false,
    avatar = null,
    testId,
    className = "",
    children,
}) => {
    const t = useChatTokens();
    if (role === "note") {
        return (
            <div
                className={`dr-chat-note flex flex-row items-center gap-3 text-xs ${t.muted} ${className}`}
                role="separator"
                data-testid={testId}
            >
                <span
                    className={`flex-1 border-t ${t.hairline}`}
                    aria-hidden="true"
                />
                <span>{children}</span>
                <span
                    className={`flex-1 border-t ${t.hairline}`}
                    aria-hidden="true"
                />
            </div>
        );
    }
    if (role === "you") {
        return (
            <div
                className={`dr-chat-row-you flex flex-row justify-end ${className}`}
                data-testid={testId}
            >
                <div
                    className={`dr-chat-you px-2.5 py-2 rounded-lg text-sm whitespace-pre-wrap break-words leading-[1.45] ${t.you} ${t.text}`}
                    // Readable however wide the column is.
                    style={{ maxWidth: "min(80%, 40rem)" }}
                >
                    {children}
                </div>
            </div>
        );
    }
    const face =
        avatar === false
            ? null
            : avatar !== null
              ? avatar
              : label && typeof label === "string"
                ? label.trim().charAt(0).toUpperCase()
                : null;
    return (
        <div
            className={`dr-chat-row-reply flex flex-row items-start gap-3 ${className}`}
            data-testid={testId}
            aria-busy={streaming || undefined}
        >
            {face !== null ? <ChatAvatar>{face}</ChatAvatar> : null}
            <div className="flex-1 min-w-0 flex flex-col items-start gap-1">
                {label || meta || streaming ? (
                    <div className="flex flex-row items-baseline gap-2">
                        {label ? (
                            <span
                                className={`dr-chat-label text-xs font-semibold ${t.text}`}
                            >
                                {label}
                            </span>
                        ) : null}
                        {meta ? (
                            <span className={`dr-chat-meta text-xs ${t.muted}`}>
                                {meta}
                            </span>
                        ) : null}
                        {streaming ? (
                            <span
                                className={`dr-chat-working self-center text-xs ${t.muted}`}
                                role="status"
                                aria-label="Working"
                            >
                                <FontAwesomeIcon
                                    icon="spinner"
                                    className="h-3 w-3 animate-spin"
                                />
                            </span>
                        ) : null}
                    </div>
                ) : null}
                <div
                    className={`dr-chat-reply px-2.5 py-2 rounded-lg border text-sm break-words leading-[1.45] ${t.reply} ${t.text} ${t.hairline} ${
                        streaming ? "dr-chat-streaming" : ""
                    }`}
                    // A bubble on the left, with room on the right — a chat,
                    // not a log.
                    style={{ maxWidth: "min(88%, 46rem)" }}
                >
                    {children}
                </div>
                {footer ? (
                    <div className="dr-chat-footer w-full">{footer}</div>
                ) : null}
            </div>
        </div>
    );
};

/**
 * A tool call inside a chat: status dot, the tool's name in mono, where it
 * ran (`source`), and — when `children` are given — a disclosure for the
 * input/result details.
 *
 * @param {{ name: string, source?: string, status?: "running"|"done"|"error" }} props
 */
export const ChatToolCall = ({
    name,
    source = null,
    status = "done",
    defaultOpen = false,
    children = null,
    className = "",
}) => {
    const [open, setOpen] = useState(defaultOpen);
    const t = useChatTokens();
    const statusWord =
        { running: "Running", done: "Done", error: "Failed" }[status] || status;
    const head = (
        <>
            <span
                className={`dr-chat-tool-dot dr-chat-tool-${status} inline-block h-2 w-2 rounded-full shrink-0`}
                aria-hidden="true"
            />
            <span className="font-mono truncate">{name}</span>
            {source ? (
                <span className={`dr-chat-tool-source ${t.muted}`}>
                    · {source}
                </span>
            ) : null}
            <span className="sr-only">{statusWord}</span>
        </>
    );
    return (
        <div
            className={`dr-chat-tool rounded-md border text-xs ${t.hairline} ${className}`}
            data-status={status}
        >
            {children ? (
                <button
                    type="button"
                    className="dr-chat-tool-head w-full flex flex-row items-center gap-2 px-2.5 py-1.5 text-left"
                    aria-expanded={open}
                    onClick={() => setOpen((o) => !o)}
                >
                    {head}
                    <span className={`ml-auto ${t.muted}`} aria-hidden="true">
                        {open ? "▲" : "▼"}
                    </span>
                </button>
            ) : (
                <div className="dr-chat-tool-head flex flex-row items-center gap-2 px-2.5 py-1.5">
                    {head}
                </div>
            )}
            {children && open ? (
                <div
                    className={`dr-chat-tool-body px-2.5 py-2 border-t ${t.hairline}`}
                >
                    {children}
                </div>
            ) : null}
        </div>
    );
};

/**
 * The message box under a chat: a text area, Send (Stop while `busy`), and a
 * hint. Controlled: the caller owns `value`.
 *
 * Enter sends, Shift+Enter is a new line. `onKeyDown` runs first, so callers
 * can intercept keys (e.g. an @-mention menu) — calling `preventDefault()`
 * stops the send. `above` renders over the box (menus, recipient chips),
 * `leading` before the text area (a button that adds a picture).
 *
 * `ready` lets it send with no words: something else is going along.
 */
export const ChatComposer = forwardRef(function ChatComposer(
    {
        value = "",
        onChange = () => {},
        onSend = () => {},
        onStop = null,
        busy = false,
        disabled = false,
        placeholder = "Type a message…",
        ariaLabel = null,
        hint = "Enter to send · Shift+Enter for a new line",
        sendLabel = "Send",
        rows = 2,
        onKeyDown = null,
        above = null,
        leading = null,
        ready = false,
        className = "",
    },
    ref
) {
    const t = useChatTokens();
    const canSend =
        !disabled && !busy && (ready || String(value).trim() !== "");
    const send = () => {
        if (canSend) onSend(value);
    };
    return (
        <div
            className={`dr-chat-composer flex flex-col gap-1.5 px-4 pt-3 pb-3 border-t ${t.hairline} ${className}`}
        >
            {above}
            <div className="flex flex-row items-end gap-2">
                {leading}
                <textarea
                    ref={ref}
                    value={value}
                    rows={rows}
                    placeholder={placeholder}
                    aria-label={ariaLabel || placeholder || "Message"}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.value, e)}
                    onKeyDown={(e) => {
                        if (onKeyDown) onKeyDown(e);
                        if (e.defaultPrevented) return;
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            send();
                        }
                    }}
                    className={`dr-input flex-1 min-w-0 px-2.5 py-[7px] rounded-lg border text-sm leading-5 resize-none focus:outline-none disabled:opacity-50 ${t.reply} ${t.text} ${t.hairline}`}
                />
                {busy && onStop ? (
                    <Button
                        title="Stop"
                        danger
                        onClick={onStop}
                        className="shrink-0"
                    />
                ) : (
                    <Button
                        title={sendLabel}
                        onClick={send}
                        disabled={!canSend}
                        className="shrink-0"
                    />
                )}
            </div>
            {hint ? (
                <span className={`dr-chat-hint text-xs ${t.muted}`}>
                    {hint}
                </span>
            ) : null}
        </div>
    );
});
