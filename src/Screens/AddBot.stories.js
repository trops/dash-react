import { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import { mock, MockWrapper } from "../Mock";
import { SettingsModal } from "../Common/Composites/SettingsModal";
import { SelectableCard } from "../Common/Composites/SelectableCard";
import { Button, Button2 } from "../Common/Button";
import { SegmentedControl } from "../Common/SegmentedControl";
import { InputText } from "../Common/Input/InputText";
import { TextArea } from "../Common/Input/TextArea";
import {
    BotAvatar,
    BotWindow,
    CommandsSection,
    DEFAULT_TURNS,
    MaxTurns,
    SKILL_LIBRARY,
    SkillsSection,
    ToolsSection,
} from "./BotParts";
import { PageHead } from "../Common/Composites/PageHead";
import { Field } from "../Common/Composites/Field";
import "../tailwind.css";

library.add(faMagnifyingGlass, faXmark);

/**
 * The Add bot mockup (DASH-280), from the same parts as Bot settings: the
 * SettingsModal window and Sidebar menu, a Name InputText and a SOUL.md
 * TextArea, SelectableCards for the templates, and the Skills, Tools,
 * Commands and Model pages a new bot shares with an existing one.
 */
export default {
    title: "Screens/Add bot",
    // The mockups' indigo theme, so the stories compare with them fairly.
    globals: { theme: "indigo" },
    parameters: { layout: "fullscreen" },
};

const DOCS_SKILL = {
    key: "docs",
    name: "Write docs",
    long: "Updates README and docs/ so they match a change, in the existing tone.",
    when: "A change touches public behaviour",
    by: "1 bot",
    tok: 1200,
};
const ADD_LIBRARY = [
    DOCS_SKILL,
    ...["tests", "map", "sum", "review", "size", "sec"].map((k) =>
        SKILL_LIBRARY.find((s) => s.key === k)
    ),
];

// Each template fills in the name and SOUL.md (and, for Docs, the skills,
// tools and commands): [key, label, line, name, SOUL.md].
const TEMPLATES = [
    [
        "docs",
        "Writes docs",
        "After review, updates README",
        "Docs",
        `# Docs

You keep documentation in step with code changes.
- Read the change and the docs it affects.
- Update only what the change makes wrong or missing.
- Keep the existing tone and structure.`,
    ],
    [
        "review",
        "Reviews PRs",
        "Comments and approves",
        "Reviewer",
        `# Reviewer

You review a change like a senior developer.
- Read the diff and the ticket it answers.
- Comment on what is wrong or risky, most important first.
- Approve when nothing blocks it.`,
    ],
    [
        "ci",
        "Watches CI",
        "Opens fix jobs on red builds",
        "CI watcher",
        `# CI watcher

You watch the builds and act when one goes red.
- Read the failing step's log.
- Open a fix job with the error and the likely cause.
- Don't retry a build more than once.`,
    ],
];
const DOCS_SOUL = TEMPLATES[0][4];

// [key, label, what this is, when you'd change it]
const PAGES = [
    [
        "job",
        "Name and SOUL.md",
        "What the bot is called, who it is and how it works, in general terms. No repos or tickets: the dashboard brief and the task supply those.",
        "Always: this is the one thing a new bot needs.",
    ],
    [
        "skills",
        "Skills",
        "Packaged know-how it loads only when needed.",
        "You want it to follow a known recipe.",
    ],
    [
        "tools",
        "Tools and permissions",
        "Kinds of services it can use and what it may do without asking.",
        "It needs GitHub, Jira or another service.",
    ],
    [
        "cmds",
        "Commands",
        "Shell commands it may run without asking you.",
        "It needs to run tests or git without asking each time.",
    ],
    [
        "model",
        "Model",
        "Which AI model runs it and how hard it thinks.",
        "You want it cheaper, or better on hard work.",
    ],
];

function NameAndSoul({ name, setName, soul, setSoul, tpl, setTpl }) {
    return (
        <>
            <Field
                label="Name"
                hint="The cursor starts here. Everything else already has a sensible team default."
                hintBelow
            >
                <InputText
                    value={name}
                    onChange={setName}
                    placeholder="e.g. Docs"
                    ariaLabel="Name"
                    inputClassName="text-sm"
                />
            </Field>
            <Field label="SOUL.md">
                <TextArea
                    ariaLabel="SOUL.md"
                    value={soul}
                    onChange={setSoul}
                    rows={4}
                    autoGrow
                    inputClassName="text-sm"
                    placeholder="Who it is and how it works, in general terms. Leave out repos and tickets: each dashboard's brief and the task supply those."
                />
            </Field>
            <Field
                label="Or start from a template"
                hint="Fills in the SOUL.md, skills and tools. You can change any of it."
            >
                <div className="grid grid-cols-3 gap-2.5">
                    {TEMPLATES.map(([key, label, description]) => (
                        <SelectableCard
                            key={key}
                            label={label}
                            description={description}
                            align="start"
                            selected={tpl === key}
                            onSelect={() => setTpl(key)}
                        />
                    ))}
                </div>
            </Field>
        </>
    );
}

function ModelPage() {
    const [think, setThink] = useState("Standard");
    const [turns, setTurns] = useState(DEFAULT_TURNS);
    return (
        <>
            <Field label="How much it thinks">
                <div className="flex">
                    <SegmentedControl
                        size="compact"
                        ariaLabel="How much it thinks"
                        value={think}
                        onChange={setThink}
                        options={["Quick", "Standard", "Deep"]}
                    />
                </div>
            </Field>
            <MaxTurns value={turns} onChange={setTurns} />
        </>
    );
}

function AddBot({ initialPage = "job", template = false }) {
    const [page, setPage] = useState(initialPage);
    const [tpl, setTplKey] = useState(template ? "docs" : null);
    const [name, setName] = useState(template ? "Docs" : "");
    const [soul, setSoul] = useState(template ? DOCS_SOUL : "");
    const setTpl = (key) => {
        const [, , , tplName, tplSoul] = TEMPLATES.find(([k]) => k === key);
        setTplKey(key);
        setName(tplName);
        setSoul(tplSoul);
    };
    const docs = tpl === "docs";
    const [, label, what, when] = PAGES.find(([k]) => k === page);
    const ready = name.trim() !== "";

    return (
        <BotWindow
            titleBar={
                <SettingsModal.Title
                    padding="px-5 py-4"
                    closeIconSize="h-[13px] w-[13px]"
                    avatar={<BotAvatar />}
                    title={name || "New bot"}
                    status="New bot"
                    actions={
                        <Button2
                            title="Let Planner walk me through it"
                            onClick={() => {}}
                        />
                    }
                    onClose={() => {}}
                />
            }
            groups={[
                {
                    label: "The bot",
                    items: PAGES.map(([key, l]) => [key, l]),
                },
            ]}
            page={page}
            setPage={setPage}
            attention={{ job: !ready }}
            note={
                ready
                    ? "Ready to create. The rest uses team defaults; change any of it now or later."
                    : "Give it a name and a job to create it. Everything else can wait."
            }
            actions={<Button title="Create bot" onClick={() => {}} />}
        >
            <PageHead key={page} title={label} what={what} when={when} />
            {page === "job" ? (
                <NameAndSoul
                    name={name}
                    setName={setName}
                    soul={soul}
                    setSoul={setSoul}
                    tpl={tpl}
                    setTpl={setTpl}
                />
            ) : null}
            {page === "skills" ? (
                <SkillsSection
                    key={`skills-${docs}`}
                    bot="this bot"
                    library={ADD_LIBRARY}
                    initial={docs ? { docs: true } : {}}
                    showCost={false}
                    compactDetails
                />
            ) : null}
            {page === "tools" ? (
                <ToolsSection
                    key={`tools-${docs}`}
                    bot="this bot"
                    askLabel="When it wants to change something"
                    hints={false}
                    initialTools={
                        docs
                            ? {
                                  GitHub: [
                                      "read_file",
                                      "search_code",
                                      "list_branches",
                                      "list_prs",
                                      "get_pr",
                                      "get_diff",
                                      "push_branch",
                                  ],
                              }
                            : {}
                    }
                />
            ) : null}
            {page === "cmds" ? (
                <CommandsSection
                    key={`cmds-${docs}`}
                    hint="This bot may run these without asking you. Anything else asks first."
                    initial={docs ? ["npm test", "git diff"] : []}
                    common={[
                        "npm test",
                        "git status",
                        "git diff",
                        "npm run lint",
                    ]}
                />
            ) : null}
            {page === "model" ? <ModelPage /> : null}
        </BotWindow>
    );
}

const screen = (page, mode, template = false) => {
    const Story = () => (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <AddBot initialPage={page} template={template} />
        </MockWrapper>
    );
    Story.parameters = { portalMode: mode };
    return Story;
};

/** The first view: the cursor in Name, a dot on the page it needs. */
export const NewBot = screen("job", "dark");
/** "Writes docs" picked: name, SOUL.md, skills and tools filled in. */
export const FromTemplate = screen("job", "dark", true);
export const Skills = screen("skills", "dark", true);
export const Tools = screen("tools", "dark", true);
export const Commands = screen("cmds", "dark");
export const Model = screen("model", "dark");

export const NewBotLight = screen("job", "light");
export const FromTemplateLight = screen("job", "light", true);
export const SkillsLight = screen("skills", "light", true);
export const ToolsLight = screen("tools", "light", true);
export const CommandsLight = screen("cmds", "light");
export const ModelLight = screen("model", "light");
