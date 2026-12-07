import { Card, Card2, Card3 } from "./Card";
import { mock, MockWrapper } from "@dash";
import { Heading, Heading2, Heading3 } from "./Text/Heading";
import { Paragraph } from "./Text/Paragraph";
import { Switch } from "./Input/Switch";
import { SegmentedControl } from "./SegmentedControl";
import { Button3 } from "./Button";
import { useDashTokens } from "../Hooks/useDashTokens";
import { useState } from "react";
import "@dash/tailwind.css";

export default {
    title: "Common/Card",
    component: Card,
};

const Template = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Card {...args}>
                <Card.Header>
                    <Heading title="Card Header" padding={false} />
                </Card.Header>
                <Card.Body>
                    <Paragraph
                        text={
                            mock.mockText ||
                            "This is the card body content. Cards are lighter weight containers perfect for dashboard widgets and content display."
                        }
                    />
                </Card.Body>
                <Card.Footer>
                    <span className="text-sm">Card Footer</span>
                </Card.Footer>
            </Card>
        </MockWrapper>
    );
};

const Template2 = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Card2 {...args}>
                <Card2.Header>
                    <Heading2 title="Card Header 2" padding={false} />
                </Card2.Header>
                <Card2.Body>
                    <Paragraph
                        text={
                            mock.mockText ||
                            "This is the card body content with secondary theme colors."
                        }
                    />
                </Card2.Body>
                <Card2.Footer>
                    <span className="text-sm">Card Footer 2</span>
                </Card2.Footer>
            </Card2>
        </MockWrapper>
    );
};

const Template3 = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Card3 {...args}>
                <Card3.Header>
                    <Heading3 title="Card Header 3" padding={false} />
                </Card3.Header>
                <Card3.Body>
                    <Paragraph
                        text={
                            mock.mockText ||
                            "This is the card body content with tertiary theme colors."
                        }
                    />
                </Card3.Body>
                <Card3.Footer>
                    <span className="text-sm">Card Footer 3</span>
                </Card3.Footer>
            </Card3>
        </MockWrapper>
    );
};

const TemplateSimple = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Card {...args}>
                <Paragraph text="Simple card without header or footer" />
            </Card>
        </MockWrapper>
    );
};

const TemplateClickable = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            {/* A clickable card is a button: Tab to it, Enter or Space opens
                it. `ariaLabel` names it; `disabled` makes it inert. */}
            <div className="flex flex-row gap-4">
                <Card
                    {...args}
                    onClick={() => {}}
                    ariaLabel="Clickable card"
                    hover={true}
                >
                    <Card.Header>
                        <Heading title="Clickable Card" padding={false} />
                    </Card.Header>
                    <Card.Body>
                        <Paragraph text="Tab to it; Enter or Space opens it." />
                    </Card.Body>
                </Card>
                <Card
                    {...args}
                    onClick={() => {}}
                    disabled
                    ariaLabel="Disabled card"
                >
                    <Card.Body>
                        <Paragraph text="Disabled: not focusable, does nothing." />
                    </Card.Body>
                </Card>
            </div>
        </MockWrapper>
    );
};

const TemplateGrid = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <div className="grid grid-cols-3 gap-4">
                <Card {...args}>
                    <Card.Header>
                        <Heading title="Card 1" padding={false} />
                    </Card.Header>
                    <Card.Body>
                        <Paragraph text="Card in a grid layout" />
                    </Card.Body>
                </Card>
                <Card2 {...args}>
                    <Card2.Header>
                        <Heading2 title="Card 2" padding={false} />
                    </Card2.Header>
                    <Card2.Body>
                        <Paragraph text="Card in a grid layout" />
                    </Card2.Body>
                </Card2>
                <Card3 {...args}>
                    <Card3.Header>
                        <Heading3 title="Card 3" padding={false} />
                    </Card3.Header>
                    <Card3.Body>
                        <Paragraph text="Card in a grid layout" />
                    </Card3.Body>
                </Card3>
            </div>
        </MockWrapper>
    );
};

export const Primary = Template.bind({});
export const Secondary = Template2.bind({});
export const Tertiary = Template3.bind({});
export const Simple = TemplateSimple.bind({});
export const Clickable = TemplateClickable.bind({});
export const Grid = TemplateGrid.bind({});

