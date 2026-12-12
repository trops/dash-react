import React, { useState } from "react";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { ConfirmationModal } from "../../Common/Composites/ConfirmationModal";
import { AlertBanner } from "../../Common/AlertBanner";
import { Button, Button2, Button3 } from "../../Common/Button";
import { InputText } from "../../Common/Input/InputText";
import { SelectInput } from "../../Common/Input/SelectInput";
import { RadioGroup } from "../../Common/Input/RadioGroup";
import { Checkbox } from "../../Common/Input/Checkbox";
import { ProgressBar } from "../../Common/ProgressBar";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { ALL_BOTS } from "./Bots";
import { Changed, col, row } from "./Frame";

/**
 * Settings › AI models: today's page (AiAssistantSection, DASH-305). What
 * Dash's AI runs on (your Claude subscription through Claude Code, or an
 * Anthropic API key), each job's default model and style, Bot models,
 * spending limits and run limits. The models and limits wait for the page's
 * Save; Run AI with asks first; the key saves with its own button.
 *
 * Run AI with is the main LLM's source (`s.llmApiKey`), which Connections
 * reads: on an API key there are no LLM connectors.
 * 42: switching to the API key also lists the bots that use an LLM
 *     connector, since they won't run on it (John, 2026-12-11).
 */

const MODELS = [
    { value: "latest:opus", label: "Latest Opus", description: "Now Opus 5.5" },
    {
        value: "latest:sonnet",
        label: "Latest Sonnet",
        description: "Now Sonnet 5.5",
    },
    {
        value: "latest:haiku",
        label: "Latest Haiku",
        description: "Now Haiku 5.5",
    },
    { value: "opus-5-5", label: "Opus 5.5" },
    { value: "sonnet-5-5", label: "Sonnet 5.5" },
    { value: "haiku-5-5", label: "Haiku 5.5" },
];
const FAMILY = { opus: "Opus 5.5", sonnet: "Sonnet 5.5", haiku: "Haiku 5.5" };
const COST = {
    opus: "$0.42 a run",
    sonnet: "$0.09 a run",
    haiku: "$0.02 a run",
};
const familyOf = (v, fallback) =>
    !v
        ? fallback
        : v.includes("opus")
          ? "opus"
          : v.includes("sonnet")
            ? "sonnet"
            : "haiku";
const STYLES = [
    { value: "brief", label: "Brief" },
    { value: "normal", label: "Normal" },
    { value: "thorough", label: "Thorough" },
];

const MINE = ALL_BOTS.filter((b) => !b.builtIn);
const BOTS = MINE.filter((b) => !b.lead);
const LEADS = MINE.filter((b) => b.lead);
/** Bots that use an LLM connector (Connections' fixture). */
const ON_CONNECTORS = [["Mail summarizer", "Gmail (Claude)", "Inbox summary"]];

const JOBS = [
    [
        "bots",
        "Bots",
        `New bots start on this · ${BOTS.length} bots use it`,
        "opus",
    ],
    [
        "leads",
        "Dashboard leads",
        `${LEADS.length} leads · answer questions about their dashboard`,
        "haiku",
    ],
    ["planner", "Create · Planner", "Plans what to build", "opus"],
    ["builder", "Create · Builder", "Writes widgets", "sonnet"],
    ["checker", "Create · Checker", "Checks what was built", "sonnet"],
    ["scout", "Create · Scout", "Looks things up", "haiku"],
    ["dashLead", "Dash Lead", "Answers questions about Dash", "haiku"],
];
const COST_SUFFIX = {
    planner: " a step",
    builder: " a step",
    checker: " a check",
};

