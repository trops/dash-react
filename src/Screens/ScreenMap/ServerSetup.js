import React, { useState } from "react";
import { Stepper } from "../../Common/Composites/Stepper";
import { Field } from "../../Common/Composites/Field";
import { AlertBanner } from "../../Common/AlertBanner";
import { Button, Button2, Button3 } from "../../Common/Button";
import { InputText } from "../../Common/Input/InputText";
import { Checkbox } from "../../Common/Input/Checkbox";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { Tag } from "../../Common/Tag";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { Icon, col, row } from "./Frame";

/**
 * An MCP server's setup, as today's (McpCatalogDetail): Configure (name and
 * credentials), Authorize when it signs in through its own page, then Test
 * & Tools: Fetch Tools connects and lists its tools, and the ones ticked are
 * all widgets and bots may use. Save MCP Server saves it. Settings ›
 * Providers & tools › New provider and a dashboard's Connections › + Connect
 * both open it.
 *
 * Configure as the app draws it (John 2026-12-17, "Keep everything",
 * DASH-342): the ← back beside the title and the server's description; the
 * MCP SERVER CONNECTION box (transport, command, env vars); Advanced
 * Configuration (closed; its env var and header mappings are for servers
 * set up with OAuth or custom settings); Provider Name; the Authentication
 * fields, each with its hint.
 */

export const GITHUB_TOOLS = [
    "create_or_update_file",
    "search_repositories",
    "create_repository",
    "get_file_contents",
    "push_files",
    "create_issue",
    "create_pull_request",
    "fork_repository",
    "create_branch",
    "list_commits",
    "list_issues",
    "update_issue",
    "add_issue_comment",
    "search_code",
    "search_issues",
    "search_users",
    "get_issue",
    "get_pull_request",
    "list_pull_requests",
    "create_pull_request_review",
    "merge_pull_request",
    "get_pull_request_files",
    "get_pull_request_status",
    "update_pull_request_branch",
    "get_pull_request_comments",
    "get_pull_request_reviews",
];
export const JIRA_TOOLS = [
    "jira_get_issue",
    "jira_search",
    "jira_get_transitions",
    "jira_create_issue",
    "jira_update_issue",
    "jira_transition_issue",
    "jira_add_comment",
];
export const GMAIL_TOOLS = [
    "search_emails",
    "read_email",
    "list_email_labels",
    "draft_email",
    "send_email",
    "modify_email",
    "batch_modify_emails",
    "create_label",
    "update_label",
    "delete_email",
    "batch_delete_emails",
    "delete_label",
];
export const ALGOLIA_TOOLS = [
    "list_indices",
    "search",
    "get_settings",
    "get_object",
    "get_rules",
    "get_synonyms",
    "save_object",
    "set_settings",
    "delete_object",
];
const SLACK_TOOLS = [
    "channels_list",
    "conversations_history",
    "conversations_replies",
    "conversations_search_messages",
    "conversations_add_message",
];
const TOOLS = {
    GitHub: GITHUB_TOOLS,
    Jira: JIRA_TOOLS,
    "Atlassian (Jira + Confluence)": JIRA_TOOLS,
    Gmail: GMAIL_TOOLS,
    Algolia: ALGOLIA_TOOLS,
    Slack: SLACK_TOOLS,
};
/** The tools a service's server lists when Dash connects to it. */
export const toolsFor = (service) =>
    TOOLS[service] || ["list_items", "get_item", "search"];

