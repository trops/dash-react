import React, { useState } from "react";
import { SettingsModal } from "../../Common/Composites/SettingsModal";
import { ListRow } from "../../Common/Composites/ListRow";
import { StatusBadge } from "../../Common/Composites/StatusBadge";
import { ChatAvatar } from "../../Common/Composites/Chat";
import { ConfirmationModal } from "../../Common/Composites/ConfirmationModal";
import { Field } from "../../Common/Composites/Field";
import { AlertBanner } from "../../Common/AlertBanner";
import { Button, Button2, Button3 } from "../../Common/Button";
import { ButtonIcon3 } from "../../Common/ButtonIcon";
import { InputText } from "../../Common/Input/InputText";
import { SearchInput } from "../../Common/Input/SearchInput";
import { Checkbox } from "../../Common/Input/Checkbox";
import { SelectInput } from "../../Common/Input/SelectInput";
import { Switch } from "../../Common/Input/Switch";
import { SectionLabel } from "../../Common/Text/SectionLabel";
import { SubHeading, SubHeading3 } from "../../Common/Text/Heading";
import { Caption } from "../../Common/Text/Caption";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { ALL_BOTS } from "./Bots";
import { Changed, Icon, col, openBlocked, row } from "./Frame";
import {
    ALGOLIA_TOOLS,
    GITHUB_TOOLS,
    GMAIL_TOOLS,
    JIRA_TOOLS,
    ServerSetup,
    toolsFor,
} from "./ServerSetup";

/**
 * Settings › Providers & tools: today's page (the Library board, DASH-317,
 * and the provider detail, DASH-298) with the approved changes marked. One
 * list of every account in Dash. A row opens its detail in place of the
 * list (← Providers & tools goes back); + New provider picks a kind and
 * opens its setup. Its Save and Discard sit in the window's footer.
 *
 * 38: LLM connector (was Claude connector), John 2026-12-11.
 * 39: Used by follows Connections: a dashboard row says it's that
 *     dashboard's account, and Open goes to its Connections.
 * 40: Each service's default account (PRD AC12; today's detail lost it).
 */

const KIND = {
    mcp: "Tools (MCP)",
    connector: "LLM connector",
    credential: "API key",
    websocket: "Live data",
};
const ORDER = ["mcp", "connector", "credential", "websocket"];
const SAVE_NOTE =
    "Edit any field in place. Save applies it: a running provider restarts with it.";

const group = (name, names) => names.map((n) => ({ name: n, group: name }));
const GMAIL_CONNECTOR = [
    ...group("Read-only", [
        "search_threads",
        "get_thread",
        "get_message",
        "list_labels",
        "list_drafts",
    ]),
    ...group("Changes things", [
        "create_draft",
        "label_thread",
        "unlabel_thread",
    ]),
    ...group("Deletes", ["trash_thread"]),
];
const ATLASSIAN_CONNECTOR = [
    ...group("Read-only", ["search", "getJiraIssue", "getConfluencePage"]),
    ...group("Changes things", [
        "createJiraIssue",
        "editJiraIssue",
        "transitionJiraIssue",
        "addCommentToJiraIssue",
    ]),
];
const readOnly = (tools) =>
    tools
        .filter((x) =>
            x.group ? x.group === "Read-only" : /^(get|list|search)/.test(x)
        )
        .map((x) => x.name || x);

const GITHUB_RUNS = [
    ["Runs", "npx -y @modelcontextprotocol/server-github"],
    ["Transport", "stdio"],
    ["Env vars", "GITHUB_PERSONAL_ACCESS_TOKEN"],
];
const PAT = () => [
    {
        label: "Personal Access Token",
        secret: true,
        value: "ghp_example_token",
    },
];

/** Every account in Dash (the same ones the Connections pages pick from). */
export const PROVIDERS = [
    {
        name: "trops",
        service: "GitHub",
        kind: "mcp",
        status: "Connected",
        fields: PAT(),
        tools: GITHUB_TOOLS,
        allowed: null,
        isDefault: true,
        usedBy: [
            [
                "Dashboard",
                "Code Factory",
                "Its GitHub account · 1 widget, 3 bots",
            ],
            ["Dashboard", "Probe", "Its GitHub account · 1 bot"],
            ["Bot", "Docs helper", "Not on a dashboard · uses the default"],
        ],
        edit: {
            transport: "stdio",
            runs: "npx -y @modelcontextprotocol/server-github",
            env: [["GITHUB_PERSONAL_ACCESS_TOKEN", "token"]],
            creds: [["token", "Personal Access Token"]],
        },
        connects: GITHUB_RUNS,
    },
    {
        name: "trops-reviewer",
        service: "GitHub",
        kind: "mcp",
        status: "Connected",
        fields: PAT(),
        tools: GITHUB_TOOLS,
        allowed: [
            ...readOnly(GITHUB_TOOLS),
            "add_issue_comment",
            "create_pull_request_review",
        ],
        isDefault: false,
        usedBy: [["Bot", "Reviewer", "Picked on Code Factory"]],
        edit: {
            transport: "stdio",
            runs: "npx -y @modelcontextprotocol/server-github",
            env: [["GITHUB_PERSONAL_ACCESS_TOKEN", "token"]],
            creds: [["token", "Personal Access Token"]],
        },
        connects: GITHUB_RUNS,
    },
    {
        name: "personal",
        service: "Gmail",
        kind: "mcp",
        status: "Connected",
        fields: [
            {
                label: "OAuth Keys File",
                file: true,
                value: "~/.gmail-mcp/gcp-oauth.keys.json",
            },
        ],
        authorize: "Google",
        tools: GMAIL_TOOLS,
        allowed: null,
        isDefault: true,
        usedBy: [["Dashboard", "Inbox summary", "Its Gmail account"]],
        edit: {
            transport: "stdio",
            runs: "npx -y @gongrzhe/server-gmail-autoauth-mcp",
            env: [],
            creds: [["oauthKeysPath", "OAuth Keys File"]],
        },
        connects: [
            ["Runs", "npx -y @gongrzhe/server-gmail-autoauth-mcp"],
            ["Transport", "stdio"],
        ],
    },
    {
        name: "databake",
        service: "Jira",
        kind: "mcp",
        status: "Connected",
        fields: [
            { label: "Site", value: "databake.atlassian.net" },
            { label: "Email", value: "bots@databake.example" },
            { label: "API token", secret: true, value: "jira_example_token" },
        ],
        tools: JIRA_TOOLS,
        allowed: null,
        isDefault: true,
        usedBy: [
            ["Dashboard", "Code Factory", "Its Jira account · 1 widget, 1 bot"],
            ["Dashboard", "Probe", "Its Jira account · 1 widget, 1 bot"],
        ],
        edit: {
            transport: "stdio",
            runs: "uvx mcp-atlassian",
            env: [
                ["JIRA_URL", "url"],
                ["JIRA_USERNAME", "email"],
                ["JIRA_API_TOKEN", "apiToken"],
            ],
            creds: [
                ["url", "Site"],
                ["email", "Email"],
                ["apiToken", "API token"],
            ],
        },
        connects: [
            ["Runs", "uvx mcp-atlassian"],
            ["Transport", "stdio"],
            ["Env vars", "JIRA_URL, JIRA_USERNAME, JIRA_API_TOKEN"],
        ],
    },
    {
        name: "Algolia",
        service: "Algolia",
        kind: "mcp",
        status: "Needs your key",
        missing: ["API Key"],
        waiting: "Catalog checker, Merchandiser and 1 more wait on this.",
        fields: [
            {
                label: "MCP Server URL",
                value: "https://mcp.algolia.com/1/merchandising/mcp",
            },
        ],
        tools: ALGOLIA_TOOLS,
        allowed: null,
        isDefault: true,
        usedBy: [
            [
                "Dashboard",
                "Algolia merchandising",
                "Its Algolia account · 1 widget, 2 bots",
            ],
        ],
        edit: {
            transport: "Streamable HTTP",
            endpoint: "https://mcp.algolia.com/1/merchandising/mcp",
            auth: "apiKey",
            headers: [["Authorization", "Bearer {{apiKey}}"]],
        },
        connects: [
            ["Runs", "Remote hosted server"],
            ["Transport", "Streamable HTTP"],
            ["Endpoint", "https://mcp.algolia.com/1/merchandising/mcp"],
            ["Headers", "Authorization"],
        ],
    },
    {
        name: "Gmail (Claude)",
        service: "Gmail",
        kind: "connector",
        status: "Connected",
        fields: [],
        tools: GMAIL_CONNECTOR,
        allowed: readOnly(GMAIL_CONNECTOR),
        usedBy: [["Bot", "Mail summarizer", "Picked on Inbox summary"]],
        connects: [
            ["Through", "Claude's connectors (the main LLM)"],
            ["Server", "claude.ai Gmail"],
        ],
    },
    {
        name: "Atlassian (Claude)",
        service: "Jira",
        kind: "connector",
        status: "Connected",
        fields: [],
        tools: ATLASSIAN_CONNECTOR,
        allowed: readOnly(ATLASSIAN_CONNECTOR),
        usedBy: [],
        connects: [
            ["Through", "Claude's connectors (the main LLM)"],
            ["Server", "claude.ai Atlassian"],
        ],
    },
];

