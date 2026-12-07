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
import { Card } from "../Card";
import { Button, Button2, Button3 } from "../Button";
import { ButtonIcon3 } from "../ButtonIcon";
import { SearchInput } from "../Input/SearchInput";
import { useDashTokens } from "../../Hooks/useDashTokens";
import { useStatusTokens } from "../../Hooks/useStatusTokens";
import "../../tailwind.css";

// The package index registers every icon; a story importing files directly
// registers the ones it uses.
library.add(faCopy, faMagnifyingGlass, faPause, faPlay, faXmark);

export default {
    title: "Composites/SettingsModal",
    component: SettingsModal,
};

// The Bot settings mockup (DASH-279): the bot in the title bar, the menu in
// groups with a search on top and "Delete bot…" pinned at the bottom, the
// open page's name once (in the body), and Discard / Save in the footer.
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
const ATTACHED = ["Ticket sizing"];
const LIBRARY = [
    "Dash repo map",
    "Jira labels",
    "Spot duplicates",
    "Writing tests",
    "Code review checklist",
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

function Rows({ names }) {
    const t = useDashTokens();
    return (
        <div className="flex flex-col">
            {names.map((name, i) => (
                <div
                    key={name}
                    className={`flex items-center min-h-9 py-2 text-sm ${t.text} ${
                        i > 0 ? `border-t ${t.hairline}` : ""
                    }`}
                >
                    {name}
                </div>
            ))}
        </div>
    );
}

function BotSettingsContent({ page }) {
    const t = useDashTokens();
    return (
        <div className="flex flex-col gap-4">
            <h2 className={`dr-heading text-xl font-semibold ${t.text}`}>
                {page}
            </h2>
            {page === "Skills" ? (
                <>
                    <Card
                        variant="outline"
                        title="Attached to Triage"
                        actions={
                            <Button3 title="Clear all" onClick={() => {}} />
                        }
                    >
                        <Rows names={ATTACHED} />
                    </Card>
                    <Card variant="outline" title="Your library">
                        <Rows names={LIBRARY} />
                    </Card>
                </>
            ) : (
                <Card variant="outline" title={page}>
                    <Rows names={["A setting", "Another setting"]} />
                </Card>
            )}
        </div>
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
            <SettingsModal.Sidebar
                width="w-64"
                padding="p-3"
                ariaLabel="Bot sections"
                search={
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Find a setting"
                        ariaLabel="Find a setting"
                    />
                }
                footer={
                    <SettingsModal.Item danger onClick={() => {}}>
                        Delete bot…
                    </SettingsModal.Item>
                }
            >
                {GROUPS.map((g) => {
                    const items = g.items.filter(match);
                    if (items.length === 0) return null;
                    return (
                        <SettingsModal.Group key={g.label} label={g.label}>
                            {items.map((item) => (
                                <SettingsModal.Item
                                    key={item}
                                    active={item === page}
                                    attention={item === "Spending"}
                                    onClick={() => setPage(item)}
                                >
                                    {item}
                                </SettingsModal.Item>
                            ))}
                        </SettingsModal.Group>
                    );
                })}
            </SettingsModal.Sidebar>
            <SettingsModal.Body>
                <BotSettingsContent page={page} />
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

/** The real thing: a dialog over the page, ✕ closes it. */
export const BotSettingsDialog = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <BotSettings inline={false} />
    </MockWrapper>
);
