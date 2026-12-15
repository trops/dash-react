import React, { useState } from "react";
import { Card } from "../../Common/Card";
import { Button3 } from "../../Common/Button";
import { Field } from "../../Common/Composites/Field";
import { ListRow } from "../../Common/Composites/ListRow";
import { OneList } from "../../Common/Composites/OneList";
import { SearchInput } from "../../Common/Input/SearchInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { Switch } from "../../Common/Input/Switch";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { Changed } from "./Frame";

/**
 * Dashboard settings › Team › Team skills, as the bot window's Skills page
 * (John, 2026-12-15, mark 80; replaces 53's + Add a skill menu): "N of M
 * on this team", Find a skill, one list (on the team first, then your
 * library), a tick per skill that gives it to every bot on the team, a
 * row that opens to show the skill, Always load on a skill the team has
 * (as a bot's: in every run's prompt), Show N more, and + New skill, which
 * opens Create on Making a skill with its ways (Ask AI, registry, folder,
 * write one).
 */
const LIBRARY = [
    "code-review-checklist",
    "dash-repo-map",
    "jira-labels",
    "release-notes",
    "security-review",
    "spot-duplicates",
    "summaries",
    "ticket-sizing",
    "write-docs",
    "writing-tests",
    "catalog-rules",
];

export function TeamSkillsList({ isNew, teamName, go }) {
    const t = useDashTokens();
    const [on, setOn] = useState(() =>
        isNew ? [] : ["code-review-checklist", "dash-repo-map"]
    );
    const [always, setAlways] = useState([]);
    const [query, setQuery] = useState("");
    const [all, setAll] = useState(false);
    const [open, setOpen] = useState("");
    const q = query.trim().toLowerCase();
    const hit = (n) => n.includes(q);
    const row = ({ key }) => (
        <ListRow
            size="lg"
            className="rounded-none"
            chosen={on.includes(key)}
            leading={
                <Checkbox
                    checked={on.includes(key)}
                    onChange={(v) =>
                        setOn(v ? on.concat(key) : on.filter((x) => x !== key))
                    }
                    ariaLabel={`Give ${key} to the team`}
                />
            }
            title={<span className="font-semibold">{key}</span>}
            control={
                on.includes(key) ? (
                    <Switch
                        size="xs"
                        labelPosition="start"
                        label="Always load"
                        ariaLabel={`Always load ${key}`}
                        checked={always.includes(key)}
                        onChange={(v) =>
                            setAlways(
                                v
                                    ? always.concat(key)
                                    : always.filter((x) => x !== key)
                            )
                        }
                    />
                ) : null
            }
            expanded={open === key}
            onToggle={(next) => setOpen(next ? key : "")}
            expandLabel={`Show ${key}`}
            details={
                <span className={`text-sm ${t.muted}`}>
                    When to use it, and its instructions, as in Settings ›
                    Skills.
                </span>
            }
        />
    );
    return (
        <Changed n="80" block>
            <Card variant="outline" title="Team skills" padding="px-4 py-3">
                <Field
                    hint={
                        <>
                            <span className={`font-semibold ${t.text}`}>
                                {on.length} of {LIBRARY.length} on this team
                            </span>{" "}
                            · Every bot on {teamName} gets the skills ticked
                            here. Always load puts a skill in every run&apos;s
                            prompt.
                        </>
                    }
                >
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Find a skill"
                        ariaLabel="Find a skill"
                    />
                    <OneList
                        initialCount={6}
                        showAll={all || q !== ""}
                        onShowAll={() => setAll(true)}
                        renderRow={row}
                        empty={q ? "No skills match." : "No skills yet."}
                        sections={[
                            {
                                label: `On ${teamName}`,
                                items: on.filter(hit).map((key) => ({ key })),
                                onClearAll: on.length
                                    ? () => setOn([])
                                    : undefined,
                            },
                            {
                                label: "Your library",
                                items: LIBRARY.filter(
                                    (k) => !on.includes(k) && hit(k)
                                ).map((key) => ({ key })),
                            },
                        ]}
                    />
                    <div>
                        <Button3
                            size="sm"
                            title="+ New skill"
                            onClick={() =>
                                go({
                                    create: { making: "skill", from: "team" },
                                })
                            }
                        />
                    </div>
                </Field>
            </Card>
        </Changed>
    );
}

export default TeamSkillsList;
