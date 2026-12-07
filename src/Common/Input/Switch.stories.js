import { useState } from "react";
import { Switch } from "./Switch";
import { mock, MockWrapper } from "@dash";
import "@dash/tailwind.css";

export default {
    title: "Common/Input/Switch",
    component: Switch,
};

const Template = (args) => {
    const [checked, setChecked] = useState(args.checked || false);

    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Switch {...args} checked={checked} onChange={setChecked} />
        </MockWrapper>
    );
};

export const Primary = Template.bind({});
export const Secondary = Template.bind({});
export const Tertiary = Template.bind({});

Primary.args = {
    label: "Enable dark mode",
    checked: true,
};

Secondary.args = {
    label: "Enable dark mode",
    checked: false,
    backgroundColor: "bg-secondary-medium",
    borderColor: "border-secondary-medium",
    textColor: "text-secondary-dark",
};

Tertiary.args = {
    label: "Enable dark mode",
    checked: true,
    backgroundColor: "bg-tertiary-medium",
    borderColor: "border-tertiary-medium",
    textColor: "text-tertiary-dark",
};

/**
 * A settings row (DASH-280): the label first, the switch at the far right,
 * in each size.
 */
export const LabelFirst = () => {
    const [a, setA] = useState(true);
    const [b, setB] = useState(false);
    const [c, setC] = useState(true);
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <div className="flex flex-col gap-3" style={{ maxWidth: 360 }}>
                <Switch
                    label="Queue jobs"
                    labelPosition="start"
                    checked={a}
                    onChange={setA}
                />
                <Switch
                    label="Notify me"
                    size="sm"
                    labelPosition="start"
                    checked={b}
                    onChange={setB}
                />
                <Switch
                    label="Always load"
                    size="xs"
                    labelPosition="start"
                    checked={c}
                    onChange={setC}
                />
                <Switch
                    label="Locked"
                    size="sm"
                    labelPosition="start"
                    checked
                    disabled
                />
            </div>
        </MockWrapper>
    );
};
