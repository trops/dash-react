import React, { useState } from "react";
import { mock, MockWrapper } from "../../Mock";
import { PageHead } from "./PageHead";
import { Field } from "./Field";
import { OneList } from "./OneList";
import { NumberStepper } from "./NumberStepper";
import { ListRow } from "./ListRow";
import { Checkbox } from "../Input/Checkbox";
import { InputText } from "../Input/InputText";
import { SelectInput } from "../Input/SelectInput";
import { SegmentedControl } from "../SegmentedControl";

/**
 * The parts of a settings page (DASH-293), from the Bot settings mockup:
 * PageHead (title + "What this is / When you'd change it"), Field (label,
 * hint, control), OneList (one bordered list in sections, "Show N more",
 * "Clear all") and NumberStepper (− value +, with a default).
 */
export default {
    title: "Composites/Settings parts",
    // The mockups' indigo theme, as the Bot settings screens use. (theme-1's
    // light accent text is 4.41:1 on an outline card's fill, under AA.)
    globals: { theme: "indigo" },
};

const Page = ({ children }) => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <div className="flex flex-col gap-3" style={{ maxWidth: 720 }}>
            {children}
        </div>
    </MockWrapper>
);

export const PageHeads = () => (
    <Page>
        <PageHead
            title="Skills"
            what="Know-how the bot loads when a task needs it."
            when="It keeps getting the same kind of work wrong."
        />
        <PageHead
            title="SOUL.md"
            what="Who the bot is and how it works, in general terms."
        />
    </Page>
);

export const Fields = () => {
    const [name, setName] = useState("Triage");
    const [ask, setAsk] = useState("writes");
    const [model, setModel] = useState("default");
    return (
        <Page>
            <Field
                label="Name"
                hint="Shown in the menu and on every run."
                hintBelow
            >
                <InputText
                    value={name}
                    onChange={setName}
                    ariaLabel="Name"
                    inputClassName="text-sm"
                />
            </Field>
            <Field
                label="When Triage wants to change something"
                hint="Writes: editing files, moving tickets, commenting, pushing."
            >
                <div className="flex">
                    <SegmentedControl
                        size="compact"
                        ariaLabel="When Triage wants to change something"
                        value={ask}
                        onChange={setAsk}
                        options={[
                            { value: "all", label: "Ask me every time" },
                            { value: "writes", label: "Ask before writes" },
                            { value: "none", label: "Don't ask" },
                        ]}
                    />
                </div>
            </Field>
            <Field label="Model">
                {/* singleLine: the chosen option's description stays in
                    the open list, not under the field. */}
                <SelectInput
                    singleLine
                    ariaLabel="Model"
                    value={model}
                    onChange={setModel}
                    options={[
                        {
                            value: "default",
                            label: "Default",
                            description: "now Opus 5.5, from Settings",
                        },
                        {
                            value: "fast",
                            label: "Fast",
                            description: "cheaper, for small tickets",
                        },
                    ]}
                />
            </Field>
        </Page>
    );
};

const SKILLS = [
    ["size", "Size a task"],
    ["triage", "Triage a bug report"],
    ["release", "Write release notes"],
    ["review", "Review a pull request"],
    ["tests", "Write tests"],
    ["deps", "Update dependencies"],
    ["docs", "Write docs"],
    ["changelog", "Keep a changelog"],
];

export const OneListSections = () => {
    const [on, setOn] = useState({ size: true, triage: true });
    const row = ({ key, name }) => (
        <ListRow
            size="lg"
            className="rounded-none"
            chosen={!!on[key]}
            leading={
                <Checkbox
                    checked={!!on[key]}
                    onChange={(v) => setOn({ ...on, [key]: v })}
                    ariaLabel={`Attach ${name}`}
                />
            }
            title={<span className="font-semibold">{name}</span>}
        />
    );
    const items = SKILLS.map(([key, name]) => ({ key, name }));
    return (
        <Page>
            <Field label="Skills" hint="Attached skills are listed first.">
                <OneList
                    initialCount={5}
                    renderRow={row}
                    sections={[
                        {
                            label: "Attached to Triage",
                            items: items.filter((s) => on[s.key]),
                            onClearAll: () => setOn({}),
                        },
                        {
                            label: "Your library",
                            items: items.filter((s) => !on[s.key]),
                        },
                    ]}
                />
            </Field>
        </Page>
    );
};

export const NumberSteppers = () => {
    const [turns, setTurns] = useState(15);
    const [tries, setTries] = useState(2);
    const [workers, setWorkers] = useState(1);
    return (
        <Page>
            <Field label="Max turns per try">
                <NumberStepper
                    ariaLabel="Max turns per try"
                    unit="turns"
                    value={turns}
                    onChange={setTurns}
                    min={5}
                    max={200}
                    step={5}
                    defaultValue={40}
                />
            </Field>
            <Field label="Tries">
                <NumberStepper
                    ariaLabel="Tries"
                    unit="tries"
                    value={tries}
                    onChange={setTries}
                    min={1}
                    max={5}
                    defaultValue={2}
                />
            </Field>
            <Field label="Workers">
                <NumberStepper
                    ariaLabel="Workers"
                    value={workers}
                    onChange={setWorkers}
                    min={1}
                    max={4}
                />
            </Field>
        </Page>
    );
};
