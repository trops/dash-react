import React, { useState } from "react";
import { Card } from "../../Common/Card";
import { AlertBanner } from "../../Common/AlertBanner";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { Field } from "../../Common/Composites/Field";
import { InputText } from "../../Common/Input/InputText";
import { SelectInput } from "../../Common/Input/SelectInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { Changed, col, row } from "./Frame";

/**
 * Dashboard settings › Team › Shared values, defined by the user (John,
 * 2026-12-15): "the user should be able to define those shared values as
 * whatever they want". A team built from scratch starts with none (79);
 * + Add a shared value (77) names one, picks its kind and says what it's
 * for; each one can be edited or removed (78). Bots use it by name
 * ({emailAccount}); publishing the team carries the fields, never the
 * values, and whoever installs it fills them in during setup.
 */

// The kinds a shared value can be (the engine's setting types).
export const KINDS = [
    { value: "text", label: "Text" },
    { value: "folder", label: "Folder" },
    { value: "table", label: "List" },
];
// A package's own kinds keep their names (Code Factory's Tracker).
const OTHER = [{ value: "tracker", label: "Ticket tracker" }];
const kindLabel = (k) =>
    (KINDS.concat(OTHER).find((x) => x.value === k) || {}).label || k;

// {emailAccount} from "Email account".
export const nameOf = (label) =>
    String(label || "")
        .trim()
        .replace(/[^A-Za-z0-9 ]+/g, " ")
        .split(/\s+/)
        .filter(Boolean)
        .map((w, i) =>
            i === 0
                ? w.charAt(0).toLowerCase() + w.slice(1)
                : w.charAt(0).toUpperCase() + w.slice(1)
        )
        .join("");

// Code Factory's (its package declared these).
const FACTORY = [
    { label: "Work folder", kind: "folder", value: "~/Code/dash", w1: true },
    {
        label: "Repos",
        kind: "table",
        value: ["dash-core", "dash-electron", "dash-react"],
    },
    { label: "Base branch", kind: "text", value: "master" },
    { label: "Tracker", kind: "tracker", value: "Jira · DASH" },
];

function ValueControl({ v }) {
    if (v.kind === "folder") {
        return (
            <div style={row({ gap: 8 })}>
                <InputText
                    ariaLabel={v.label}
                    value={v.value || ""}
                    placeholder="None"
                    onChange={() => {}}
                    className="flex-1"
                />
                <Button2 title="Choose…" />
            </div>
        );
    }
    if (v.kind === "table") {
        return (
            <div style={row({ gap: 8, flexWrap: "wrap" })}>
                {(v.value || []).map((r) => (
                    <StatusBadge key={r} dot={false} state="neutral">
                        {r}
                    </StatusBadge>
                ))}
                <Button3 size="sm" title="Add" />
            </div>
        );
    }
    if (v.kind === "boolean") {
        return <Checkbox label="On" checked={!!v.value} onChange={() => {}} />;
    }
    return (
        <InputText
            ariaLabel={v.label}
            value={v.value || ""}
            placeholder="None"
            onChange={() => {}}
        />
    );
}

/** The add (or edit) form, inline in the card (77). */
function ValueForm({ initial = null, onCancel, onSave }) {
    const t = useDashTokens();
    const [label, setLabel] = useState(initial ? initial.label : "");
    const [kind, setKind] = useState(initial ? initial.kind : "text");
    const [about, setAbout] = useState(initial ? initial.about || "" : "");
    const [required, setRequired] = useState(
        initial ? !!initial.required : true
    );
    const [value, setValue] = useState(
        initial ? initial.value : kind === "table" ? [] : ""
    );
    const [item, setItem] = useState("");
    const name = nameOf(label);
    return (
        <div
            style={col({
                gap: 12,
                padding: 12,
                border: "1px solid var(--hairline)",
                borderRadius: 8,
            })}
        >
            <Field label="Name">
                <InputText
                    ariaLabel="Name"
                    value={label}
                    placeholder="e.g. Email account"
                    onChange={setLabel}
                />
            </Field>
            <Field label="Kind">
                <SelectInput
                    ariaLabel="Kind"
                    value={kind}
                    options={KINDS}
                    onChange={(k) => {
                        setKind(k);
                        setValue(k === "table" ? [] : "");
                    }}
                />
            </Field>
            {/* The Value box changes with the kind (John, 2026-12-15). */}
            <Field
                label="Value"
                hint="Bots get this when they run. You can change it later."
            >
                {kind === "table" ? (
                    <div style={col({ gap: 8 })}>
                        <div style={row({ gap: 8, flexWrap: "wrap" })}>
                            {(value || []).map((r) => (
                                <span key={r} style={row({ gap: 4 })}>
                                    <StatusBadge dot={false} state="neutral">
                                        {r}
                                    </StatusBadge>
                                    <ButtonIcon3
                                        icon="xmark"
                                        size="sm"
                                        ariaLabel={`Remove ${r}`}
                                        onClick={() =>
                                            setValue(
                                                value.filter((x) => x !== r)
                                            )
                                        }
                                    />
                                </span>
                            ))}
                        </div>
                        <div style={row({ gap: 8 })}>
                            <InputText
                                ariaLabel="Add an item"
                                value={item}
                                placeholder="e.g. support@acme.com"
                                onChange={setItem}
                                className="flex-1"
                            />
                            <Button3
                                size="sm"
                                title="Add item"
                                onClick={() => {
                                    if (item.trim())
                                        setValue(
                                            (value || []).concat(item.trim())
                                        );
                                    setItem("");
                                }}
                            />
                        </div>
                    </div>
                ) : (
                    <div style={row({ gap: 8 })}>
                        <InputText
                            ariaLabel="Value"
                            value={value || ""}
                            placeholder={
                                kind === "folder" ? "e.g. ~/Mail" : "None yet"
                            }
                            onChange={setValue}
                            className="flex-1"
                        />
                        {kind === "folder" ? <Button2 title="Choose…" /> : null}
                    </div>
                )}
            </Field>
            <Field
                label="What it's for"
                hint="Shown to whoever installs this team, so they know what to fill in."
            >
                <InputText
                    ariaLabel="What it's for"
                    value={about}
                    placeholder="e.g. The inbox the bots read and summarize"
                    onChange={setAbout}
                />
            </Field>
            <Checkbox
                label="Required: the team can't run without it"
                checked={required}
                onChange={() => setRequired(!required)}
            />
            <span className={`text-sm ${t.muted}`}>
                {name
                    ? `Bots use it as {${name}}.`
                    : "Bots use it by its name."}
            </span>
            <div style={row({ gap: 8, justifyContent: "flex-end" })}>
                <Button3 title="Cancel" onClick={onCancel} />
                <Button
                    title={initial ? "Save" : "Add"}
                    disabled={!name}
                    onClick={() =>
                        onSave({
                            label: label.trim(),
                            kind,
                            about,
                            required,
                            value,
                        })
                    }
                />
            </div>
        </div>
    );
}

