import { useState } from "react";
import { library } from "@fortawesome/fontawesome-svg-core";
import {
    faCopy,
    faMagnifyingGlass,
    faPause,
    faPlay,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { mock, MockWrapper } from "../../Mock";
import { SettingsModal } from "./SettingsModal";
import { Sidebar } from "./Sidebar";
import { ListRow } from "./ListRow";
import { Card } from "../Card";
import { Button, Button2 } from "../Button";
import { ButtonIcon3 } from "../ButtonIcon";
import { SearchInput } from "../Input/SearchInput";
import { Checkbox } from "../Input/Checkbox";
import { Switch } from "../Input/Switch";
import { SectionLabel } from "../Text/SectionLabel";
import { SubHeading } from "../Text/Heading";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { useStatusTokens } from "../../Hooks/useStatusTokens";
import "../../tailwind.css";

// The package index registers every icon; a story importing files directly
// registers the ones it uses.
library.add(faCopy, faMagnifyingGlass, faPause, faPlay, faXmark);

export default {
    title: "Composites/SettingsModal",
    component: SettingsModal,
    // SkillsList is a part of the page, exported for its test.
    excludeStories: ["SkillsList"],
    // The mockups' indigo theme, so the stories compare with them fairly.
    globals: { theme: "indigo" },
};

// The Bot settings mockup (DASH-279), composed from existing components:
// SettingsModal for the window, Sidebar for the menu (a SearchInput in its
// Header, Groups of Items, "Delete bot…" in its Footer), and the Skills page
// as one outline Card holding one list: chosen skills first, then the rest.
const GROUPS = [
    { label: "Watch", items: ["Activity", "Spending", "Used in"] },
    {
        label: "The bot",
        items: [
            "SOUL.md",
            "Skills",
            "Tools and permissions",
            "Commands",
            "Model",
        ],
    },
];
const SKILLS = [
    "Ticket sizing",
    "Dash repo map",
    "Jira labels",
    "Spot duplicates",
    "Writing tests",
    "Code review checklist",
    "Summaries",
    "Release notes",
    "Changelog",
];

function Avatar() {
    const status = useStatusTokens();
    return (
        <span
            aria-hidden="true"
            className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-bold ${status.warning.solidBg} text-black`}
        >
            Tr
        </span>
    );
}

function SkillRow({ name, attached, alwaysLoad, first, onTick, onAlways }) {
    const [open, setOpen] = useState(false);
    const t = useDashTokens();
    return (
        <ListRow
            testId={`skill-${name}`}
            className={`py-1.5 rounded-none ${first ? "" : `border-t ${t.hairline}`}`}
            selected={attached}
            leading={
                <Checkbox
                    checked={attached}
                    onChange={onTick}
                    ariaLabel={`Attach ${name}`}
                />
            }
            title={<span className="font-semibold">{name}</span>}
            control={
                attached ? (
                    <span
                        className={`flex items-center gap-2 text-xs ${t.muted}`}
                    >
                        Always load
                        <Switch
                            checked={alwaysLoad}
                            onChange={onAlways}
                            ariaLabel={`Always load ${name}`}
                        />
                    </span>
                ) : null
            }
            expanded={open}
            onToggle={setOpen}
            expandLabel={`Show ${name}`}
            details={
                <span className={t.muted}>What {name} adds to a run.</span>
            }
        />
    );
}

/** One list, chosen on top (less-is-more rule 4). */
export function SkillsList({ initial = ["Ticket sizing"] }) {
    const [attached, setAttached] = useState(initial);
    const [always, setAlways] = useState([]);
    const t = useDashTokens();
    const chosen = SKILLS.filter((s) => attached.includes(s));
    const rest = SKILLS.filter((s) => !attached.includes(s));
    const tick = (name) => (on) =>
        setAttached((a) => (on ? [...a, name] : a.filter((x) => x !== name)));
    const flip = (name) => (on) =>
        setAlways((a) => (on ? [...a, name] : a.filter((x) => x !== name)));
    const rows = (names) =>
        names.map((name, i) => (
            <SkillRow
                key={name}
                name={name}
                first={i === 0}
                attached={attached.includes(name)}
                alwaysLoad={always.includes(name)}
                onTick={tick(name)}
                onAlways={flip(name)}
            />
        ));
    return (
        <Card variant="outline" padding="p-0" testId="skills-list">
            <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                <SectionLabel variant="sans" weight="semibold">
                    Attached to Triage
                </SectionLabel>
                {chosen.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setAttached([])}
                        className={`text-xs font-medium ${t.accent}`}
                    >
                        Clear all
                    </button>
                )}
            </div>
            <div data-testid="skills-chosen">{rows(chosen)}</div>
            <div className={`px-3 pt-2.5 pb-1 border-t ${t.hairline}`}>
                <SectionLabel variant="sans" weight="semibold">
                    Your library
                </SectionLabel>
            </div>
            <div data-testid="skills-rest">{rows(rest)}</div>
        </Card>
    );
}

function BotSettings({ inline = true, initialPage = "Skills" }) {
    const [page, setPage] = useState(initialPage);
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(true);
    const t = useDashTokens();
    const match = (s) => s.toLowerCase().includes(query.toLowerCase());

    return (
        <SettingsModal inline={inline} isOpen={isOpen} setIsOpen={setIsOpen}>
            <SettingsModal.Title
                avatar={<Avatar />}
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
                onClose={() => setIsOpen(false)}
            />
            <Sidebar width="w-64">
                <Sidebar.Header className="pb-0">
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Find a setting"
                        ariaLabel="Find a setting"
                    />
                </Sidebar.Header>
                <Sidebar.Content className="px-3">
                    {GROUPS.map((g) => {
                        const items = g.items.filter(match);
                        if (items.length === 0) return null;
                        return (
                            <Sidebar.Group key={g.label} label={g.label}>
                                {items.map((item) => (
                                    <Sidebar.Item
                                        key={item}
                                        active={item === page}
                                        attention={item === "Spending"}
                                        onClick={() => setPage(item)}
                                    >
                                        {item}
                                    </Sidebar.Item>
                                ))}
                            </Sidebar.Group>
                        );
                    })}
                </Sidebar.Content>
                <Sidebar.Footer border={false} className="px-3 pb-3">
                    <Sidebar.Item danger onClick={() => {}}>
                        Delete bot…
                    </Sidebar.Item>
                </Sidebar.Footer>
            </Sidebar>
            <SettingsModal.Body>
                <div className="flex flex-col gap-4">
                    <SubHeading as="h2" title={page} padding={false} />
                    {page === "Skills" ? (
                        <SkillsList />
                    ) : (
                        <Card variant="outline" title={page}>
                            <span className={`text-sm ${t.muted}`}>
                                Settings for {page}.
                            </span>
                        </Card>
                    )}
                </div>
            </SettingsModal.Body>
            <SettingsModal.Footer note="Changes apply from the next job.">
                <span className={`text-sm ${t.muted}`}>No unsaved changes</span>
                <Button2 title="Discard" size="sm" onClick={() => {}} />
                <Button title="Save" size="sm" onClick={() => {}} />
            </SettingsModal.Footer>
        </SettingsModal>
    );
}

/** In place, for docs and the gallery. */
export const BotSettingsInline = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <div style={{ height: 640, width: "100%" }}>
            <BotSettings inline />
        </div>
    </MockWrapper>
);

/**
 * The real dialog, opened once. `portalMode` tells the preview to draw one
 * frame and give the document its Aurora mode, since the dialog's portal
 * leaves the frame (the app sets them on <html>).
 */
export const BotSettingsDialog = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <BotSettings inline={false} />
    </MockWrapper>
);
BotSettingsDialog.parameters = { portalMode: "dark" };

export const BotSettingsDialogLight = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <BotSettings inline={false} />
    </MockWrapper>
);
BotSettingsDialogLight.parameters = { portalMode: "light" };
