import React from "react";

// DASH-219: a story that throws on render. `npm run check:a11y:fixture` runs
// it and ci.sh requires the check to fail on it, so a story that fails to
// render can't quietly stop failing CI. Its id starts with a11y-fixtures-.
export default {
    title: "A11y Fixtures/Broken",
    parameters: { layout: "fullscreen" },
};

const Broken = () => {
    throw new Error("BrokenFixture: this story throws on render, on purpose");
};

export const ThrowsOnRender = {
    render: () => <Broken />,
};