/**
 * @param {boolean} isNew  the Inbox summary team, built from scratch
 * @param {boolean} [adding]  open the add form (the story's picture)
 */
export function SharedValues({ isNew, adding: addingAtStart = false }) {
    const t = useDashTokens();
    const [values, setValues] = useState(isNew ? [] : FACTORY);
    const [adding, setAdding] = useState(addingAtStart);
    const [editing, setEditing] = useState(null);
    return (
        <Card
            variant="outline"
            title="Shared values"
            padding="px-4 py-3"
            actions={
                <Changed n="77">
                    <Button2
                        size="sm"
                        title="+ Add a shared value"
                        onClick={() => {
                            setEditing(null);
                            setAdding(true);
                        }}
                    />
                </Changed>
            }
        >
            <div style={col({ gap: 12 })}>
                {values.length ? null : (
                    <Changed n="79" block>
                        <span className={`text-sm ${t.muted}`}>
                            No shared values yet. Add one for anything every bot
                            on this team needs, like an email account or a
                            folder. Bots use it by name, and when you publish
                            the team, whoever installs it fills these in.
                        </span>
                    </Changed>
                )}
                {values.map((v, i) =>
                    editing === i ? (
                        <ValueForm
                            key={v.label}
                            initial={v}
                            onCancel={() => setEditing(null)}
                            onSave={(next) => {
                                setValues(
                                    values.map((x, j) =>
                                        j === i ? { ...x, ...next } : x
                                    )
                                );
                                setEditing(null);
                            }}
                        />
                    ) : (
                        <Field
                            key={v.label}
                            label={
                                <div
                                    style={row({
                                        gap: 8,
                                        justifyContent: "space-between",
                                        width: "100%",
                                    })}
                                >
                                    <span>{v.label}</span>
                                    <Changed n="78">
                                        <span style={row({ gap: 4 })}>
                                            <span
                                                className={`text-xs ${t.muted}`}
                                            >
                                                {kindLabel(v.kind)}
                                            </span>
                                            <ButtonIcon3
                                                icon="pen"
                                                size="sm"
                                                ariaLabel={`Edit ${v.label}`}
                                                onClick={() => {
                                                    setAdding(false);
                                                    setEditing(i);
                                                }}
                                            />
                                            <ButtonIcon3
                                                icon="xmark"
                                                size="sm"
                                                ariaLabel={`Remove ${v.label}`}
                                                onClick={() =>
                                                    setValues(
                                                        values.filter(
                                                            (_x, j) => j !== i
                                                        )
                                                    )
                                                }
                                            />
                                        </span>
                                    </Changed>
                                </div>
                            }
                        >
                            <ValueControl v={v} />
                            {v.w1 ? (
                                <Changed n="W1" block>
                                    <AlertBanner
                                        variant="warning"
                                        size="compact"
                                        quiet
                                        animate={false}
                                        message="Probe also works in ~/Code/dash. If both teams run a job at the same time, they can overwrite each other's changes."
                                    />
                                </Changed>
                            ) : null}
                        </Field>
                    )
                )}
                {adding ? (
                    <Changed n="77" block>
                        <ValueForm
                            onCancel={() => setAdding(false)}
                            onSave={(v) => {
                                setValues(values.concat(v));
                                setAdding(false);
                            }}
                        />
                    </Changed>
                ) : null}
                <div>
                    <Button3
                        size="sm"
                        title="Show how bots use it"
                        disabled={!values.length}
                    />
                </div>
            </div>
        </Card>
    );
}

export default SharedValues;
