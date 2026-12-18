import React, { useState } from "react";
import { Card } from "../../Common/Card";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { Button, Button2, Button3 } from "../../Common/Button";
import { Caption } from "../../Common/Text/Caption";
import { Paragraph2 } from "../../Common/Text/Paragraph";
import { TextArea } from "../../Common/Input/TextArea";
import { Changed, col, row } from "./Frame";

const PLAN_STEPS = [
    "Format the absolute value, then put the sign back",
    "Add tests for -999, -1200 and -1,500,000",
    "Open a pull request on dash-core",
];

/**
 * One approval card for any bot's "You approve" stop (DASH-330, John
 * 2026-12-18: "make all cards look like the card in the actual job").
 *
 * The Jobs screen's card, the same in the lead chat and the Inbox: what it
 * approves as the badge ("Plan"), "<Bot> · Job #N", the summary, the plan's
 * numbered steps, Approve plan and Send back… (a note for the bot, then
 * Send back), Edit <bot>'s checks › and Stop job. In the chat and the
 * Inbox it also has Open job (`go`: the Jobs screen at that step, John
 * 2026-12-18); on the Jobs screen it doesn't.
 */
export function ApprovalCard({
    bot = "Planner",
    job = 12,
    what = "Plan",
    summary = "Fix negative numbers in formatCount",
    steps = PLAN_STEPS,
    set,
    go = null,
}) {
    const [noting, setNoting] = useState(false);
    const [note, setNote] = useState("");
    const head = `${bot} · Job #${job}`;
    return (
        <Changed n="AC" block>
            <Card className="dr-chat-answer" padding="px-3 py-3">
                <div style={col({ gap: 8 })}>
                    <div style={row()}>
                        <StatusBadge dot={false} state="warning">
                            {what}
                        </StatusBadge>
                        <Caption>{head}</Caption>
                    </div>
                    <Paragraph2 padding={false} text={summary} />
                    <ol
                        style={{ margin: 0, paddingLeft: 16 }}
                        className="text-sm"
                    >
                        {steps.map((st) => (
                            <li key={st} style={{ listStyleType: "decimal" }}>
                                {st}
                            </li>
                        ))}
                    </ol>
                    {noting ? (
                        <TextArea
                            label={`Note for ${bot} if you send it back`}
                            rows={2}
                            value={note}
                            onChange={(v) => setNote(v)}
                        />
                    ) : null}
                    <div style={row({ flexWrap: "wrap" })}>
                        <Button
                            size="sm"
                            onClick={() => set && set({ planDone: true })}
                        >
                            {`Approve ${what.toLowerCase()}`}
                        </Button>
                        <Button2
                            size="sm"
                            onClick={() =>
                                noting
                                    ? set && set({ planDone: true })
                                    : setNoting(true)
                            }
                        >
                            {noting ? "Send back" : "Send back…"}
                        </Button2>
                        {go ? (
                            <Button2 size="sm" onClick={() => go({ job })}>
                                Open job
                            </Button2>
                        ) : null}
                    </div>
                    <div style={row({ justifyContent: "space-between" })}>
                        <Button3 size="sm">{`Edit ${bot}'s checks ›`}</Button3>
                        <Button3 size="sm" danger="text">
                            Stop job
                        </Button3>
                    </div>
                </div>
            </Card>
        </Changed>
    );
}

export default ApprovalCard;