/** The servers in Dash's catalog, with the fields each asks for. */
/**
 * A remote server that signs in with OAuth 2.0 (its own story only:
 * SettingsProviderRemoteEditConnection, provExtra "linear"), so the
 * other Providers stories keep their list.
 */
const LINEAR = {
    name: "Linear",
    service: "Linear",
    kind: "mcp",
    status: "Connected",
    fields: [],
    tools: ["list_issues", "get_issue", "create_issue", "update_issue"],
    allowed: null,
    isDefault: true,
    usedBy: [],
    edit: {
        transport: "Streamable HTTP",
        endpoint: "https://mcp.linear.app/mcp",
        auth: "oauth",
        scopes: "read write",
        clientId: "",
        clientSecret: "",
        headers: [],
    },
    connects: [
        ["Runs", "Remote hosted server"],
        ["Transport", "Streamable HTTP"],
        ["Endpoint", "https://mcp.linear.app/mcp"],
        ["Sign-in", "OAuth 2.0 (browser sign-in)"],
    ],
};

const CATALOG = [
    [
        "GitHub",
        "Repositories, issues and pull requests.",
        [["Personal Access Token", "secret"]],
    ],
    [
        "Slack",
        "Read, search and send messages in your workspace.",
        [
            ["Bot Token (xoxb-)", "secret"],
            ["User OAuth Token (xoxp-)", "secret"],
            ["Browser Session Token (xoxc-)", "secret"],
            ["Browser Session Cookie (xoxd-)", "secret"],
        ],
        "Fill in one: a bot token, a user token, or a browser token with its cookie.",
    ],
    [
        "Notion",
        "Pages, databases and comments.",
        [["API Key (as Authorization header JSON)", "secret"]],
    ],
    ["Brave Search", "Search the web.", [["API Key", "secret"]]],
    [
        "Filesystem",
        "Read and write files on this Mac.",
        [["Allowed Directories", "folder"]],
    ],
    [
        "PostgreSQL",
        "Query and manage PostgreSQL databases.",
        [["Connection String", "secret"]],
    ],
    ["Linear", "Issues, projects and teams.", [["API Key", "secret"]]],
    // As Dash's catalog (knownExternalMcpServers.json, id "atlassian").
    [
        "Atlassian (Jira + Confluence)",
        "Read Jira issues + Confluence pages.",
        [
            ["Site URL", null, "e.g. https://your-org.atlassian.net"],
            ["Email / Username", null, "Your Atlassian login email."],
            [
                "API Token",
                "secret",
                "Create at id.atlassian.com/manage-profile/security/api-tokens.",
            ],
        ],
        null,
        null,
        "Jira",
    ],
    ["Memory", "Memory bots keep, as a knowledge graph.", []],
    ["Google Drive", "Search, read and write Drive files.", [], null, "Google"],
    [
        "Gmail",
        "Messages, threads, labels and drafts.",
        [["OAuth Keys File", "file"]],
        null,
        "Google",
    ],
    [
        "Google Calendar",
        "Calendars and events.",
        [["OAuth Keys File", "file"]],
        null,
        "Google",
    ],
    [
        "Algolia",
        "Indices, through Algolia's hosted server.",
        [["MCP Server URL"], ["API Key", "secret"]],
    ],
    [
        "Salesforce",
        "Records, through Salesforce's hosted server.",
        [["MCP Server URL"], ["Consumer Key"], ["Callback port"]],
        null,
        "Salesforce",
    ],
    [
        "Gong",
        "Call recordings, transcripts and summaries.",
        [
            ["Access Key", "secret"],
            ["Access Key Secret", "secret"],
        ],
    ],
    ["Web Fetch", "Images and pages from HTTPS sites.", [["Allowed sites"]]],
].map(([name, about, fields, note = null, browser = null, service]) => ({
    name,
    about,
    fields,
    note,
    browser,
    service: service || name,
}));

/** The connectors in the main LLM's account (Claude's today). */
const LLM_ACCOUNT = [
    { name: "Gmail", status: "Connected", tools: GMAIL_CONNECTOR },
    {
        name: "Google Calendar",
        status: "Connected",
        tools: [
            ...group("Read-only", [
                "list_calendars",
                "list_events",
                "get_event",
            ]),
            ...group("Changes things", ["create_event", "update_event"]),
            ...group("Deletes", ["delete_event"]),
        ],
    },
    {
        name: "Google Drive",
        status: "Connected",
        tools: [
            ...group("Read-only", ["search_files", "read_file", "list_folder"]),
            ...group("Changes things", ["create_file", "update_file"]),
        ],
    },
    { name: "Slack", status: "Sign in on claude.ai", tools: [] },
    { name: "Atlassian", status: "Connected", tools: ATLASSIAN_CONNECTOR },
];

// What a catalog server runs, as Configure's MCP SERVER CONNECTION box
// shows it (Dash's catalog).
const CONNECTION = {
    "Atlassian (Jira + Confluence)": {
        transport: "stdio",
        command: "uvx mcp-atlassian",
        env: ["JIRA_URL", "JIRA_USERNAME", "JIRA_API_TOKEN"],
    },
    GitHub: {
        transport: "stdio",
        command: "npx -y @modelcontextprotocol/server-github",
        env: ["GITHUB_PERSONAL_ACCESS_TOKEN"],
    },
};

