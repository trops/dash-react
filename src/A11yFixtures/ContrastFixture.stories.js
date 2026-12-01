import React from "react";

// DASH-195: a story that must FAIL the contrast check, in dark and light.
// `npm run check:a11y:fixture` runs only this and ci.sh requires it to fail,
// so the check can't quietly stop catching dark-on-dark text. Its ids start
// with a11y-fixtures-: they're never in scripts/a11y-baseline.json.
export default {
    title: "A11y Fixtures/Contrast",
    parameters: { layout: "fullscreen" },
};

export const DarkOnDark = {
    render: () => (
        <div style={{ background: "#111827", padding: 16 }}>
            <p style={{ color: "#1f2937", margin: 0 }}>
                Dark text on a dark surface
            </p>
        </div>
    ),
};
