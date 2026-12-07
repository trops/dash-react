import { useState } from "react";
import { Checkbox } from "./Checkbox";
import { mock, MockWrapper } from "@dash";
import "@dash/tailwind.css";

export default {
    title: "Common/Input/Checkbox",
    component: Checkbox,
};

const Template = (args) => {
    const [checked, setChecked] = useState(args.checked || false);

    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <Checkbox
                {...args}
                checked={checked}
                onChange={(value) => setChecked(value)}
            />
        </MockWrapper>
    );
};

export const Primary = Template.bind({});
export const Secondary = Template.bind({});
export const Tertiary = Template.bind({});

Primary.args = {
    label: "Enable notifications",
    checked: true,
};

Secondary.args = {
    label: "Enable notifications",
    checked: false,
    backgroundColor: "bg-secondary-medium",
    borderColor: "border-secondary-medium",
    textColor: "text-secondary-dark",
};

Tertiary.args = {
    label: "Enable notifications",
    checked: true,
    backgroundColor: "bg-tertiary-medium",
    borderColor: "border-tertiary-medium",
    textColor: "text-tertiary-dark",
};

// A group that is partly on: the box shows a dash and reads as "mixed".
export const Indeterminate = () => {
    const items = ["Read issues", "Comment", "Merge"];
    const [on, setOn] = useState({ "Read issues": true });
    const count = items.filter((i) => on[i]).length;
    return (
        <MockWrapper api={mock.api} theme={mock.themes}>
            <div className="flex flex-col gap-1">
                <Checkbox
                    label="GitHub tools"
                    checked={count === items.length}
                    indeterminate={count > 0 && count < items.length}
                    onChange={(v) =>
                        setOn(Object.fromEntries(items.map((i) => [i, v])))
                    }
                />
                <div className="flex flex-col gap-1 pl-6">
                    {items.map((i) => (
                        <Checkbox
                            key={i}
                            label={i}
                            checked={!!on[i]}
                            onChange={(v) => setOn({ ...on, [i]: v })}
                        />
                    ))}
                </div>
            </div>
        </MockWrapper>
    );
};
