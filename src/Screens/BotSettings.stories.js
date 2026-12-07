import { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faCopy,
    faMagnifyingGlass,
    faPause,
    faPlay,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { mock, MockWrapper } from "../Mock";
import { SettingsModal } from "../Common/Composites/SettingsModal";
import { Button, Button2 } from "../Common/Button";
import { ButtonIcon3 } from "../Common/ButtonIcon";
import { useDashTokens } from "../Hooks/useDashTokens";
import {
    ActivitySection,
    BotAvatar,
    BotWindow,
    CommandsSection,
    ModelSection,
    SkillsSection,
    SoulSection,
    SpendingSection,
    ToolsSection,
    UsedInSection,
} from "./BotParts";
import { PageHead } from "../Common/Composites/PageHead";
import "../tailwind.css";

// The package index registers every icon; a story importing files directly
// registers the ones it uses.
library.add(faCopy, faMagnifyingGlass, faPause, faPlay, faXmark);

/**
 * The Bot settings mockup (DASH-280), composed only from dash-react
 * components: SettingsModal for the window (its Title's avatar, status and
 * icon actions), Sidebar for the menu (a SearchInput, two Groups, "Delete
 * bot…"), outline Cards for the what/when boxes and the lists, ListRow rows
 * (a leading Checkbox, an "Always load" Switch with its label first, the
 * expand arrow), SegmentedControl for the ask level and the spending cap,
 * SelectInput, InputText, TextArea, StatusBadge, AlertBanner and DataList.
 */
export default {
    title: "Screens/Bot settings",
    // The mockups' indigo theme, so the stories compare with them fairly.
    globals: { theme: "indigo" },
    parameters: { layout: "fullscreen" },
};

const GROUPS = [
    {
        label: "Watch",
        items: [
            ["activity", "Activity"],
            ["spend", "Spending"],
            ["used", "Used in"],
        ],
    },
    {
        label: "The bot",
        items: [
            ["soul", "SOUL.md"],
            ["skills", "Skills"],
            ["tools", "Tools and permissions"],
            ["cmds", "Commands"],
            ["model", "Model"],
        ],
    },
];

// [title, what this is, when you'd change it]
const PAGES = {
    activity: [
        "Activity",
        "What Triage did recently, run by run.",
        "You want to know why a ticket was skipped or sized the way it was.",
    ],
    spend: [
        "Spending",
        "How much Triage costs, per run and per day, and an optional cap.",
        "It is costing more than you expect, or you want a monthly limit.",
    ],
    used: [
        "Used in",
        "The workflows this bot is a step in. Changes to the bot apply in all of them.",
        "Before a change, to see what it affects.",
    ],
    soul: [
        "SOUL.md",
        "Who Triage is and how it works, in general terms. No repos, tickets or project names: those come from the dashboard brief and the task.",
        "It keeps doing the wrong kind of thing, or works in a way you don't like.",
    ],
    skills: [
        "Skills",
        "Packaged know-how it loads only when a task needs it, shared with other bots.",
        "You keep repeating the same advice in its SOUL.md.",
    ],
    tools: [
        "Tools and permissions",
        "Which kinds of services it can use and what it may do with each without asking you.",
        "It says it can't reach something, asks too often, or should ask before something risky.",
    ],
    cmds: [
        "Commands",
        "Shell commands it may run without asking you, like npm test or git status.",
        "It keeps asking before a safe command, or should never run one.",
    ],
    model: [
        "Model",
        "Which AI model runs Triage and how hard it thinks.",
        "You want it cheaper and faster, or better on tricky work.",
    ],
};

function BotSettings({ initialPage = "skills", pageProps = {} }) {
    const [page, setPage] = useState(initialPage);
    const t = useDashTokens();
    const [title, what, when] = PAGES[page];
    const body = {
        activity: <ActivitySection {...pageProps} />,
        spend: <SpendingSection />,
        used: <UsedInSection />,
        soul: <SoulSection />,
        skills: <SkillsSection {...pageProps} />,
        tools: <ToolsSection {...pageProps} />,
        cmds: (
            <CommandsSection hint="Triage may run these without asking you. Anything else asks first, by the rule in Tools and permissions." />
        ),
        model: <ModelSection />,
    }[page];

    return (
        <BotWindow
            titleBar={
                <SettingsModal.Title
                    padding="px-5 py-4"
                    closeIconSize="h-[13px] w-[13px]"
                    avatar={<BotAvatar initials="Tr" />}
                    title="Triage"
                    status="Idle · on 2 dashboards · you talk to it through Planner"
                    actions={
                        <>
                            <ButtonIcon3
                                icon="play"
                                variant="primary"
                                ariaLabel="Run now"
                                onClick={() => {}}
                            />
                            <ButtonIcon3
                                icon="pause"
                                variant="outline"
                                ariaLabel="Pause"
                                onClick={() => {}}
                            />
                            <ButtonIcon3
                                icon="copy"
                                variant="outline"
                                ariaLabel="Duplicate"
                                onClick={() => {}}
                            />
                        </>
                    }
                    onClose={() => {}}
                />
            }
            groups={GROUPS}
            page={page}
            setPage={setPage}
            search
            deleteLabel="Delete bot…"
            note="Changes apply from the next job. Its jobs are the proof: see Activity."
            actions={
                <>
                    <span className={`text-sm ${t.muted}`}>
                        No unsaved changes
                    </span>
                    <Button2 title="Discard" onClick={() => {}} />
                    <Button title="Save" onClick={() => {}} />
                </>
            }
        >
            <PageHead key={page} title={title} what={what} when={when} />
            {body}
        </BotWindow>
    );
}

const screen = (page, mode, pageProps = {}) => {
    const Story = () => (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <BotSettings initialPage={page} pageProps={pageProps} />
        </MockWrapper>
    );
    Story.parameters = { portalMode: mode };
    return Story;
};

/** Skills: one list, Ticket sizing attached on top, "Show 3 more" below. */
export const Skills = screen("skills", "dark");
/** A skill opened: its details, the first lines of it, "Show the whole skill". */
export const SkillOpen = screen("skills", "dark", {
    initial: { size: true, map: true },
    initialAlways: { map: true },
    initialOpen: "map",
});
/** Tools and permissions: the ask level, then the services, used on top. */
export const Tools = screen("tools", "dark");
/** Jira opened: its tool groups, partly on, with the presets. */
export const ToolsJiraOpen = screen("tools", "dark", { initialOpen: "Jira" });
/** Commands it may run without asking. */
export const Commands = screen("cmds", "dark");
/** Model: max turns 15, so "Use default (40)" shows. */
export const Model = screen("model", "dark");
export const Soul = screen("soul", "dark");
export const Activity = screen("activity", "dark", { initialOpen: 0 });
export const Spending = screen("spend", "dark");
export const UsedIn = screen("used", "dark");

export const SkillsLight = screen("skills", "light");
export const SkillOpenLight = screen("skills", "light", {
    initial: { size: true, map: true },
    initialAlways: { map: true },
    initialOpen: "map",
});
export const ToolsLight = screen("tools", "light");
export const ToolsJiraOpenLight = screen("tools", "light", {
    initialOpen: "Jira",
});
export const CommandsLight = screen("cmds", "light");
export const ModelLight = screen("model", "light");
