import React, { useState } from "react";
import { mock, MockWrapper } from "../../Mock";
import { ListRow } from "./ListRow";
import { Checkbox } from "../Input/Checkbox";
import { Switch } from "../Input/Switch";
import { Toggle3 } from "../Toggle";
import { Button3 } from "../Button";
import { ButtonIcon3 } from "../ButtonIcon";

export default {
    title: "Composites/ListRow",
    component: ListRow,
};

// A bordered list whose rows are split by hairlines (the mockups' `.ulist`).
const List = ({ children, label, accent = null }) => (
    <div
        role="group"
        aria-label={label}
        style={{
            display: "flex",
            flexDirection: "column",
            // The Bot settings mockup's list is 846px wide.
            maxWidth: 846,
            border: "1px solid var(--hairline)",
            borderRadius: "var(--r-md)",
            overflow: "hidden",
            // The mockups' indigo Aurora accent, for side-by-side checks.
            ...(accent ? { "--accent": accent } : {}),
        }}
    >
        {React.Children.map(children, (child, i) => (
            <div
                style={{
                    borderTop: i ? "1px solid var(--hairline)" : undefined,
                }}
            >
                {child}
            </div>
        ))}
    </div>
);

// From the Bot settings mockup's Skills section: attached skills first
// (rule 4), each row one line (rule 5), details only when expanded.
const SKILLS = [
    {
        key: "size",
        name: "Size a task",
        about: "Estimates a ticket in points from its description and the files it touches, and says what drove the estimate.",
    },
    {
        key: "triage",
        name: "Triage a bug report",
        about: "Reads a bug report, finds the likely component and asks for the missing steps to reproduce.",
    },
    {
        key: "release",
        name: "Write release notes",
        about: "Turns merged pull requests into release notes grouped by feature, fix and chore.",
    },
    {
        key: "review",
        name: "Review a pull request",
        about: "Checks a diff against the repo's rules and leaves comments on the lines that break them.",
    },
];

export const SkillsList = () => {
    const [on, setOn] = useState({ size: true, triage: true });
    const [always, setAlways] = useState({ size: true });
    const [open, setOpen] = useState("size");
    const rows = SKILLS.filter((s) => on[s.key]).concat(
        SKILLS.filter((s) => !on[s.key])
    );
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <List label="Skills" accent="#5b58e6">
                {rows.map((s) => (
                    <ListRow
                        key={s.key}
                        size="lg"
                        testId={`skill-row-${s.key}`}
                        title={s.name}
                        leading={
                            <Checkbox
                                ariaLabel={`Attach ${s.name}`}
                                checked={!!on[s.key]}
                                onChange={(v) => setOn({ ...on, [s.key]: v })}
                            />
                        }
                        control={
                            on[s.key] ? (
                                // The smallest switch (16x28) until Switch
                                // gets a small, label-first size.
                                <Toggle3
                                    text="Always load"
                                    enabled={!!always[s.key]}
                                    setEnabled={(v) =>
                                        setAlways({ ...always, [s.key]: v })
                                    }
                                />
                            ) : null
                        }
                        expanded={open === s.key}
                        onToggle={(next) => setOpen(next ? s.key : "")}
                        details={
                            <div className="flex flex-col items-start gap-2">
                                <p className="m-0">{s.about}</p>
                                <Button3
                                    title="Show whole skill"
                                    onClick={() => {}}
                                />
                            </div>
                        }
                    />
                ))}
            </List>
        </MockWrapper>
    );
};

// Every slot at once: a group checkbox that's partly on, an icon, the one
// control, a hover action and the expand arrow.
export const OneLine = () => {
    const tools = ["list_issues", "get_issue", "create_issue"];
    const [picked, setPicked] = useState({ list_issues: true });
    const [open, setOpen] = useState(false);
    const count = tools.filter((t) => picked[t]).length;
    const setAll = (v) =>
        setPicked(Object.fromEntries(tools.map((t) => [t, v])));
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <List label="Services">
                <ListRow
                    icon="plug"
                    title="GitHub"
                    leading={
                        <Checkbox
                            ariaLabel="Use every GitHub tool"
                            checked={count === tools.length}
                            indeterminate={count > 0 && count < tools.length}
                            onChange={(v) => setAll(v)}
                        />
                    }
                    control={
                        <Switch
                            label="Ask first"
                            checked={false}
                            onChange={() => {}}
                        />
                    }
                    trailing={
                        <ButtonIcon3
                            icon="xmark"
                            ariaLabel="Remove GitHub"
                            onClick={() => {}}
                        />
                    }
                    expanded={open}
                    onToggle={setOpen}
                    details={
                        <div className="flex flex-col gap-1">
                            {tools.map((t) => (
                                <Checkbox
                                    key={t}
                                    label={t}
                                    checked={!!picked[t]}
                                    onChange={(v) =>
                                        setPicked({ ...picked, [t]: v })
                                    }
                                />
                            ))}
                        </div>
                    }
                />
                <ListRow
                    icon="plug"
                    title="Slack"
                    leading={
                        <Checkbox
                            ariaLabel="Use every Slack tool"
                            checked={false}
                            onChange={() => {}}
                        />
                    }
                    onToggle={() => {}}
                />
            </List>
        </MockWrapper>
    );
};
