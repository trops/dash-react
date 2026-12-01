import { Paragraph, Paragraph2, Paragraph3 } from "@dash";
import { mock, mockText, MockWrapper } from "@dash";

import "@dash/tailwind.css";

//👇 This default export determines where your story goes in the story list
export default {
    /* 👇 The title prop is optional.
     * See https://storybook.js.org/docs/react/configure/overview#configure-story-loading
     * to learn how to generate automatic titles
     */
    title: "Common/Text/Paragraph",
    component: Paragraph,
};

//👇 We create a “template” of how args map to rendering
const Template = (args) => {
    return (
        <MockWrapper
            api={mock.api}
            theme={mock.themes}
            args={args}
            scrollable={false}
        >
            <Paragraph {...args} padding="p-4">
                {mockText.paragraph}
            </Paragraph>
        </MockWrapper>
    );
};

const TemplatePriScrollable = (args) => {
    return (
        <MockWrapper
            api={mock.api}
            theme={mock.themes}
            args={args}
            scrollable={false}
        >
            <Paragraph {...args} padding="p-4">
                {mockText.paragraph}
            </Paragraph>
        </MockWrapper>
    );
};

const TemplateFullHeight = (args) => {
    return (
        <MockWrapper
            api={mock.api}
            theme={mock.themes}
            args={args}
            scrollable={false}
        >
            <Paragraph {...args} padding="p-4">
                {mockText.paragraph}
            </Paragraph>
        </MockWrapper>
    );
};

const TemplateMultiple = (args) => {
    return (
        <MockWrapper
            api={mock.api}
            theme={mock.themes}
            args={args}
            scrollable={false}
        >
            <Paragraph {...args}>{mockText.paragraph}</Paragraph>
            <Paragraph {...args}>{mockText.paragraph}</Paragraph>
        </MockWrapper>
    );
};

const TemplateMultipleScrollable = (args) => {
    return (
        <MockWrapper
            api={mock.api}
            theme={mock.themes}
            args={args}
            scrollable={false}
            height="h-1/2"
        >
            <Paragraph {...args}>{mockText.paragraph}</Paragraph>
            <Paragraph {...args}>{mockText.paragraph}</Paragraph>
        </MockWrapper>
    );
};

const Template2 = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes} args={args}>
            <Paragraph2 {...args} className={args.className} />
            <Paragraph2 {...args} className={args.className} />
        </MockWrapper>
    );
};

const Template3 = (args) => {
    return (
        <MockWrapper api={mock.api} theme={mock.themes} args={args}>
            <Paragraph3 {...args} className={args.className} />
            <Paragraph3 {...args} className={args.className} />
        </MockWrapper>
    );
};
export const Primary = Template.bind({});
export const PrimaryScrollable = TemplatePriScrollable.bind({});
export const PrimaryMultipleScrollable = TemplateMultipleScrollable.bind({});
export const PrimaryFullHeight = TemplateFullHeight.bind({});
export const PrimaryMultiple = TemplateMultiple.bind({});
export const Secondary = Template2.bind({});
export const Tertiary = Template3.bind({});

Primary.args = {
    //👇 The args you need here will depend on your component
    debug: true,
    scrollable: false,
    padding: "p-6",
};

PrimaryScrollable.args = {
    //👇 The args you need here will depend on your component
    debug: true,
    scrollable: true,
    padding: "p-6",
};

PrimaryFullHeight.args = {
    //👇 The args you need here will depend on your component
    debug: true,
    scrollable: true,
    padding: "p-6",
    height: "h-full",
};

PrimaryMultiple.args = {
    debug: true,
};

PrimaryMultipleScrollable.args = {
    debug: true,
    scrollable: true,
    height: "",
};

Secondary.args = {
    //👇 The args you need here will depend on your component
    debug: true,
    text: mockText.paragraph,
    scrollable: false,
};

Tertiary.args = {
    //👇 The args you need here will depend on your component
    debug: true,
    text: mockText.paragraph,
    grow: false,
    space: true,
};

export const AllVariants = () => (
    <MockWrapper api={mock.api} theme={mock.themes}>
        <div className="space-y-8 p-4">
            <div className="border-b pb-6">
                <h3 className="text-lg font-semibold mb-4">
                    Paragraph (Primary Variant)
                </h3>
                <Paragraph text="This is the primary paragraph variant with base text sizing for comfortable reading." />
            </div>
            <div className="border-b pb-6">
                <h3 className="text-lg font-semibold mb-4">
                    Paragraph2 (Secondary Variant)
                </h3>
                <Paragraph2 text="This is the secondary paragraph variant with smaller text sizing for moderate reading." />
            </div>
            <div className="pb-6">
                <h3 className="text-lg font-semibold mb-4">
                    Paragraph3 (Tertiary Variant)
                </h3>
                <Paragraph3 text="This is the tertiary paragraph variant with the smallest text sizing for compact reading." />
            </div>
        </div>
    </MockWrapper>
);