const LIMITS = [
    [
        "budget",
        "All AI together (bots, leads and Create)",
        "US dollars a month",
        true,
    ],
    ["perBot", "Each bot without its own limit", "US dollars a month", true],
    ["steps", "Steps per run · bots and leads", "Most bots finish in 3–8"],
    ["createSteps", "Steps per run · Create", "Building a widget takes more"],
    [
        "costPerRun",
        "Cost per run (US dollars, API key only)",
        "Stops a run that passes this, whatever its steps",
        true,
    ],
    [
        "minutes",
        "Time per run (minutes)",
        "Also stops a run stuck waiting on a tool",
    ],
];

const START = {
    models: {},
    styles: {},
    limits: {
        budget: "50",
        perBot: "",
        steps: "25",
        createSteps: "60",
        costPerRun: "",
        minutes: "20",
    },
    botModels: Object.fromEntries(
        BOTS.map((b) => [b.name, b.model === "Fast" ? "latest:haiku" : ""])
    ),
};

/** One flat section: a thin line above, its title (and action), its help. */
function Section({ title, help = null, action = null, children }) {
    const t = useDashTokens();
    return (
        <section
            aria-label={title}
            className={`border-t ${t.hairline}`}
            style={{ ...col({ gap: 12 }), paddingTop: 16 }}
        >
            <div style={row({ justifyContent: "space-between" })}>
                <SubHeading3 title={title} padding={false} />
                {action}
            </div>
            {help ? <Caption>{help}</Caption> : null}
            {children}
        </section>
    );
}

/** A limit as typed; empty means no limit. */
function LimitField({ label, hint, value, decimal, onChange }) {
    const bad =
        String(value).trim() !== "" &&
        !(Number(value) > 0 && (decimal || Number.isInteger(Number(value))));
    return (
        <div style={{ ...col({ gap: 4 }), width: 256 }}>
            <InputText
                label={label}
                value={value}
                placeholder="No limit"
                onChange={onChange}
            />
            <Caption>
                {bad
                    ? decimal
                        ? "Enter an amount, like 1 or 2.50."
                        : "Enter a whole number."
                    : hint}
            </Caption>
        </div>
    );
}

/**
 * The AI models page as a hook, like Providers & tools: its body, its
 * footer (the page's Save / Discard), its confirm, and a guard that asks
 * before unsaved changes are left.
 */
