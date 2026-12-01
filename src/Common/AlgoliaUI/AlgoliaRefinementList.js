import React from "react";
import { useRefinementList } from "react-instantsearch-hooks-web";
import { Tag } from "../Tag";

export const AlgoliaRefinementList = ({
    width = "w-auto",
    height = "h-full",
    scrollable = false,
    ...props
}) => {
    // return null;
    const { attribute } = props;
    console.log("attribute ", attribute, width, height);
    const { items, refine } = useRefinementList({
        attribute: "tags",
        ...props,
    });
    return (
        attribute &&
        attribute !== "" && (
            <div className={`flex flex-col ${width} ${height}`}>
                <ul className="flex flex-col space-y-1">
                    {items.map((item) => (
                        <li
                            key={item.label}
                            className="px-2 py-1 cursor-pointer hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] rounded justify-between flex flex-row xl:flex-row w-full"
                            onClick={(event) => {
                                event.preventDefault();
                                refine(item.value);
                            }}
                        >
                            <span
                                // Colours from the design tokens (readable in
                                // dark and light); a chosen value is the accent.
                                className={`text-sm ${item.isRefined ? "font-semibold" : ""}`}
                                style={{
                                    color: item.isRefined
                                        ? "var(--accent-text)"
                                        : "var(--text-2)",
                                }}
                            >
                                {item.label}
                            </span>
                            <Tag
                                text={item.count}
                                color="bg-gray-700"
                                textSize="text-xs"
                            />
                        </li>
                    ))}
                </ul>
            </div>
        )
    );
};