const RUNS = {
    GitHub: GITHUB_RUNS,
    Slack: [
        ["Runs", "npx -y slack-mcp-server"],
        ["Transport", "stdio"],
    ],
    Gmail: [
        ["Runs", "npx -y @gongrzhe/server-gmail-autoauth-mcp"],
        ["Transport", "stdio"],
    ],
};

const an = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");
const plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const needsSetup = (p) => !!(p.missing && p.missing.length);
const toolNames = (p) => p.tools.map((x) => x.name || x);
const toolsText = (p, allowed) =>
    !Array.isArray(allowed)
        ? `All ${plural(p.tools.length, "tool")} allowed.`
        : `${allowed.length} of ${plural(p.tools.length, "tool")} allowed.`;
const clone = (p) => JSON.parse(JSON.stringify(p));
const comparable = (p) =>
    p
        ? JSON.stringify([
              p.name,
              p.fields,
              p.allowed,
              !!p.isDefault,
              p.connects,
              p.edit,
          ])
        : "";
const initials = (name) =>
    name
        .replace(/\(.*\)/, "")
        .trim()
        .split(/[\s-]+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
const usedByText = (p) => {
    const names = p.usedBy.map((u) => u[1]);
    return names.length > 2
        ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`
        : names.join(" and ");
};
const uniqueName = (list, name) => {
    let n = name;
    for (let i = 2; list.some((p) => p.name === n); i++) n = `${name} ${i}`;
    return n;
};

/** One flat section of the detail: a thin line above, its title, its body. */
function Section({ title, action = null, children }) {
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
            {children}
        </section>
    );
}

/** A credential, saved secrets masked with Show / Hide (as today). */
function CredentialField({ f, value, onChange, shown, onReveal }) {
    const t = useDashTokens();
    const masked = f.secret && !shown && !!f.saved && value === f.saved;
    return (
        <div style={col({ gap: 4 })}>
            <span className={`text-xs font-medium ${t.text}`}>{f.label}</span>
            <div style={row({ gap: 8 })}>
                <InputText
                    className="flex-1"
                    ariaLabel={f.label}
                    type={f.secret && !shown ? "password" : "text"}
                    placeholder={masked ? "Saved · type to replace" : ""}
                    value={masked ? "" : value || ""}
                    onChange={onChange}
                />
                {f.secret ? (
                    <Button3
                        size="sm"
                        title={shown ? "Hide" : "Show"}
                        ariaLabel={`${shown ? "Hide" : "Show"} ${f.label}`}
                        onClick={onReveal}
                    />
                ) : null}
                {f.file ? (
                    <Button2
                        size="sm"
                        title="Choose…"
                        onClick={() =>
                            onChange("~/Downloads/gcp-oauth.keys.json")
                        }
                    />
                ) : null}
            </div>
        </div>
    );
}

/** A new provider's setup form (a catalog server, your own, a key, a socket). */
function NewForm({
    kind,
    title,
    fields,
    note,
    browser,
    nameHint,
    onAdd,
    onBack,
    extra,
}) {
    const [name, setName] = useState("");
    const [vals, setVals] = useState({});
    return (
        <div style={col({ gap: 16 })}>
            <div style={col({ gap: 4 })}>
                <SectionLabel text={`New · ${kind}`} />
                <SubHeading as="h2" title={title} padding={false} />
            </div>
            <Field label="Name">
                <InputText
                    ariaLabel="Name"
                    placeholder={nameHint}
                    value={name}
                    onChange={setName}
                />
            </Field>
            {fields.map(([label, type]) => (
                <Field key={label} label={label}>
                    <div style={row({ gap: 8 })}>
                        <InputText
                            className="flex-1"
                            ariaLabel={label}
                            type={type === "secret" ? "password" : "text"}
                            value={vals[label] || ""}
                            onChange={(v) => setVals({ ...vals, [label]: v })}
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
            {browser ? (
                <AlertBanner
                    quiet
                    showIcon={false}
                    animate={false}
                    variant="info"
                    title={`Sign in to ${browser}`}
                >
                    Dash opens {browser}&apos;s own sign-in page in your
                    browser. Sign in there, then come back.
                </AlertBanner>
            ) : null}
            <div style={row({ gap: 8 })}>
                <Button
                    size="sm"
                    title={browser ? "Sign in" : "Add provider"}
                    onClick={() => onAdd(name.trim() || nameHint, vals)}
                />
                <Button3 size="sm" title="Cancel" onClick={onBack} />
            </div>
        </div>
    );
}

/** Rows the user adds to a form ("Add field", "Add header"). */
function PairRows({ label, addLabel, keyHint, valueHint, secret }) {
    const [rows, setRows] = useState([["", ""]]);
    const set = (i, j) => (v) =>
        setRows(
            rows.map((r, k) =>
                k === i ? r.map((x, m) => (m === j ? v : x)) : r
            )
        );
    return (
        <Field label={label}>
            <div style={col({ gap: 8 })}>
                {rows.map((r, i) => (
                    <div key={i} style={row({ gap: 8 })}>
                        <InputText
                            className="flex-1"
                            ariaLabel={`${label} ${i + 1} name`}
                            placeholder={keyHint}
                            value={r[0]}
                            onChange={set(i, 0)}
                        />
                        <InputText
                            className="flex-1"
                            ariaLabel={`${label} ${i + 1} value`}
                            type={secret ? "password" : "text"}
                            placeholder={valueHint}
                            value={r[1]}
                            onChange={set(i, 1)}
                        />
                    </div>
                ))}
                <div>
                    <Button2
                        size="sm"
                        title={addLabel}
                        onClick={() => setRows([...rows, ["", ""]])}
                    />
                </div>
            </div>
        </Field>
    );
}

const AUTH = [
    { value: "none", label: "None" },
    { value: "apiKey", label: "API key (headers)" },
    { value: "oauth", label: "OAuth 2.0 (browser sign-in)" },
];

/**
 * How it connects at Edit… (41, the fields the plug's form had:
 * CustomMcpServerForm / WebSocketProviderForm). A stdio server: Transport,
 * Runs and its env vars, each taking one of its saved sign-in fields. A
 * remote server or a socket: Transport, Endpoint, its sign-in (None, API
 * key headers, OAuth 2.0 with scopes, client ID and secret) and its
 * headers, each a name and a value template ("Bearer {{apiKey}}").
 */
function ConnectionEditor({ edit, onChange }) {
    const t = useDashTokens();
    const set = (k) => (v) => onChange({ ...edit, [k]: v });
    const remote = edit.transport !== "stdio";
    const setRow = (k, i, j) => (v) =>
        onChange({
            ...edit,
            [k]: edit[k].map((r, n) =>
                n === i ? r.map((x, m) => (m === j ? v : x)) : r
            ),
        });
    const drop = (k, i) =>
        onChange({ ...edit, [k]: edit[k].filter((_, n) => n !== i) });
    const add = (k) =>
        onChange({ ...edit, [k]: [...(edit[k] || []), ["", ""]] });
    const label = (text) => <span className={t.muted}>{text}</span>;
    const grid = {
        display: "grid",
        gridTemplateColumns: "96px minmax(0,1fr)",
        gap: 8,
        alignItems: "center",
    };
    const pairRows = (k, nameHint, valueOf, addLabel) => (
        <div style={col({ gap: 8 })}>
            {(edit[k] || []).map((r, i) => (
                <div key={i} style={row({ gap: 8 })}>
                    <InputText
                        className="flex-1"
                        ariaLabel={`${nameHint} ${i + 1}`}
                        placeholder={nameHint}
                        value={r[0]}
                        onChange={setRow(k, i, 0)}
                    />
                    <span className={t.muted}>→</span>
                    {valueOf(r, i)}
                    <ButtonIcon3
                        icon="trash"
                        variant="outline"
                        ariaLabel={`Remove ${r[0] || nameHint}`}
                        tooltip="Remove"
                        onClick={() => drop(k, i)}
                    />
                </div>
            ))}
            <div>
                <Button3 size="sm" title={addLabel} onClick={() => add(k)} />
            </div>
        </div>
    );
    return (
        <div className="text-sm" style={grid}>
            {label("Transport")}
            <SelectInput
                size="sm"
                ariaLabel="Transport"
                value={edit.transport}
                options={[
                    { value: "stdio", label: "stdio" },
                    { value: "Streamable HTTP", label: "Streamable HTTP" },
                ]}
                onChange={set("transport")}
            />
            {remote ? (
                <>
                    {label("Endpoint")}
                    <InputText
                        ariaLabel="Endpoint"
                        value={edit.endpoint || ""}
                        onChange={set("endpoint")}
                    />
                    {label("Sign-in")}
                    <SelectInput
                        size="sm"
                        ariaLabel="Sign-in"
                        value={edit.auth || "none"}
                        options={AUTH}
                        onChange={set("auth")}
                    />
                    {edit.auth === "oauth" ? (
                        <>
                            {label("Scopes")}
                            <InputText
                                ariaLabel="Scopes"
                                placeholder="e.g. read write offline_access"
                                value={edit.scopes || ""}
                                onChange={set("scopes")}
                            />
                            {label("Client ID")}
                            <InputText
                                ariaLabel="Client ID"
                                placeholder="If the server needs one"
                                value={edit.clientId || ""}
                                onChange={set("clientId")}
                            />
                            {label("Client secret")}
                            <InputText
                                ariaLabel="Client secret"
                                type="password"
                                placeholder="If the server needs one"
                                value={edit.clientSecret || ""}
                                onChange={set("clientSecret")}
                            />
                        </>
                    ) : null}
                    {edit.auth === "apiKey" ? (
                        <>
                            {label("Headers")}
                            {pairRows(
                                "headers",
                                "Header",
                                (r, i) => (
                                    <InputText
                                        className="flex-1"
                                        ariaLabel={`Header ${i + 1} value`}
                                        placeholder="Bearer {{apiKey}}"
                                        value={r[1]}
                                        onChange={setRow("headers", i, 1)}
                                    />
                                ),
                                "+ Add header"
                            )}
                        </>
                    ) : null}
                </>
            ) : (
                <>
                    {label("Runs")}
                    <InputText
                        ariaLabel="Runs"
                        value={edit.runs || ""}
                        onChange={set("runs")}
                    />
                    {label("Env vars")}
                    {pairRows(
                        "env",
                        "ENV_VAR_NAME",
                        (r, i) => (
                            <SelectInput
                                size="sm"
                                className="flex-1"
                                ariaLabel={`${r[0] || `Env var ${i + 1}`} takes`}
                                placeholder="Which sign-in field"
                                value={r[1]}
                                options={(edit.creds || []).map(([k, l]) => ({
                                    value: k,
                                    label: `${k} (${l})`,
                                }))}
                                onChange={setRow("env", i, 1)}
                            />
                        ),
                        "+ Add env var"
                    )}
                </>
            )}
        </div>
    );
}

/** A connector's tools, by what they do (Read-only / Changes things / Deletes). */
function ConnectorTools({ tools, picked, onChange }) {
    const groups = ["Read-only", "Changes things", "Deletes"].filter((g) =>
        tools.some((x) => x.group === g)
    );
    return (
        <div style={col({ gap: 12 })}>
            <div style={row({ gap: 8 })}>
                <Button3
                    size="sm"
                    title="Read-only only"
                    onClick={() => onChange(readOnly(tools))}
                />
                <Button3
                    size="sm"
                    title="Select all"
                    onClick={() => onChange(tools.map((x) => x.name))}
                />
            </div>
            {groups.map((g) => (
                <div key={g} style={col({ gap: 4 })}>
                    <SectionLabel text={g} />
                    {tools
                        .filter((x) => x.group === g)
                        .map((x) => (
                            <Checkbox
                                key={x.name}
                                label={x.name}
                                checked={picked.includes(x.name)}
                                onChange={(on) =>
                                    onChange(
                                        on
                                            ? [...picked, x.name]
                                            : picked.filter((n) => n !== x.name)
                                    )
                                }
                            />
                        ))}
                </div>
            ))}
        </div>
    );
}

/**
 * The Providers & tools page as a hook: its body, its footer (the window's
 * Save / Discard, shown while a provider is open), its confirms, how many
 * need setup (the menu's count) and a guard that asks before unsaved
 * changes are left.
 */
export function useProvidersPage({ s, go }) {
    const t = useDashTokens();
    const start = s.provExtra === "linear" ? [...PROVIDERS, LINEAR] : PROVIDERS;
    const [list, setList] = useState(start);
    const first =
        (s.provSel && start.find((p) => p.name === s.provSel)) || null;
    const [view, setView] = useState(
        s.provFlow
            ? { mode: s.provFlow, entry: s.provEntry || undefined }
            : first
              ? { mode: "detail", name: first.name }
              : { mode: "list" }
    );
    const [draft, setDraft] = useState(() => (first ? clone(first) : null));
    // The story opens with How it connects in view.
    const connRef = React.useRef(null);
    React.useEffect(() => {
        if (s.provConnEdit && connRef.current)
            connRef.current.scrollIntoView({ block: "center" });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // provConnEdit: the story opens How it connects at Edit… (41).
    const [ui, setUi] = useState({
        shown: [],
        editingConn: !!s.provConnEdit,
    });
    const [ask, setAsk] = useState(null);
    const [query, setQuery] = useState("");

    const saved =
        view.mode === "detail"
            ? list.find((p) => p.name === view.name) || null
            : null;
    const dirty = !!(saved && draft && comparable(saved) !== comparable(draft));
    const needs = list.filter(needsSetup).length;

    const guard = (fn) => {
        if (!dirty) return fn();
        setAsk({
            title: "Discard unsaved changes?",
            message: "Your changes to this provider haven't been saved.",
            confirmLabel: "Discard",
            onConfirm: () => {
                setAsk(null);
                setDraft(saved ? clone(saved) : null);
                fn();
            },
        });
    };
    const open = (name, from = list) => {
        const p = from.find((x) => x.name === name);
        setView({ mode: "detail", name });
        setDraft(clone(p));
        setUi({ shown: [] });
    };
    const toList = () => {
        setView({ mode: "list" });
        setDraft(null);
        setUi({ shown: [] });
    };
    const flow = (mode, extra = {}) => setView({ mode, ...extra });
    const add = (p) => {
        const next = [...list, { ...p, name: uniqueName(list, p.name) }];
        setList(next);
        open(next[next.length - 1].name, next);
    };

    const commit = (d) => {
        const next = list.map((p) =>
            p.name === saved.name
                ? clone(d)
                : d.isDefault &&
                    !saved.isDefault &&
                    p.service === d.service &&
                    p.kind !== "connector"
                  ? { ...p, isDefault: false }
                  : p
        );
        setList(next);
        setView({ mode: "detail", name: d.name });
        setUi({ ...ui, renaming: false, editingConn: false, choosing: false });
    };
    const save = () => {
        if (draft.name !== saved.name && saved.usedBy.length) {
            setAsk({
                title: `Rename ${saved.name}?`,
                message: `${saved.name} is used by ${usedByText(saved)}. They find providers by name, so after the rename to ${draft.name} they won't work until you pick ${draft.name} for them.`,
                confirmLabel: "Rename",
                onConfirm: () => {
                    setAsk(null);
                    commit(draft);
                },
            });
            return;
        }
        commit(draft);
    };
    const discard = () => {
        setDraft(clone(saved));
        setUi({ shown: [] });
    };
    const remove = (p) => {
        const connector = p.kind === "connector";
        setAsk({
            title: connector
                ? `Remove ${p.name} from Dash?`
                : `Delete ${p.name}?`,
            message: p.usedBy.length
                ? `${p.name} is used by ${usedByText(p)}. Once it's ${connector ? "removed" : "deleted"}, they need another provider picked before they work again.${connector ? " It stays in your Claude account." : " This can't be undone."}`
                : `Nothing uses ${p.name}.${connector ? " It stays in your Claude account." : " This can't be undone."}`,
            confirmLabel: connector ? "Remove" : "Delete",
            danger: true,
            onConfirm: () => {
                setAsk(null);
                setList(list.filter((x) => x.name !== p.name));
                toList();
            },
        });
    };
    const result = (variant, message) =>
        setUi({ ...ui, result: { variant, message } });

    /* ---- the list ---- */
    // Its kind's order, then A to Z, as the app lists them (DASH-342).
    const sorted = [...list].sort(
        (a, b) =>
            ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) ||
            a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );
    const listBody = (
        <div style={col({ gap: 16 })}>
            <div style={row({ justifyContent: "space-between" })}>
                <SubHeading as="h1" title="Providers & tools" padding={false} />
                <Button2 onClick={() => flow("new")}>
                    <Icon icon="plus" />
                    New provider
                </Button2>
            </div>
            <div role="list" aria-label="Providers">
                {sorted.map((p, i) => (
                    <ListRow
                        key={p.name}
                        className={`rounded-none ${i ? `border-t ${t.hairline}` : ""}`}
                        title={p.name}
                        onClick={() => open(p.name)}
                        control={
                            <span style={row({ gap: 12 })}>
                                <Caption>
                                    {p.kind === "connector"
                                        ? KIND.connector
                                        : p.service}
                                </Caption>
                                <StatusBadge
                                    dot={false}
                                    size="xs"
                                    state={
                                        needsSetup(p) ? "warning" : "success"
                                    }
                                >
                                    {needsSetup(p) ? "Needs key" : p.status}
                                </StatusBadge>
                                {needsSetup(p) ? (
                                    <Button2
                                        size="sm"
                                        title="Finish setup"
                                        ariaLabel={`Finish setting up ${p.name}`}
                                        onClick={() => open(p.name)}
                                    />
                                ) : null}
                            </span>
                        }
                    />
                ))}
            </div>
        </div>
    );

    /* ---- one provider ---- */
    let detailBody = null;
    if (saved && draft) {
        const p = draft;
        const isConnector = p.kind === "connector";
        const canTest = p.kind === "mcp" || p.kind === "websocket";
        const picked = Array.isArray(p.allowed) ? p.allowed : toolNames(p);
        const setField = (i) => (v) =>
            setDraft({
                ...p,
                fields: p.fields.map((f, k) =>
                    k === i ? { ...f, value: v } : f
                ),
            });
        const reveal = (label) =>
            setUi({
                ...ui,
                shown: ui.shown.includes(label)
                    ? ui.shown.filter((x) => x !== label)
                    : [...ui.shown, label],
            });
        const connect = () => {
            const d = {
                ...p,
                status: "Connected",
                missing: [],
                fields: [
                    ...p.fields,
                    {
                        label: "API Key",
                        secret: true,
                        value: ui.key,
                        saved: ui.key,
                    },
                ],
            };
            setDraft(d);
            const next = list.map((x) =>
                x.name === saved.name ? clone(d) : x
            );
            setList(next);
            setUi({
                shown: [],
                result: {
                    variant: "success",
                    message: `Connected. ${plural(p.tools.length, "tool")}.`,
                },
            });
        };
        const icons = [
            isConnector
                ? {
                      label: "Reconnect on claude.ai",
                      icon: "arrow-up-right-from-square",
                      onClick: () =>
                          result(
                              "info",
                              "Dash opens claude.ai › Settings › Connectors in your browser."
                          ),
                  }
                : null,
            {
                label: isConnector ? "Remove from Dash" : "Delete provider",
                icon: "trash",
                onClick: () => remove(saved),
            },
        ].filter(Boolean);
        const kindLabel = <SectionLabel text={KIND[p.kind]} />;
        detailBody = (
            <div style={col({ gap: 16 })}>
                <div>
                    <Button3
                        size="sm"
                        title="← Providers & tools"
                        onClick={() => guard(toList)}
                    />
                </div>
                <div style={row({ gap: 12 })}>
                    <ChatAvatar size="lg">{initials(p.name)}</ChatAvatar>
                    <div style={col({ gap: 4, flex: 1, minWidth: 0 })}>
                        {isConnector ? (
                            <Changed n="38">{kindLabel}</Changed>
                        ) : (
                            kindLabel
                        )}
                        {ui.renaming && !isConnector ? (
                            <InputText
                                ariaLabel="Provider name"
                                value={p.name}
                                onChange={(v) => setDraft({ ...p, name: v })}
                            />
                        ) : (
                            <button
                                type="button"
                                title={
                                    isConnector ? undefined : "Click to rename"
                                }
                                aria-label={
                                    isConnector ? p.name : `Rename ${p.name}`
                                }
                                disabled={isConnector}
                                onClick={() => setUi({ ...ui, renaming: true })}
                                className="text-left min-w-0"
                            >
                                <SubHeading
                                    as="span"
                                    title={p.name}
                                    padding={false}
                                />
                            </button>
                        )}
                    </div>
                    <StatusBadge
                        state={needsSetup(saved) ? "warning" : "success"}
                        label={saved.status}
                    />
                    {canTest ? (
                        <Button2
                            title="Test connection"
                            onClick={() =>
                                needsSetup(saved)
                                    ? result(
                                          "error",
                                          "Couldn't connect: it needs its API Key."
                                      )
                                    : result(
                                          "success",
                                          `Connected. ${plural(p.tools.length, "tool")}.`
                                      )
                            }
                        />
                    ) : null}
                    {icons.map((b) => (
                        <ButtonIcon3
                            key={b.label}
                            icon={b.icon}
                            variant="outline"
                            ariaLabel={b.label}
                            tooltip={b.label}
                            onClick={b.onClick}
                        />
                    ))}
                </div>
                {ui.result ? (
                    <AlertBanner
                        variant={ui.result.variant}
                        size="compact"
                        animate={false}
                        message={ui.result.message}
                    />
                ) : null}

                {needsSetup(saved) ? (
                    <Section title="Finish setting it up">
                        <span className="text-sm">{saved.waiting}</span>
                        <CredentialField
                            f={{ label: "API Key", secret: true }}
                            value={ui.key || ""}
                            onChange={(v) => setUi({ ...ui, key: v })}
                            shown={ui.shown.includes("API Key")}
                            onReveal={() => reveal("API Key")}
                        />
                        <div>
                            <Button
                                size="sm"
                                title="Connect"
                                disabled={!String(ui.key || "").trim()}
                                onClick={connect}
                            />
                        </div>
                    </Section>
                ) : null}

                <Section
                    title="Sign-in"
                    action={
                        p.authorize ? (
                            <Button2
                                size="sm"
                                title="Authorize"
                                onClick={() =>
                                    result(
                                        "success",
                                        `Signed in with ${p.authorize}. Dash opened ${p.authorize}'s sign-in page in your browser.`
                                    )
                                }
                            />
                        ) : null
                    }
                >
                    {p.fields.length ? (
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "minmax(0,1fr) minmax(0,1fr)",
                                gap: 16,
                            }}
                        >
                            {p.fields.map((f, i) => (
                                <CredentialField
                                    key={f.label}
                                    f={{
                                        ...f,
                                        saved:
                                            saved.fields[i] &&
                                            saved.fields[i].value,
                                    }}
                                    value={f.value}
                                    onChange={setField(i)}
                                    shown={ui.shown.includes(f.label)}
                                    onReveal={() => reveal(f.label)}
                                />
                            ))}
                        </div>
                    ) : (
                        <Caption>
                            {isConnector
                                ? "Signs in with the main LLM's account (Claude). Bots can use it when they run on that subscription; widgets and bots on an API key can't."
                                : "Nothing to sign in to."}
                        </Caption>
                    )}
                    {p.fields.some((f) => f.secret) ? (
                        <Caption>
                            Secrets stay on this Mac, in the keychain.
                        </Caption>
                    ) : null}
                </Section>

                {p.kind === "mcp" || isConnector ? (
                    <Section
                        title="Tools it may use"
                        action={
                            needsSetup(saved) ? null : (
                                <Button2
                                    size="sm"
                                    title={ui.choosing ? "Done" : "Change…"}
                                    ariaLabel={
                                        ui.choosing
                                            ? "Done choosing tools"
                                            : "Change allowed tools"
                                    }
                                    onClick={() =>
                                        setUi({ ...ui, choosing: !ui.choosing })
                                    }
                                />
                            )
                        }
                    >
                        <span className="text-sm">
                            {needsSetup(saved)
                                ? "Its tools show here once it's connected."
                                : toolsText(p, p.allowed)}
                        </span>
                        {ui.choosing ? (
                            isConnector ? (
                                <ConnectorTools
                                    tools={p.tools}
                                    picked={picked}
                                    onChange={(names) =>
                                        setDraft({ ...p, allowed: names })
                                    }
                                />
                            ) : (
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "minmax(0,1fr) minmax(0,1fr)",
                                        gap: 4,
                                    }}
                                >
                                    {toolNames(p).map((n) => (
                                        <Checkbox
                                            key={n}
                                            label={n}
                                            checked={picked.includes(n)}
                                            onChange={(on) => {
                                                const next = on
                                                    ? [...picked, n]
                                                    : picked.filter(
                                                          (x) => x !== n
                                                      );
                                                setDraft({
                                                    ...p,
                                                    allowed:
                                                        next.length ===
                                                        p.tools.length
                                                            ? null
                                                            : toolNames(
                                                                  p
                                                              ).filter((x) =>
                                                                  next.includes(
                                                                      x
                                                                  )
                                                              ),
                                                });
                                            }}
                                        />
                                    ))}
                                </div>
                            )
                        ) : null}
                    </Section>
                ) : null}

                <Changed n="39" block>
                    <Section title="Used by">
                        {saved.usedBy.length ? (
                            <div>
                                {saved.usedBy.map(([kind, name, meta]) => {
                                    const isDash = kind === "Dashboard";
                                    const blocked = isDash
                                        ? openBlocked(name)
                                        : ALL_BOTS.some((b) => b.name === name)
                                          ? null
                                          : "Not drawn in this mockup";
                                    return (
                                        <div
                                            key={`${kind}-${name}`}
                                            className={`border-b ${t.hairline}`}
                                            style={{
                                                ...row({ gap: 12 }),
                                                paddingTop: 8,
                                                paddingBottom: 8,
                                            }}
                                        >
                                            <span
                                                className={`text-xs ${t.muted}`}
                                                style={{
                                                    width: 80,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {kind}
                                            </span>
                                            <span
                                                className="text-sm"
                                                style={{
                                                    ...row({ gap: 8 }),
                                                    flex: 1,
                                                    minWidth: 0,
                                                }}
                                            >
                                                <span className="truncate">
                                                    {name}
                                                </span>
                                                <Caption>{meta}</Caption>
                                            </span>
                                            <Button3
                                                size="sm"
                                                title="Open"
                                                ariaLabel={`Open ${name}`}
                                                disabled={!!blocked}
                                                tooltip={
                                                    blocked ||
                                                    (isDash
                                                        ? `${name} settings › Connections`
                                                        : undefined)
                                                }
                                                onClick={() =>
                                                    guard(() =>
                                                        isDash
                                                            ? go({
                                                                  overlay:
                                                                      "dashSettings",
                                                                  settingsPage:
                                                                      "connections",
                                                                  dash: name,
                                                                  connSvc:
                                                                      saved.service,
                                                              })
                                                            : go({ bot: name })
                                                    )
                                                }
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <Caption>No dashboards or bots use it yet.</Caption>
                        )}
                        {isConnector ? null : (
                            <Changed n="40">
                                <Switch
                                    label={`Use for every dashboard that hasn't picked ${an(p.service)} ${p.service} account`}
                                    checked={!!p.isDefault}
                                    onChange={(on) =>
                                        setDraft({ ...p, isDefault: on })
                                    }
                                />
                            </Changed>
                        )}
                    </Section>
                </Changed>

                <Section
                    title="How it connects"
                    action={
                        canTest ? (
                            <Changed n="41">
                                <Button2
                                    size="sm"
                                    title={ui.editingConn ? "Done" : "Edit…"}
                                    ariaLabel={
                                        ui.editingConn
                                            ? "Done editing how it connects"
                                            : "Edit how it connects"
                                    }
                                    onClick={() =>
                                        setUi({
                                            ...ui,
                                            editingConn: !ui.editingConn,
                                        })
                                    }
                                />
                            </Changed>
                        ) : null
                    }
                >
                    {ui.editingConn && p.edit ? (
                        <Changed n="41" block>
                            <div ref={connRef}>
                                <ConnectionEditor
                                    edit={p.edit}
                                    onChange={(e) =>
                                        setDraft({ ...p, edit: e })
                                    }
                                />
                            </div>
                        </Changed>
                    ) : (
                        <div
                            className="text-sm"
                            style={{
                                display: "grid",
                                gridTemplateColumns: "96px minmax(0,1fr)",
                                gap: 8,
                                alignItems: "center",
                            }}
                        >
                            {p.connects.map(([k, v], i) => (
                                <React.Fragment key={k}>
                                    <span className={t.muted}>{k}</span>
                                    {ui.editingConn ? (
                                        <InputText
                                            ariaLabel={k}
                                            value={v}
                                            onChange={(nv) =>
                                                setDraft({
                                                    ...p,
                                                    connects: p.connects.map(
                                                        (c, j) =>
                                                            j === i
                                                                ? [c[0], nv]
                                                                : c
                                                    ),
                                                })
                                            }
                                        />
                                    ) : (
                                        <span
                                            className="font-mono text-xs"
                                            style={{ wordBreak: "break-all" }}
                                        >
                                            {v}
                                        </span>
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                    )}
                </Section>
            </div>
        );
    }

    /* ---- + New provider ---- */
    const back = (mode = "new", label = "‹ Back") => (
        <div>
            <Button3 size="sm" title={label} onClick={() => flow(mode)} />
        </div>
    );
    // Today's chooser (NewProviderPicker), in its order and words; only
    // its fourth kind is renamed (38).
    const KINDS = [
        [
            "credential",
            "key",
            "Credential",
            "API key or token credentials for services like Algolia, Anthropic, or any HTTP API",
            "newKey",
        ],
        [
            "mcp",
            "plug",
            "MCP",
            "Model Context Protocol server — pick from a curated catalog (Slack, Filesystem, Notion, etc.)",
            "newMcp",
        ],
        [
            "websocket",
            "diagram-project",
            "WebSocket",
            "Real-time WebSocket connection to a streaming endpoint",
            "newWs",
        ],
        [
            "connector",
            "link",
            "LLM connector",
            "Gmail, Calendar, Drive, Slack… from your main LLM's account (Claude today), through its subscription. No setup in Dash. Bots only.",
            "newConnector",
        ],
    ];
    let newBody = null;
    if (view.mode === "new") {
        newBody = (
            <div style={col({ gap: 16 })}>
                <div>
                    <Button3
                        size="sm"
                        title="← Providers & tools"
                        onClick={toList}
                    />
                </div>
                <SectionLabel text="Add a new provider" />
                <div style={col({ gap: 8 })}>
                    {KINDS.map(([k, icon, title, about, mode]) => {
                        const r = (
                            <ListRow
                                key={k}
                                size="lg"
                                icon={icon}
                                title={title}
                                meta={about}
                                onClick={() => flow(mode)}
                                control={<Icon icon="chevron-right" />}
                            />
                        );
                        return k === "connector" ? (
                            <Changed key={k} n="38" block>
                                {r}
                            </Changed>
                        ) : (
                            r
                        );
                    })}
                </div>
            </div>
        );
    } else if (view.mode === "newMcp") {
        const q = query.trim().toLowerCase();
        newBody = (
            <div style={col({ gap: 16 })}>
                {back()}
                <SubHeading as="h2" title="Add MCP server" padding={false} />
                <SearchInput
                    placeholder="Search servers"
                    ariaLabel="Search servers"
                    value={query}
                    onChange={setQuery}
                />
                <div>
                    {CATALOG.filter(
                        (c) => !q || c.name.toLowerCase().includes(q)
                    ).map((c) => (
                        <ListRow
                            key={c.name}
                            title={c.name}
                            meta={c.about}
                            onClick={() => flow("newEntry", { entry: c.name })}
                            control={<Icon icon="chevron-right" />}
                        />
                    ))}
                    <ListRow
                        title="Your own server"
                        meta="A command on this Mac, or a hosted server's address."
                        onClick={() => flow("newCustom")}
                        control={<Icon icon="chevron-right" />}
                    />
                </div>
            </div>
        );
    } else if (view.mode === "newEntry") {
        const c = CATALOG.find((x) => x.name === view.entry);
        newBody = (
            <div style={{ ...col({ gap: 16 }), height: "100%", minHeight: 0 }}>
                <div>
                    <Button3
                        size="sm"
                        title="← Providers & tools"
                        onClick={toList}
                    />
                </div>
                <ServerSetup
                    fill
                    key={c.name}
                    service={c.name}
                    description={c.about}
                    connection={CONNECTION[c.name] || null}
                    fields={c.fields}
                    note={c.note}
                    browser={c.browser}
                    nameHint={uniqueName(list, c.name)}
                    onCancel={() => flow("newMcp")}
                    onSave={(name, vals, allowed) =>
                        add({
                            name,
                            service: c.service,
                            kind: "mcp",
                            status: "Connected",
                            fields: c.fields.map(([label, type]) => ({
                                label,
                                secret: type === "secret",
                                file: type === "file",
                                value: vals[label] || "",
                                saved: vals[label] || "",
                            })),
                            tools: toolsFor(c.service),
                            allowed,
                            isDefault: !list.some(
                                (p) =>
                                    p.service === c.service &&
                                    p.kind !== "connector"
                            ),
                            usedBy: [],
                            connects: RUNS[c.service] || [
                                ["Transport", "stdio"],
                            ],
                        })
                    }
                />
            </div>
        );
    } else if (view.mode === "newCustom") {
        newBody = (
            <ServerSetup
                service="your own server"
                title="Your own server"
                configureNote="Server & credentials"
                fields={[
                    ["Command"],
                    ["Arguments"],
                    ["Or its address (https://…)"],
                ]}
                extra={
                    <PairRows
                        label="Env vars"
                        addLabel="Add env var"
                        keyHint="NAME"
                        valueHint="Value"
                        secret
                    />
                }
                nameHint={uniqueName(list, "my-server")}
                onCancel={() => flow("newMcp")}
                onSave={(name, vals, allowed) =>
                    add({
                        name,
                        service: name,
                        kind: "mcp",
                        status: "Connected",
                        fields: [],
                        tools: toolsFor("your own server"),
                        allowed,
                        isDefault: true,
                        usedBy: [],
                        connects: [
                            [
                                "Runs",
                                [vals.Command, vals.Arguments]
                                    .filter(Boolean)
                                    .join(" ") ||
                                    vals["Or its address (https://…)"] ||
                                    "—",
                            ],
                            [
                                "Transport",
                                vals.Command ? "stdio" : "Streamable HTTP",
                            ],
                        ],
                    })
                }
            />
        );
    } else if (view.mode === "newKey") {
        newBody = (
            <div style={col({ gap: 16 })}>
                {back()}
                <NewForm
                    kind={KIND.credential}
                    title="New API key"
                    fields={[["Type (e.g. algolia, openai)"]]}
                    nameHint="Name it (e.g. OpenAI)"
                    onBack={() => flow("new")}
                    extra={
                        <PairRows
                            label="Sign-in"
                            addLabel="Add field"
                            keyHint="Field name (e.g. apiKey)"
                            valueHint="Value"
                            secret
                        />
                    }
                    onAdd={(name, vals) =>
                        add({
                            name:
                                name === "Name it (e.g. OpenAI)"
                                    ? "New API key"
                                    : name,
                            service:
                                vals["Type (e.g. algolia, openai)"] ||
                                "API key",
                            kind: "credential",
                            status: "Saved",
                            fields: [
                                {
                                    label: "apiKey",
                                    secret: true,
                                    value: "saved",
                                    saved: "saved",
                                },
                            ],
                            tools: [],
                            allowed: null,
                            isDefault: true,
                            usedBy: [],
                            connects: [
                                [
                                    "Type",
                                    vals["Type (e.g. algolia, openai)"] || "—",
                                ],
                                ["Stored", "On this Mac, in the keychain"],
                            ],
                        })
                    }
                />
            </div>
        );
    } else if (view.mode === "newWs") {
        newBody = (
            <div style={col({ gap: 16 })}>
                {back()}
                <NewForm
                    kind={KIND.websocket}
                    title="New WebSocket"
                    fields={[
                        ["URL"],
                        [
                            "Subprotocols (comma-separated, e.g. graphql-ws, json)",
                        ],
                    ]}
                    nameHint="e.g. crypto-ws, stock-feed"
                    onBack={() => flow("new")}
                    extra={
                        <PairRows
                            label="Headers"
                            addLabel="Add header"
                            keyHint="Header name"
                            valueHint="Header value"
                        />
                    }
                    onAdd={(name, vals) =>
                        add({
                            name:
                                name === "e.g. crypto-ws, stock-feed"
                                    ? "stock-feed"
                                    : name,
                            service: "WebSocket",
                            kind: "websocket",
                            status: "Ready",
                            fields: [],
                            tools: [],
                            allowed: null,
                            isDefault: true,
                            usedBy: [],
                            connects: [
                                ["Transport", "WebSocket"],
                                [
                                    "Endpoint",
                                    vals.URL || "wss://api.example.com/ws",
                                ],
                            ],
                        })
                    }
                />
            </div>
        );
    } else if (view.mode === "newConnector") {
        newBody = (
            <div style={col({ gap: 16 })}>
                {back()}
                <Changed n="38">
                    <SubHeading
                        as="h2"
                        title="LLM connectors"
                        padding={false}
                    />
                </Changed>
                <Caption>
                    From Claude, your main LLM in Settings › AI models. Signed
                    in to Claude Code.
                </Caption>
                <div>
                    {LLM_ACCOUNT.map((c) => {
                        const added = list.find(
                            (p) => p.name === `${c.name} (Claude)`
                        );
                        return (
                            <ListRow
                                key={c.name}
                                title={c.name}
                                meta={
                                    c.tools.length
                                        ? `${c.status} · ${plural(c.tools.length, "tool")}`
                                        : c.status
                                }
                                control={
                                    added ? (
                                        <span style={row({ gap: 8 })}>
                                            <Caption>Added</Caption>
                                            <Button3
                                                size="sm"
                                                title="Open"
                                                ariaLabel={`Open ${added.name}`}
                                                onClick={() => open(added.name)}
                                            />
                                        </span>
                                    ) : c.tools.length ? (
                                        <Button2
                                            size="sm"
                                            title="Add"
                                            ariaLabel={`Add ${c.name}`}
                                            onClick={() =>
                                                setView({
                                                    mode: "newConnectorTools",
                                                    connector: c.name,
                                                    picked: readOnly(c.tools),
                                                })
                                            }
                                        />
                                    ) : (
                                        <Button3
                                            size="sm"
                                            title="Open claude.ai"
                                            onClick={() =>
                                                setView({
                                                    ...view,
                                                    note: "Dash opens claude.ai › Settings › Connectors in your browser. Sign in to Slack there, then come back.",
                                                })
                                            }
                                        />
                                    )
                                }
                            />
                        );
                    })}
                </div>
                {view.note ? (
                    <AlertBanner
                        variant="info"
                        size="compact"
                        animate={false}
                        message={view.note}
                    />
                ) : null}
            </div>
        );
    } else if (view.mode === "newConnectorTools") {
        const c = LLM_ACCOUNT.find((x) => x.name === view.connector);
        newBody = (
            <div style={col({ gap: 16 })}>
                {back("newConnector")}
                <div style={col({ gap: 4 })}>
                    <Changed n="38">
                        <SectionLabel text={`New · ${KIND.connector}`} />
                    </Changed>
                    <SubHeading
                        as="h2"
                        title={`${c.name} (Claude)`}
                        padding={false}
                    />
                </div>
                <Caption>
                    Which of its tools bots may use. Read-only ones start on.
                </Caption>
                <ConnectorTools
                    tools={c.tools}
                    picked={view.picked}
                    onChange={(names) => setView({ ...view, picked: names })}
                />
                <div style={row({ gap: 8 })}>
                    <Button
                        size="sm"
                        title="Add provider"
                        onClick={() =>
                            add({
                                name: `${c.name} (Claude)`,
                                service: c.name,
                                kind: "connector",
                                status: "Connected",
                                fields: [],
                                tools: c.tools,
                                allowed: view.picked,
                                usedBy: [],
                                connects: [
                                    [
                                        "Through",
                                        "Claude's connectors (the main LLM)",
                                    ],
                                    ["Server", `claude.ai ${c.name}`],
                                ],
                            })
                        }
                    />
                    <Button3
                        size="sm"
                        title="Cancel"
                        onClick={() => flow("newConnector")}
                    />
                </div>
            </div>
        );
    }

    const body =
        view.mode === "list"
            ? listBody
            : view.mode === "detail"
              ? detailBody
              : newBody;
    const footer =
        view.mode === "detail" && saved ? (
            <SettingsModal.Footer note={SAVE_NOTE}>
                <Caption>
                    {dirty ? "Unsaved changes" : "No unsaved changes"}
                </Caption>
                <Button2 title="Discard" disabled={!dirty} onClick={discard} />
                <Button
                    title="Save"
                    disabled={!dirty || !draft.name.trim()}
                    onClick={save}
                />
            </SettingsModal.Footer>
        ) : null;
    const modals = ask ? (
        <ConfirmationModal
            isOpen
            setIsOpen={() => setAsk(null)}
            title={ask.title}
            message={ask.message}
            confirmLabel={ask.confirmLabel}
            variant={
                ask.danger || ask.confirmLabel === "Discard"
                    ? "danger"
                    : "default"
            }
            onConfirm={ask.onConfirm}
            onCancel={() => setAsk(null)}
        />
    ) : null;
    return {
        body,
        footer,
        modals,
        needs,
        guard,
        reset: toList,
        // For other pages: open one provider, or a service's setup.
        open,
        setUp: (service) => flow("newEntry", { entry: service }),
    };
}