export function ServerSetup({
    service,
    fields = [],
    note = null,
    browser = null,
    nameHint,
    onSave,
    onCancel,
    // Your own server: its own title, its fields' hint, and its env vars.
    title = null,
    configureNote = "Name & credentials",
    extra = null,
    // The server's one-line description, under the title.
    description = null,
    // What it runs: { transport, command, env: [names] } (the box).
    connection = null,
}) {
    const t = useDashTokens();
    const [advanced, setAdvanced] = useState(false);
    const tools = toolsFor(service);
    const steps = browser
        ? ["configure", "authorize", "tools"]
        : ["configure", "tools"];
    const [step, setStep] = useState(0);
    const [name, setName] = useState("");
    const [vals, setVals] = useState({});
    const [authorized, setAuthorized] = useState(false);
    const [fetched, setFetched] = useState(false);
    const [picked, setPicked] = useState(tools);
    const kind = steps[step];
    const all = picked.length === tools.length;
    const save = () =>
        onSave(
            name.trim() || nameHint,
            vals,
            !fetched || all ? null : tools.filter((n) => picked.includes(n))
        );
    return (
        <div style={col({ gap: 16 })}>
            <div style={row({ gap: 12, alignItems: "flex-start" })}>
                <button
                    type="button"
                    aria-label="Back"
                    onClick={onCancel}
                    className={t.muted}
                    style={{ paddingTop: 2 }}
                >
                    <Icon icon="arrow-left" />
                </button>
                <div style={col({ gap: 4 })}>
                    <SubHeading3
                        title={title || `Configure ${service}`}
                        padding={false}
                    />
                    {description ? <Caption>{description}</Caption> : null}
                </div>
            </div>
            <Stepper
                activeStep={step}
                onStepChange={setStep}
                showNavigation={false}
            >
                <Stepper.Step label="Configure" description={configureNote}>
                    <div style={col({ gap: 12 })}>
                        <div
                            className={`rounded-lg border ${t.hairline}`}
                            style={{ ...col({ gap: 8 }), padding: 16 }}
                        >
                            <SectionLabel text="MCP Server Connection" />
                            <div style={row({ gap: 8 })}>
                                <Caption>Transport:</Caption>
                                <Tag
                                    text={
                                        (connection && connection.transport) ||
                                        "stdio"
                                    }
                                />
                            </div>
                            {connection && connection.command ? (
                                <div style={row({ gap: 8 })}>
                                    <Caption>Command:</Caption>
                                    <code className="text-xs">
                                        {connection.command}
                                    </code>
                                </div>
                            ) : null}
                            {connection &&
                            connection.env &&
                            connection.env.length ? (
                                <div style={row({ gap: 8 })}>
                                    <Caption>Env Vars:</Caption>
                                    <Caption>
                                        {connection.env.join(", ")}
                                    </Caption>
                                </div>
                            ) : null}
                        </div>
                        <button
                            type="button"
                            aria-expanded={advanced}
                            onClick={() => setAdvanced(!advanced)}
                            className={`rounded-lg border text-left text-sm font-medium ${t.hairline}`}
                            style={{ ...row({ gap: 8 }), padding: "10px 16px" }}
                        >
                            <Icon
                                icon={
                                    advanced ? "chevron-down" : "chevron-right"
                                }
                            />
                            Advanced Configuration
                        </button>
                        {advanced ? (
                            <Caption>
                                Env var and header mappings, for servers set up
                                with OAuth or custom settings.
                            </Caption>
                        ) : null}
                        <Field label="Provider Name">
                            <InputText
                                ariaLabel="Provider Name"
                                placeholder={nameHint}
                                value={name}
                                onChange={setName}
                            />
                        </Field>
                        {fields.length ? (
                            <div
                                className={`border-t ${t.hairline}`}
                                style={{ paddingTop: 12 }}
                            >
                                <SectionLabel text="Authentication" />
                            </div>
                        ) : null}
                        {fields.map(([label, type, hint]) => (
                            <Field key={label} label={label}>
                                {hint ? <Caption>{hint}</Caption> : null}
                                <div style={row({ gap: 8 })}>
                                    <InputText
                                        className="flex-1"
                                        ariaLabel={label}
                                        type={
                                            type === "secret"
                                                ? "password"
                                                : "text"
                                        }
                                        value={vals[label] || ""}
                                        onChange={(v) =>
                                            setVals({ ...vals, [label]: v })
                                        }
                                    />
                                    {type === "file" || type === "folder" ? (
                                        <Button2
                                            size="sm"
                                            title="Choose…"
                                            onClick={() =>
                                                setVals({
                                                    ...vals,
                                                    [label]:
                                                        type === "file"
                                                            ? "~/Downloads/gcp-oauth.keys.json"
                                                            : "~/Code",
                                                })
                                            }
                                        />
                                    ) : null}
                                </div>
                            </Field>
                        ))}
                        {extra}
                        {note ? <Caption>{note}</Caption> : null}
                    </div>
                </Stepper.Step>
                {browser ? (
                    <Stepper.Step
                        label="Authorize"
                        description="OAuth authentication"
                    >
                        <div style={col({ gap: 12 })}>
                            <Caption>
                                Dash opens {browser}&apos;s own sign-in page in
                                your browser. Sign in there, then come back.
                            </Caption>
                            <div>
                                <Button
                                    size="sm"
                                    title={
                                        authorized ? "Authorized" : "Authorize"
                                    }
                                    disabled={authorized}
                                    onClick={() => setAuthorized(true)}
                                />
                            </div>
                            {authorized ? (
                                <AlertBanner
                                    variant="success"
                                    size="compact"
                                    animate={false}
                                    message={`Signed in to ${browser}.`}
                                />
                            ) : null}
                        </div>
                    </Stepper.Step>
                ) : null}
                <Stepper.Step
                    label="Test & Tools"
                    description="Verify & select tools"
                >
                    <div style={col({ gap: 12 })}>
                        <div style={row({ gap: 12 })}>
                            <Button
                                size="sm"
                                title="Fetch Tools"
                                onClick={() => setFetched(true)}
                            />
                            {fetched ? (
                                <Caption>
                                    Connected. It has {tools.length} tools.
                                </Caption>
                            ) : null}
                        </div>
                        {fetched ? (
                            <div style={col({ gap: 8 })}>
                                <div
                                    style={row({
                                        justifyContent: "space-between",
                                    })}
                                >
                                    <SectionLabel text="Allowed tools" />
                                    <Button3
                                        size="sm"
                                        title={
                                            all ? "Deselect all" : "Select all"
                                        }
                                        onClick={() =>
                                            setPicked(all ? [] : tools)
                                        }
                                    />
                                </div>
                                <Caption>
                                    Widgets and bots can use only the tools
                                    ticked here.
                                </Caption>
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "minmax(0,1fr) minmax(0,1fr)",
                                        gap: 4,
                                    }}
                                >
                                    {tools.map((n) => (
                                        <Checkbox
                                            key={n}
                                            label={n}
                                            checked={picked.includes(n)}
                                            onChange={(on) =>
                                                setPicked(
                                                    on
                                                        ? [...picked, n]
                                                        : picked.filter(
                                                              (x) => x !== n
                                                          )
                                                )
                                            }
                                        />
                                    ))}
                                </div>
                                <Caption>
                                    {picked.length} of {tools.length} tools
                                    selected
                                </Caption>
                            </div>
                        ) : (
                            <Caption>
                                Click &quot;Fetch Tools&quot; to test the
                                connection and discover available tools.
                            </Caption>
                        )}
                    </div>
                </Stepper.Step>
            </Stepper>
            <div style={row({ justifyContent: "space-between" })}>
                {step === 0 ? (
                    <Button3 size="sm" title="Cancel" onClick={onCancel} />
                ) : (
                    <Button3
                        size="sm"
                        title="Back"
                        onClick={() => setStep(step - 1)}
                    />
                )}
                <Caption>
                    Step {step + 1} of {steps.length}
                </Caption>
                {kind === "tools" ? (
                    <Button size="sm" title="Save MCP Server" onClick={save} />
                ) : (
                    <Button
                        size="sm"
                        title="Next"
                        disabled={kind === "authorize" && !authorized}
                        onClick={() => setStep(step + 1)}
                    />
                )}
            </div>
        </div>
    );
}