Primary.args = {
    padding: "p-4",
    rounded: "rounded-lg",
    shadow: "shadow-md",
};

Secondary.args = {
    padding: "p-4",
    rounded: "rounded-lg",
    shadow: "shadow-md",
};

Tertiary.args = {
    padding: "p-4",
    rounded: "rounded-lg",
    shadow: "shadow-md",
};

Simple.args = {
    padding: "p-6",
    rounded: "rounded-xl",
    shadow: "shadow-lg",
};

Clickable.args = {
    padding: "p-4",
    rounded: "rounded-lg",
    shadow: "shadow-md",
};

Grid.args = {
    padding: "p-4",
    rounded: "rounded-lg",
    shadow: "shadow-sm",
};

export const AllVariants = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <div className="space-y-8 p-4">
            <div className="border-b pb-6">
                <h3 className="text-lg font-semibold mb-4">
                    Card (Primary Variant)
                </h3>
                <Card>
                    <Card.Header>
                        <Heading title="Card Header" padding={false} />
                    </Card.Header>
                    <Card.Body>
                        <Paragraph text="This is the primary card variant with default theme colors." />
                    </Card.Body>
                    <Card.Footer>
                        <span className="text-sm">Card Footer</span>
                    </Card.Footer>
                </Card>
            </div>
            <div className="border-b pb-6">
                <h3 className="text-lg font-semibold mb-4">
                    Card2 (Secondary Variant)
                </h3>
                <Card2>
                    <Card2.Header>
                        <Heading2 title="Card Header 2" padding={false} />
                    </Card2.Header>
                    <Card2.Body>
                        <Paragraph text="This is the secondary card variant with theme colors." />
                    </Card2.Body>
                    <Card2.Footer>
                        <span className="text-sm">Card Footer 2</span>
                    </Card2.Footer>
                </Card2>
            </div>
            <div className="pb-6">
                <h3 className="text-lg font-semibold mb-4">
                    Card3 (Tertiary Variant)
                </h3>
                <Card3>
                    <Card3.Header>
                        <Heading3 title="Card Header 3" padding={false} />
                    </Card3.Header>
                    <Card3.Body>
                        <Paragraph text="This is the tertiary card variant with theme colors." />
                    </Card3.Body>
                    <Card3.Footer>
                        <span className="text-sm">Card Footer 3</span>
                    </Card3.Footer>
                </Card3>
            </div>
        </div>
    </MockWrapper>
);

// variant="outline" with a title (DASH-279): a section on a settings screen.
// A flat bordered box whose bold heading is stronger than its rows.
function ToggleRow({ label, initial = false, first = false }) {
    const [on, setOn] = useState(initial);
    const t = useDashTokens();
    return (
        <div
            className={`flex items-center justify-between gap-3 py-2.5 text-sm ${t.text} ${
                first ? "" : `border-t ${t.hairline}`
            }`}
        >
            <span>{label}</span>
            <Switch checked={on} onChange={setOn} ariaLabel={label} />
        </div>
    );
}

export const StartsWhen = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <div style={{ maxWidth: 560 }}>
            <Card
                variant="outline"
                title="Starts when"
                actions={<Button3 title="Turn all off" onClick={() => {}} />}
            >
                <ToggleRow
                    first
                    label="By hand, or by asking the lead"
                    initial
                />
                <ToggleRow label="On a schedule" initial />
                <ToggleRow label="An event is published" />
                <ToggleRow label="After another workflow finishes" />
            </Card>
        </div>
    </MockWrapper>
);

export const IfItFails = () => {
    const [value, setValue] = useState("back");
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <div style={{ maxWidth: 560 }}>
                <Card variant="outline" title="If it fails">
                    <SegmentedControl
                        ariaLabel="If it fails"
                        value={value}
                        onChange={setValue}
                        options={[
                            { value: "back", label: "Send back" },
                            { value: "ask", label: "Ask me" },
                            { value: "keep", label: "Keep going" },
                            { value: "stop", label: "Stop the job" },
                        ]}
                    />
                </Card>
            </div>
        </MockWrapper>
    );
};