export function useAiModelsPage({ s, go }) {
    const t = useDashTokens();
    const onApi = !!s.llmApiKey;
    const [saved, setSaved] = useState(START);
    const [draft, setDraft] = useState(START);
    const [view, setView] = useState("page");
    const [ask, setAsk] = useState(null);
    const [cheaper, setCheaper] = useState(true);
    const [key, setKey] = useState({
        saved: true,
        replacing: false,
        text: "",
        note: null,
    });
    const [checked, setChecked] = useState("Model list checked today.");
    const [picked, setPicked] = useState([]);
    const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
    // A limit that isn't a number (or a whole one) can't be saved.
    const invalid = LIMITS.some(([k, , , decimal]) => {
        const v = String(draft.limits[k]).trim();
        return (
            v !== "" &&
            !(Number(v) > 0 && (decimal || Number.isInteger(Number(v))))
        );
    });
    const set = (part, k, v) =>
        setDraft({ ...draft, [part]: { ...draft[part], [k]: v } });

    const guard = (fn) => {
        if (!dirty) return fn();
        setAsk({
            title: "Discard unsaved changes?",
            message: "Your changes on this page haven't been saved.",
            confirmLabel: "Discard",
            onConfirm: () => {
                setAsk(null);
                setDraft(saved);
                fn();
            },
        });
    };
    const chooseBackend = (v) => {
        if (v === "subscription") return go({ llmApiKey: false });
        if (!key.saved) return;
        setAsk({ api: true });
    };
    const jobModel = (job, fallback) => familyOf(draft.models[job], fallback);
    const ownBots = BOTS.filter((b) => draft.botModels[b.name]);
    const botDefault = FAMILY[jobModel("bots", "opus")];

    /* ---- Bot models: every bot's model in one list ---- */
    if (view === "bots") {
        const all = picked.length === BOTS.length;
        const body = (
            <div style={col({ gap: 16 })}>
                <div>
                    <Button3
                        size="sm"
                        title="‹ AI models"
                        onClick={() => setView("page")}
                    />
                </div>
                <SubHeading as="h1" title="Bot models" padding={false} />
                <div style={row({ gap: 12 })}>
                    <Checkbox
                        label="Select all"
                        checked={all}
                        onChange={(on) =>
                            setPicked(on ? BOTS.map((b) => b.name) : [])
                        }
                    />
                    <div style={{ width: 224 }}>
                        <SelectInput
                            size="sm"
                            ariaLabel="Model for the selected bots"
                            placeholder="Model for the selected bots"
                            value=""
                            disabled={!picked.length}
                            onChange={(v) =>
                                setDraft({
                                    ...draft,
                                    botModels: {
                                        ...draft.botModels,
                                        ...Object.fromEntries(
                                            picked.map((n) => [
                                                n,
                                                v === "default" ? "" : v,
                                            ])
                                        ),
                                    },
                                })
                            }
                            options={[
                                {
                                    value: "default",
                                    label: `Bots default (${botDefault})`,
                                },
                                ...MODELS,
                            ]}
                        />
                    </div>
                </div>
                <div>
                    {BOTS.map((b) => {
                        const m = draft.botModels[b.name];
                        return (
                            <div
                                key={b.name}
                                className={`border-t ${t.hairline}`}
                                style={{
                                    ...row({ gap: 12 }),
                                    paddingTop: 8,
                                    paddingBottom: 8,
                                }}
                            >
                                <Checkbox
                                    ariaLabel={`Select ${b.name}`}
                                    checked={picked.includes(b.name)}
                                    onChange={(on) =>
                                        setPicked(
                                            on
                                                ? [...picked, b.name]
                                                : picked.filter(
                                                      (x) => x !== b.name
                                                  )
                                        )
                                    }
                                />
                                <span
                                    className="text-sm"
                                    style={{ flex: 1, minWidth: 0 }}
                                >
                                    {b.name}
                                    <Caption>
                                        {" "}
                                        {b.teams.length
                                            ? b.teams
                                                  .map((x) => x.team)
                                                  .join(", ")
                                            : "Not on a dashboard"}
                                    </Caption>
                                </span>
                                {familyOf(m, jobModel("bots", "opus")) ===
                                "opus" ? (
                                    <StatusBadge
                                        state="warning"
                                        label="Most expensive"
                                    />
                                ) : null}
                                <div style={{ width: 224 }}>
                                    <SelectInput
                                        size="sm"
                                        ariaLabel={`${b.name} model`}
                                        value={m || "default"}
                                        onChange={(v) =>
                                            set(
                                                "botModels",
                                                b.name,
                                                v === "default" ? "" : v
                                            )
                                        }
                                        options={[
                                            {
                                                value: "default",
                                                label: `Bots default (${botDefault})`,
                                            },
                                            ...MODELS,
                                        ]}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
        return {
            body,
            footer: footer(),
            modals: modal(),
            guard,
            reset: () => setView("page"),
        };
    }

    /* ---- the page ---- */
    const body = (
        <div style={col({ gap: 16 })}>
            <SubHeading as="h1" title="AI models" padding={false} />

            <Section
                title="Run AI with"
                help="Bots, dashboard leads and Create all use this."
            >
                <RadioGroup
                    name="ai-backend"
                    value={onApi ? "api" : "subscription"}
                    onChange={chooseBackend}
                    options={[
                        {
                            value: "subscription",
                            label: (
                                <span style={col({ gap: 4 })}>
                                    <span className="text-sm font-medium">
                                        Your Claude subscription (Claude Code
                                        CLI)
                                    </span>
                                    <Caption>
                                        Uses your Claude Code sign-in. Runs
                                        count toward your plan&apos;s usage, not
                                        a bill.
                                    </Caption>
                                </span>
                            ),
                        },
                        {
                            value: "api",
                            label: (
                                <span style={col({ gap: 4 })}>
                                    <span className="text-sm font-medium">
                                        Anthropic API key
                                    </span>
                                    <Caption>
                                        {key.saved
                                            ? "Paid per run from your Anthropic Console credits. Cheaper models for bots make them go much further."
                                            : "Add a key below first."}
                                    </Caption>
                                </span>
                            ),
                        },
                    ]}
                />
                <div style={{ ...col({ gap: 4 }), paddingLeft: 24 }}>
                    {key.saved && !key.replacing ? (
                        <div style={row({ gap: 12 })}>
                            <StatusBadge state="success" label="Key saved" />
                            <span className="text-sm font-mono">
                                sk-ant-…3f2a
                            </span>
                            <Button3
                                size="sm"
                                title="Replace key"
                                onClick={() =>
                                    setKey({
                                        ...key,
                                        replacing: true,
                                        note: null,
                                    })
                                }
                            />
                        </div>
                    ) : (
                        <div
                            style={{
                                ...row({ gap: 8 }),
                                alignItems: "flex-end",
                            }}
                        >
                            <div style={{ width: 320 }}>
                                <InputText
                                    label={
                                        key.saved
                                            ? "New key"
                                            : "Anthropic API key"
                                    }
                                    type="password"
                                    placeholder="sk-ant-…"
                                    value={key.text}
                                    onChange={(v) =>
                                        setKey({ ...key, text: v, note: null })
                                    }
                                />
                            </div>
                            <Button
                                size="sm"
                                title={key.saved ? "Replace key" : "Save key"}
                                disabled={!key.text.trim()}
                                onClick={() =>
                                    setKey({
                                        saved: true,
                                        replacing: false,
                                        text: "",
                                        note: key.saved
                                            ? "Key replaced."
                                            : "Key saved.",
                                    })
                                }
                            />
                            {key.saved ? (
                                <Button3
                                    size="sm"
                                    title="Cancel"
                                    onClick={() =>
                                        setKey({
                                            ...key,
                                            replacing: false,
                                            text: "",
                                        })
                                    }
                                />
                            ) : null}
                        </div>
                    )}
                    <Caption>
                        {key.note ||
                            (key.saved && !key.replacing
                                ? 'Saved as the "Anthropic (AI Assistant)" provider, encrypted on this computer. Manage it on the Providers page too.'
                                : key.saved
                                  ? "Replaces the saved key (sk-ant-…3f2a). Stored encrypted on this computer."
                                  : "No key saved yet. Paste one from the Anthropic Console (API keys). Stored encrypted on this computer.")}
                    </Caption>
                </div>
            </Section>

            <Section
                title="Default models"
                action={
                    <span style={row({ gap: 12 })}>
                        <Caption>{checked}</Caption>
                        <Button3
                            size="sm"
                            title="Check now"
                            onClick={() =>
                                setChecked("Checked just now. No new models.")
                            }
                        />
                    </span>
                }
                help={`Used by everything that doesn't pick its own. Latest moves up by itself when a newer model of that family comes out. Pick an exact version to stay on it.${onApi ? " Costs are estimates for one run on your API key." : ""}`}
            >
                <div role="list">
                    {JOBS.map(([job, name, sub, builtIn]) => {
                        const fam = jobModel(job, builtIn);
                        const chosen = draft.models[job] || "";
                        return (
                            <div
                                key={job}
                                role="listitem"
                                className={`border-t ${t.hairline}`}
                                style={{
                                    ...row({ gap: 12 }),
                                    paddingTop: 8,
                                    paddingBottom: 8,
                                }}
                            >
                                <span
                                    style={{
                                        ...col({ gap: 0 }),
                                        flex: 1,
                                        minWidth: 0,
                                    }}
                                >
                                    <span className="text-sm font-medium">
                                        {name}
                                    </span>
                                    <Caption>{sub}</Caption>
                                </span>
                                {fam === "opus" ? (
                                    <StatusBadge
                                        state="warning"
                                        label="Most expensive"
                                    />
                                ) : null}
                                <div style={{ width: 224 }}>
                                    <SelectInput
                                        size="sm"
                                        ariaLabel={`${name} model`}
                                        value={chosen}
                                        onChange={(v) => set("models", job, v)}
                                        options={[
                                            ...(chosen
                                                ? []
                                                : [
                                                      {
                                                          value: "",
                                                          label: `${FAMILY[builtIn]} (built in)`,
                                                      },
                                                  ]),
                                            ...MODELS,
                                        ]}
                                    />
                                </div>
                                <div style={{ width: 128 }}>
                                    <SelectInput
                                        size="sm"
                                        ariaLabel={`${name} style`}
                                        value={draft.styles[job] || ""}
                                        onChange={(v) => set("styles", job, v)}
                                        options={[
                                            ...(draft.styles[job]
                                                ? []
                                                : [
                                                      {
                                                          value: "",
                                                          label: "Not set",
                                                      },
                                                  ]),
                                            ...STYLES,
                                        ]}
                                    />
                                </div>
                                <span
                                    className={`text-xs ${t.muted}`}
                                    style={{ width: 112, textAlign: "right" }}
                                >
                                    {onApi
                                        ? COST[fam].replace(
                                              " a run",
                                              COST_SUFFIX[job] || " a run"
                                          )
                                        : "Included in plan"}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </Section>

            <Section title="Bot models">
                <div style={row({ justifyContent: "space-between", gap: 12 })}>
                    <span className="text-sm">
                        {ownBots.length
                            ? `${BOTS.length - ownBots.length} of ${BOTS.length} bots use the default (${botDefault}). ${ownBots.length} ${ownBots.length === 1 ? "picks its" : "pick their"} own.`
                            : `All ${BOTS.length} bots use the default (${botDefault}).`}
                        {jobModel("bots", "opus") === "opus"
                            ? " That's the most expensive model."
                            : ""}
                    </span>
                    <Button2
                        title={`Review all ${BOTS.length} bots`}
                        onClick={() => setView("bots")}
                    />
                </div>
            </Section>

            <Section
                title="Spending limits"
                help="A month's limit, in dollars, for runs on your API key. When one is reached, what it covers stops until next month or until you raise it. Leave it empty for no limit."
            >
                {LIMITS.slice(0, 2).map(([k, label, hint, decimal]) => (
                    <div key={k} style={col({ gap: 8 })}>
                        <LimitField
                            label={label}
                            hint={hint}
                            value={draft.limits[k]}
                            decimal={decimal}
                            onChange={(v) => set("limits", k, v)}
                        />
                        {k === "budget" && saved.limits.budget ? (
                            <div style={{ ...col({ gap: 4 }), maxWidth: 448 }}>
                                <ProgressBar
                                    value={Math.min(
                                        100,
                                        (12.4 / Number(saved.limits.budget)) *
                                            100
                                    )}
                                    size="sm"
                                />
                                <Caption>$12.40 used this month</Caption>
                            </div>
                        ) : null}
                    </div>
                ))}
            </Section>

            <Section
                title="Run limits"
                help="Stops a single run that goes on too long, so a bot can't loop. The run ends with a note saying which limit it hit. A step is one tool use."
            >
                {LIMITS.slice(2).map(([k, label, hint, decimal]) => (
                    <LimitField
                        key={k}
                        label={label}
                        hint={hint}
                        value={draft.limits[k]}
                        decimal={decimal}
                        onChange={(v) => set("limits", k, v)}
                    />
                ))}
            </Section>
        </div>
    );

    function footer() {
        return (
            <SettingsModal.Footer>
                <Caption>
                    {dirty ? "Unsaved changes" : "No unsaved changes"}
                </Caption>
                <Button2
                    title="Discard"
                    disabled={!dirty}
                    onClick={() => setDraft(saved)}
                />
                <Button
                    title="Save"
                    disabled={!dirty || invalid}
                    onClick={() => setSaved(draft)}
                />
            </SettingsModal.Footer>
        );
    }
    function modal() {
        if (!ask) return null;
        if (!ask.api) {
            return (
                <ConfirmationModal
                    isOpen
                    setIsOpen={() => setAsk(null)}
                    title={ask.title}
                    message={ask.message}
                    confirmLabel={ask.confirmLabel}
                    variant="danger"
                    onConfirm={ask.onConfirm}
                    onCancel={() => setAsk(null)}
                />
            );
        }
        return (
            <ConfirmationModal
                isOpen
                setIsOpen={() => setAsk(null)}
                title="Run AI with your API key?"
                confirmLabel="Use my API key"
                onConfirm={() => {
                    setAsk(null);
                    // The switch saves the cheaper defaults with it.
                    if (cheaper) {
                        const models = {
                            bots: "latest:haiku",
                            leads: "latest:haiku",
                            planner: "latest:sonnet",
                            ...saved.models,
                        };
                        setSaved({ ...saved, models });
                        setDraft({
                            ...draft,
                            models: { ...models, ...draft.models },
                        });
                    }
                    go({ llmApiKey: true });
                }}
                onCancel={() => setAsk(null)}
            >
                <div style={col({ gap: 12 })} className="text-sm">
                    <span>
                        These move to your Anthropic API key and are paid from
                        your Console credits:
                    </span>
                    <div role="list">
                        {[
                            [
                                `${BOTS.length} bots`,
                                ownBots.length
                                    ? `${BOTS.length - ownBots.length} on the default · ${ownBots.length} on their own`
                                    : "the default model",
                            ],
                            [
                                `${LEADS.length} dashboard leads`,
                                "the default model",
                            ],
                            ["Create (4 roles)", "their default models"],
                        ].map(([name, what]) => (
                            <div
                                key={name}
                                role="listitem"
                                className={`border-t ${t.hairline}`}
                                style={{
                                    ...row({
                                        justifyContent: "space-between",
                                        gap: 12,
                                    }),
                                    paddingTop: 4,
                                    paddingBottom: 4,
                                }}
                            >
                                <span>{name}</span>
                                <Caption>{what}</Caption>
                            </div>
                        ))}
                    </div>
                    <Caption>
                        A bot with its own model source (in its settings) stays
                        on it.
                    </Caption>
                    <Changed n="42" block>
                        <AlertBanner
                            variant="warning"
                            size="compact"
                            animate={false}
                            message={`An API key has no LLM connectors. ${ON_CONNECTORS.map(([bot, conn, dash]) => `${bot} (${dash}) uses ${conn}`).join("; ")}, so it won't run until it picks another account in its dashboard's Connections.`}
                        />
                    </Changed>
                    {jobModel("bots", "opus") === "opus" ? (
                        <AlertBanner
                            variant="warning"
                            size="compact"
                            animate={false}
                            message="Some jobs run on Opus 5.5 by default, the most expensive model: about $0.42 a run, against $0.02 on Haiku 5.5."
                        />
                    ) : null}
                    <Checkbox
                        label="Use cheaper defaults where you haven't chosen: Haiku for bots and leads, Sonnet for Create"
                        checked={cheaper}
                        onChange={setCheaper}
                    />
                    <Caption>
                        You can switch back any time. The default models stay as
                        you set them.
                    </Caption>
                </div>
            </ConfirmationModal>
        );
    }

    return {
        body,
        footer: footer(),
        modals: modal(),
        guard,
        reset: () => setView("page"),
    };
}
