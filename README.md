# dash-react

**dash-react** (`@trops/dash-react`) is a React UI component library designed for building dashboard applications. It provides a complete set of themed components, layout primitives, and context providers specifically tailored for the Dash Electron framework.

**Key Features:**

- Comprehensive UI component library (50+ components)
- Built-in theme system with light/dark variants
- TailwindCSS-based styling with theme token mapping
- Context providers for theme and widget data
- The Aurora design system: colors, type, spacing and fonts as CSS variables
- Optimized for Dash Electron but usable in any React 18 app
- Published to npm as [`@trops/dash-react`](https://www.npmjs.com/package/@trops/dash-react)

**Primary Consumers:** [@trops/dash-core](https://github.com/trops/dash-core) (framework) and [dash-electron](https://github.com/trops/dash-electron) (template)

**Design guide:** [docs/design-guide.html](docs/design-guide.html) — how Dash screens are built: which component to use, Aurora color roles, the Dash Tailwind palette, spacing, patterns and the review checklist. Every component is shown live in [docs/component-gallery.html](docs/component-gallery.html) (rebuild with `npm run build:gallery`). Both are HTML files: open them in a browser from a clone.

**Storybook:** [trops.github.io/dash-react](https://trops.github.io/dash-react/), deployed from `main`.

---

## What's Included

- **UI Components**: Button, Panel, Card, Modal, Menu, inputs, tables, tabs and more
- **Composites**: larger parts built from them, such as Sidebar, SettingsModal, ListRow, FlowGraph and the chat parts
- **Layout**: LayoutContainer, Container, MainSection
- **Contexts and hooks**: ThemeContext, WidgetContext, theme preview, color roles, resizable panels
- **Design system CSS**: `designSystem.css` (Aurora), its fonts, and the Dash Tailwind palette
- **Utilities**: theme styles, color math, strings, readable error messages
- **Icons**: every Font Awesome free solid icon, and `FontAwesomeIcon`

---

## Architecture

### Core Systems

1. **Component Library** - Pre-built UI components (Panel, Button, Modal, etc.)
2. **Theme System** - Dynamic theming via ThemeContext with CSS class mapping
3. **Layout System** - Flexible layout containers for dashboard layouts
4. **Contexts** - ThemeContext and WidgetContext for data sharing (the app provides the values)
5. **Design System CSS** - Aurora's tokens and component styling, turned on by one attribute
6. **Utility Functions** - Color mapping, CSS helpers, string utilities

### Technology Stack

- **Framework**: React 18
- **Styling**: TailwindCSS 3
- **Build**: Rollup (for library bundling)
- **Dev Tools**: Storybook 8 (component development/documentation)
- **Tests**: Jest, and axe accessibility checks on every story
- **Package**: npm (public registry)

---

## Directory Structure

```
dash-react/
├── src/
│   ├── Common/                  # UI components, most in one file each (Button.js, Panel.js, Modal.js…)
│   │   ├── Composites/          # Larger parts (Sidebar, SettingsModal, ListRow, FlowGraph, Chat…)
│   │   ├── Text/                # Typography (Heading, Paragraph, Caption, SectionLabel)
│   │   ├── Input/               # InputText, SelectInput, Switch, Checkbox, SearchInput…
│   │   ├── Form/                # FormLabel, SelectMenu
│   │   ├── CodeEditor/          # Code editors
│   │   ├── CodeRenderer/        # Mustache template renderer
│   │   ├── Draggable/           # DragComponent, DropComponent
│   │   └── AlgoliaUI/           # Algolia search box and refinement list
│   ├── Layout/                  # LayoutContainer
│   ├── Context/                 # ThemeContext, ThemePreviewProvider, WidgetContext
│   ├── Hooks/                   # useDashTokens, useStatusTokens, useResizableWidth…
│   ├── Utils/                   # colors.js, themeObjects.js, statusColors.js, colorMath.js…
│   ├── Mock/                    # Mock data for stories and tests
│   ├── Screens/                 # Stories of whole screens (not exported)
│   ├── fonts/                   # Inter and Space Grotesk
│   ├── designSystem.css         # The Aurora design system
│   ├── index.css                # Tailwind input
│   ├── tailwind.css             # Compiled Tailwind CSS
│   └── index.js                 # Main export file
├── .storybook/                  # Storybook configuration, themes and accessibility runner
├── docs/                        # Design guide, component gallery, PRDs
├── scripts/                     # ci.sh, release.js, lint and accessibility checks
├── templates/                   # Starting points for a new component and its stories
├── aurora-palette.cjs           # The Dash palette for Tailwind
├── rollup.config.js             # Rollup build config
├── tailwind.config.js           # TailwindCSS config
├── dist/                        # Build output (published; not tracked, built by ci.sh)
├── package/                     # npm package output (not tracked)
└── package.json
```

### Key Files

| File                          | Purpose                                                            |
| ----------------------------- | ------------------------------------------------------------------ |
| `src/index.js`                | Main export file -- all public components, contexts, and utilities |
| `src/Context/ThemeContext.js` | Theme context (CRITICAL -- must be imported from this package)     |
| `src/designSystem.css`        | Aurora: tokens, light mode and component styling                   |
| `src/Utils/colors.js`         | Theme engine -- maps tokens to CSS classes (CRITICAL)              |
| `src/Utils/themeObjects.js`   | Component theme keys used by `getStylesForItem()`                  |
| `rollup.config.js`            | Build configuration for library bundling                           |

---

## Requirements

- Node.js 20 (what `npm run ci` uses, through nvm) or 22 (what the publish workflow uses)
- npm

## Using It in an App

```bash
npm install @trops/dash-react
```

It expects React 18 and the other `peerDependencies` in [package.json](package.json) to be in your app. The package is ES modules only, so import it through a bundler.

Then load the design system and turn it on:

```css
@import "@trops/dash-react/dist/designSystem.css";
```

```html
<html data-design="aurora" data-mode="dark"></html>
```

- Without `data-design="aurora"`, components use only their theme's Tailwind classes.
- `data-mode="light"` switches the colors to light mode.
- The fonts are in `dist/fonts`, next to the CSS that loads them.

Components use Tailwind classes, so point your app's Tailwind at them, and use the Dash palette so colors like `bg-red-300` match:

```javascript
// tailwind.config.js
const { auroraColors } = require("@trops/dash-react/dist/aurora-palette.cjs");

module.exports = {
    important: true,
    content: ["./src/**/*.js", "./node_modules/@trops/dash-react/dist/**/*.js"],
    theme: { extend: { colors: auroraColors() } },
};
```

Theme classes are put together at run time, so the app also needs a `safelist` for them: see [tailwind.config.js](tailwind.config.js).

---

## Development Workflow

### Setup

```bash
# Install dependencies
npm install

# Build Tailwind CSS
npm run build:css

# Start Storybook for component development
npm run storybook
```

### Development Commands

```bash
# Component Development
npm run storybook              # Interactive component playground at localhost:6006
npm run build-storybook        # Build static Storybook
npm run build:gallery          # Rebuild the live component gallery in docs/

# Checking
npm run ci                     # Everything PR CI runs (validate only)
npm test                       # Jest tests
npm run lint                   # ESLint (fails on new problems only)
npm run format:check           # Prettier, check only
npm run install:browser        # Chromium for the accessibility checks (once)
npm run check:a11y             # axe on every story, dark and light

# Building
npm run build:css              # Compile Tailwind CSS
npm run build                  # Full build (prettify + CSS + prod)
npm run prod                   # prettify + clean + rollup + copy + package
npm run roll                   # Rollup bundling only

# Utilities
npm run prettify               # Format code with Prettier
npm run pack-local-esm         # Create a .tgz in package/ from dist/
npm run clean-dist             # Clean dist directory
npm run clean-package          # Clean package directory
```

### Development with Storybook

Storybook provides an interactive playground for developing and testing components:

```bash
npm run storybook
# Opens http://localhost:6006
```

**Benefits:**

- Live component preview with hot reload
- Test components in isolation
- Document component props and usage
- Accessibility results for each story

Every story renders twice, dark and light side by side, in a real Dash theme.
Pick the theme (`theme-1`, `hex` or `indigo`) with the **Theme** control in the toolbar.

#### Adding a story

Create `<Component>.stories.js` next to the component (copy
`templates/ComponentVariants.stories.template.js` for a 1/2/3 family). Give it a
`title`, and render only the component: the preview decorator
(`.storybook/preview.js`) already provides `ThemeContext`, `data-design`,
`data-mode`, the theme's CSS variables and the background. Don't add your own
`ThemeContext.Provider`, `data-mode` or background colors, and don't write notes
in the story. For text or surfaces around the component use the Aurora variables
(`var(--text)`, `var(--text-2)`, `var(--raised-2)`), never fixed colors like
`text-gray-600` or `bg-white`, so the story reads in both modes.

---

## Build Process

**Full build:**

```bash
npm run build
```

**What happens:**

1. Runs Prettier to format code (it rewrites files)
2. Compiles `src/index.css` to `src/tailwind.css`
3. Cleans `dist/` and `package/` directories
4. Runs Rollup to bundle source files
5. Copies the other published files to `dist/` (see below)
6. Creates the `.tgz` package in `package/`

`npm run prod` does the same without compiling the CSS.

**Output:**

- `dist/index.js` - ES module bundle, with a source map
- `dist/index.css` - CSS extracted from the bundle
- `dist/tailwind.css` - Compiled Tailwind CSS
- `dist/designSystem.css` and `dist/fonts/` - The Aurora design system and its fonts
- `dist/aurora-palette.cjs` - The Dash palette for Tailwind
- `package/trops-dash-react.tgz` - Installable package file

### Rollup Configuration

**File:** [rollup.config.js](rollup.config.js)

- Input: `src/index.js`
- Output: `dist/index.js`. The config lists a CommonJS and an ES output, but both write to that file and the ES one is written last. `npm run ci` checks that the result is pure ESM.
- Dependencies and peer dependencies are left out of the bundle
- `console.*` calls are stripped

---

## Publishing Workflow

Work on a branch. `scripts/ci.sh` does the rest: it validates, commits, bumps the patch version, pushes, opens the PR, merges it and tags it. [CLAUDE.md](CLAUDE.md) has the full rules.

```bash
npm run ci                              # Validate only
npm run ci:commit -- -m "message"       # Validate + commit + version bump
npm run ci:push -- -m "message"         # Above + push the branch
npm run ci:pr -- -m "message"           # Above + open a PR
npm run ci:release -- -m "message"      # Above + wait for PR CI, merge, tag, clean up
```

`git add` new files first: only tracked or staged files are committed. If a release stops partway, fix the cause and run the same command again.

**What validation covers:** Prettier, ESLint, accessibility (axe on every story), Jest, the release scripts' tests, the Rollup build, and the package's files. Every pull request runs the same script on GitHub ([pr-ci.yml](.github/workflows/pr-ci.yml)).

**Publishing** is automatic. A push to `main` runs [release-package.yml](.github/workflows/release-package.yml), which builds and publishes to npm. It uses the version in `package.json` if that is newer than everything on npm, or else the next patch. So `main`'s `package.json` can be behind the published version: check with `npm view @trops/dash-react version`.

**Storybook** is deployed to GitHub Pages on the same push.

**Dash picks it up** through a pull request that dash-electron's `bump-deps` workflow opens for each new version.

---

## Theme System (CRITICAL)

The theme system is the backbone of dash-react's styling. Components resolve their colors through theme tokens rather than hardcoded CSS classes.

### ThemeContext

**File:** [src/Context/ThemeContext.js](src/Context/ThemeContext.js)

- Exports `ThemeContext`. There is no provider component here: the app renders `ThemeContext.Provider` with its theme (in Dash, dash-core's `ThemeWrapper` does)
- **MUST** be imported by consuming apps from `@trops/dash-react` (not a local copy)
- Carries `currentTheme`, `themeVariant` and the theme switching functions

### colors.js -- Theme Engine

**File:** [src/Utils/colors.js](src/Utils/colors.js)

- `getStylesForItem()` - Maps theme tokens to CSS classes
- `getDefaultStylesForItem()` - A component type's defaults
- `colorMap` (internal) - Defines default styles for each component type
- `prioritizeClasses()` (internal) - Merges theme overrides with defaults

### How It Works

1. Component requests styles via `getStylesForItem(themeObjects.PANEL, currentTheme, overrides)`
2. Function looks up default styles in `colorMap[themeObjects.PANEL]`
3. Merges with theme overrides from `currentTheme[themeObjects.PANEL]`
4. Looks each token up in the theme to get its Tailwind class
5. Merges with component-level overrides
6. Returns an object: `string` has all the classes, and each style is also there by name (`styles.backgroundColor`, `styles.textColor`…)

### Theme Token Example

```javascript
// A default mapping in colorMap (illustrative)
{
  backgroundColor: "bg-primary-dark",
  textColor: "text-primary-light",
  borderColor: "border-primary-medium"
}

// Theme provides actual values
currentTheme = {
  "bg-primary-dark": "bg-gray-800",
  "text-primary-light": "text-gray-100",
  "border-primary-medium": "border-gray-600"
}

// In the final string
"bg-gray-800 text-gray-100 border-gray-600"
```

### Theme Customization Levels

Components support multiple levels of customization, applied in order of priority:

1. **Default styles** (defined in `colorMap`)
2. **Theme overrides** (defined in the theme object)
3. **Component props** (highest priority -- wins over everything)

```javascript
// 1. Default (colorMap)
backgroundColor: "bg-primary-very-dark"

// 2. Theme override
theme[themeObjects.PANEL] = {
    backgroundColor: "bg-secondary-dark"
}

// 3. Component prop (wins)
<Panel backgroundColor="bg-blue-500" />
```

### Available Theme Tokens

A token is `<type>-<color>-<shade>`, for example `bg-primary-dark`:

- Types: `bg`, `text`, `border`, `hover-bg`, `hover-text`, `hover-border`, `placeholder-text`
- Colors: `primary`, `secondary`, `tertiary`, `neutral`
- Shades: `very-light`, `light`, `medium`, `dark`, `very-dark`

### Color Roles for App Code

Screens and widgets shouldn't pick tokens or Tailwind shades themselves. Use the hooks:

```javascript
import { useDashTokens, useStatusTokens } from "@trops/dash-react";

const t = useDashTokens(); // text, muted, faint, surface, well, hairline, accent, accentStrong, accentSoft
const status = useStatusTokens(); // error, success, warning, info

<p className={`text-xs ${t.muted}`}>Updated 2 minutes ago</p>
<span className={status.error.text}>Failed</span>
```

### Aurora (designSystem.css)

**File:** [src/designSystem.css](src/designSystem.css)

Aurora sits on top of the theme. Under `data-design="aurora"` it styles the `dr-*` class each component carries. Its tokens are CSS variables, which Dash's themes recolor:

| Variables                                                   | For                    |
| ----------------------------------------------------------- | ---------------------- |
| `--bg`, `--raised`, `--raised-2`, `--solid`                 | Page, cards, fields    |
| `--hairline`, `--hairline-strong`                           | Edges                  |
| `--text`, `--text-2`, `--text-3`                            | Text, secondary, muted |
| `--accent`, `--accent-text`, `--accent-soft`, `--on-accent` | Accent                 |
| `--green`, `--amber`, `--red` (and `-soft`)                 | Status                 |
| `--r-sm` … `--r-xl`, `--sp-1` … `--sp-8`                    | Corners, spacing       |
| `--fs-11` … `--fs-24`, `--font`, `--font-heading`, `--mono` | Type                   |

`--mono` prefers JetBrains Mono, which isn't bundled; load it in your app if you want it.

---

## Component Patterns

### Numbered Variants

`Button`, `Panel`, `Card`, `Tag`, `Heading`, `SubHeading`, `Paragraph`, `Caption` and others come in three: `Button`, `Button2`, `Button3`. The number steps down in emphasis, 1 being the loudest. For example, a pane has at most one `Button` (its main action), `Button2` for the others, and `Button3` for quiet row actions. The [design guide](docs/design-guide.html) says which to use.

### Panel Components

**File:** [src/Common/Panel.js](src/Common/Panel.js)

Three panel variants with different padding/sizing:

| Component | Default Padding | Use Case               |
| --------- | --------------- | ---------------------- |
| `Panel`   | p-6             | Standard cards         |
| `Panel2`  | p-4             | Medium-density layouts |
| `Panel3`  | p-2             | Compact/nested layouts |

**Sub-components:** `.Header`, `.Body`, `.Footer` (use a panel's own: `Panel2.Body` in `Panel2`)

```javascript
import { Panel } from "@trops/dash-react";

// `scrollable` is off by default on Panel: set it only on the one part that scrolls
<Panel border={true} scrollable={true}>
    <Panel.Header border={true}>
        <h1>Header</h1>
    </Panel.Header>
    <Panel.Body>Content here</Panel.Body>
    <Panel.Footer>Footer</Panel.Footer>
</Panel>;
```

### Modal

**File:** [src/Common/Modal.js](src/Common/Modal.js)

Name a standard size instead of setting a width and height. Every size is centered.

| `size` | For                                                      |
| ------ | -------------------------------------------------------- |
| `sm`   | Confirms: 440px wide, as tall as the content             |
| `md`   | Forms: 640px wide, as tall as the content                |
| `lg`   | Big dialogs: 70% × 80% of the window, 1120 × 880 at most |
| `xl`   | Windows: 32px from every edge, 1600 × 1100 at most       |

```javascript
import { Modal, Panel2 } from "@trops/dash-react";

<Modal isOpen={isOpen} setIsOpen={setIsOpen} size="md">
    <Panel2>Content here</Panel2>
</Modal>;
```

Escape or a click outside calls `setIsOpen(false)`. Pass `closeOnOutsideClick={false}` to keep it open on a click outside. `SettingsModal` takes the same sizes; `MODAL_SIZES` has the classes.

### LayoutContainer

**File:** [src/Layout/LayoutContainer.js](src/Layout/LayoutContainer.js)

Flexible container for building layouts:

```javascript
import { LayoutContainer } from "@trops/dash-react";

<LayoutContainer
    direction="col" // "row" or "col"
    width="w-full"
    height="h-full"
    scrollable={true}
    space={true} // Gap between children (the default)
    padding="p-4" // A Tailwind class
    grow={true}
>
    {children}
</LayoutContainer>;
```

### Theme-Aware Components

Most components use `getStylesForItem()` for theme integration. Inside this repo, `@dash/` is an alias for `src/`; in an app, import the same names from `@trops/dash-react`.

```javascript
import React, { useContext } from "react";
import { ThemeContext } from "@dash/Context";
import { getStylesForItem } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

function MyComponent(props) {
    const { currentTheme } = useContext(ThemeContext);
    const styles = getStylesForItem(themeObjects.PANEL, currentTheme, {
        backgroundColor: props.backgroundColor,
        textColor: props.textColor,
    });

    return (
        <div className={styles.string}>
            {/* styles.string contains final CSS classes */}
        </div>
    );
}
```

### Standard Component Pattern

```javascript
import React, { useContext } from "react";
import { ThemeContext } from "@dash/Context";
import { getStylesForItem } from "@dash/Utils";
import { themeObjects } from "@dash/Utils/themeObjects";

export const MyComponent = ({
    // Theme-overridable props
    backgroundColor = null,
    textColor = null,
    borderColor = null,
    // Layout props
    width = "w-full",
    height = "h-full",
    padding = true,
    // Content props
    children,
    className = "",
    // Event handlers
    onClick = null,
    ...props
}) => {
    const { currentTheme } = useContext(ThemeContext);

    const styles = getStylesForItem(themeObjects.MY_COMPONENT, currentTheme, {
        backgroundColor,
        textColor,
        borderColor,
        width,
        height,
        padding,
        ...props,
    });

    return (
        <div className={`${styles.string} ${className}`} onClick={onClick}>
            {children}
        </div>
    );
};
```

### Adding New Components

Compose a screen from existing components first; add one only when a pattern keeps coming back and can't be composed.

1. **Create the component file** in `src/Common/MyComponent.js` (`templates/ComponentVariants.template.js` is a start for a 1/2/3 family)
2. **Add its theme object** in `src/Utils/themeObjects.js`: a constant, listed in `themeObjects`:

    ```javascript
    const MY_COMPONENT = "my-component";

    const themeObjects = {
        // ...
        MY_COMPONENT,
    };
    ```

3. **Add its defaults to `colorMap`** in `src/Utils/colors.js`:
    ```javascript
    [themeObjects.MY_COMPONENT]: {
        [styleClassNames.BACKGROUND_COLOR]: "bg-primary-dark",
        [styleClassNames.TEXT_COLOR]: "text-primary-light",
    },
    ```
4. **Export it** from `src/Common/index.js` (a named export: `export *` skips default ones):
    ```javascript
    export * from "./MyComponent";
    ```
5. **Add a story** in `src/Common/MyComponent.stories.js`. CI checks every story for accessibility
6. **Rebuild the gallery** with `npm run build:gallery`

---

## Component Reference

The main exports, by job. [Storybook](https://trops.github.io/dash-react/) shows them live with their props, and [src/index.js](src/index.js) is the full list. "1/2/3" means the numbered variants.

### Layout

| Component                                  | Purpose                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| `LayoutContainer`                          | Flexible row/col container: `direction`, `width`, `height`, `scrollable`, `space` |
| `Container`                                | Simple flex container: `direction`, `width`, `height`, `scrollable`               |
| `MainSection`                              | Full-height section with the theme's background                                   |
| `Panel` 1/2/3, `DashPanel` 1/2/3           | Surfaces with a header, body and footer                                           |
| `Card` 1/2/3, `SelectableCard`, `StatCard` | Cards, cards you pick, one number with its label                                  |
| `WidgetChrome`                             | A widget's frame: title, actions, footer                                          |
| `Drawer`                                   | A panel that slides in over the page                                              |
| `ResizeHandle`                             | Drag handle between two columns (with `useResizableWidth`)                        |
| `Divider` 1/2/3                            | Separator line                                                                    |

### Navigation, Pages and Lists

| Component                                                       | Purpose                                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Sidebar`                                                       | Collapsible side menu: `.Header`, `.Content`, `.Group`, `.Item`, `.Footer`, `.Trigger` |
| `Navbar`, `TabbedNavbar`                                        | Top bars                                                                               |
| `Tabs` 1/2/3, `Accordion` 1/2/3, `Breadcrumbs` 1/2/3, `Stepper` | Moving between and folding content                                                     |
| `PageHead`                                                      | A settings page's title, with "What this is" and "When you'd change it"                |
| `PanelHeader`                                                   | Header for docks, drawers and side panes: back arrow, title, icon actions              |
| `ListRow`                                                       | One-line list item: icon, title, a control, quiet actions, details that expand         |
| `OneList`                                                       | One bordered list in labelled sections, with "Show N more"                             |
| `DataList`, `Table` 1/2/3                                       | Label/value pairs, tables                                                              |

### Actions and Menus

| Component                                             | Purpose                                           |
| ----------------------------------------------------- | ------------------------------------------------- |
| `Button` 1/2/3, `ButtonIcon` 1/2/3                    | Buttons; `danger` for destructive actions         |
| `SegmentedControl`                                    | Pick one of a few options that are always visible |
| `ChoiceMenu`                                          | Pick one option from a menu ("Type: Widget ▾")    |
| `FilterMenu`                                          | Searchable multi-select filter                    |
| `ActionMenu`                                          | A short list of actions behind a ⋯ button         |
| `Menu` 1/2/3, `MenuItem` 1/2/3, `DropdownPanel` 1/2/3 | Building blocks for other menus                   |
| `CommandPalette`                                      | Search-and-run palette                            |
| `Tag` 1/2/3                                           | Labels; `Tag2` is a filter chip you can toggle    |

### Forms

| Component                                                     | Purpose                                                              |
| ------------------------------------------------------------- | -------------------------------------------------------------------- |
| `InputText`, `TextArea`, `SelectInput`, `SearchInput`         | Text, choice and search inputs                                       |
| `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `NumberStepper` | Other controls (`Toggle` is deprecated: use `Switch`)                |
| `Field`                                                       | A settings field: label, hint, ⓘ help, control                       |
| `FormField`                                                   | A form field with a required mark, an error and accessible labelling |
| `HelpTip`                                                     | The ⓘ button that opens a short note                                 |

### Dialogs and Feedback

| Component                                                   | Purpose                                     |
| ----------------------------------------------------------- | ------------------------------------------- |
| `Modal`, `ConfirmationModal`                                | Dialogs                                     |
| `SettingsModal`                                             | A settings window with a sidebar            |
| `Alert` 1/2/3, `AlertBanner`, `Toast` 1/2/3, `ErrorMessage` | Messages                                    |
| `StatusBadge`                                               | A state in its fixed color                  |
| `EmptyState`, `Skeleton`, `ProgressBar` 1/2/3, `Tooltip`    | Nothing yet, loading, progress, hover notes |

### Typography

| Component       | Default size | Weight        |
| --------------- | ------------ | ------------- |
| `Heading`       | text-5xl     | font-bold     |
| `Heading2`      | text-4xl     | font-bold     |
| `Heading3`      | text-3xl     | font-semibold |
| `SubHeading`    | text-2xl     | font-semibold |
| `SubHeading2`   | text-xl      | font-medium   |
| `SubHeading3`   | text-lg      | font-medium   |
| `Paragraph`     | text-base    | font-normal   |
| `Paragraph2`    | text-sm      | font-normal   |
| `Paragraph3`    | text-xs      | font-normal   |
| `Caption` 1/2/3 | text-xs      | font-normal   |

Aurora sets its own smaller sizes for titles in panels and cards. Also: `SectionLabel` (the small uppercase label above a group), `Code` 1/2/3 (inline code) and `RichText` (Slack-formatted text).

### Specialized

| Component                                                      | Purpose                                                   |
| -------------------------------------------------------------- | --------------------------------------------------------- |
| `ChatMessage`, `ChatToolCall`, `ChatComposer`, `ChatAvatar`    | The parts of a chat with an AI                            |
| `FlowGraph`                                                    | Who hands work to whom: steps and the arrows between them |
| `DiffView`                                                     | A file's changes, line by line                            |
| `CodeEditorVS`, `CodeEditorInline`                             | Monaco editor, lightweight editor                         |
| `CodeRenderer`                                                 | Renders a Mustache template with data as HTML             |
| `DragComponent`, `DropComponent`                               | Drag-and-drop                                             |
| `ThemeFromUrlPane`, `PalettePreviewPane`, `ThemePreviewBanner` | Making and previewing themes                              |
| `AlgoliaSearchBox`, `AlgoliaRefinementList`                    | Algolia search                                            |
| `WebSocketStatus`                                              | Connection state                                          |

`CodeRenderer` puts the template's HTML on the page as is: give it only templates you trust.

`Widget` and `Workspace` are not here. They come from [@trops/dash-core](https://github.com/trops/dash-core).

---

## Contexts

### ThemeContext

**File:** [src/Context/ThemeContext.js](src/Context/ThemeContext.js)

**Values** (the app's provider sets them):

```javascript
{
    currentTheme: Object,                 // The active variant's theme object (tokens → classes)
    currentThemeKey: String,              // Current theme key
    theme: Object,                        // The theme
    themeKey: String,                     // Current theme key
    themeVariant: String,                 // "light" or "dark"
    changeCurrentTheme: Function,         // Switch to a different theme
    changeThemeVariant: Function,         // Switch the light/dark variant
    changeThemesForApplication: Function,
    loadThemes: Function,
    themes: Object,                       // All available themes
    rawThemes: Object,
}
```

`currentTheme` is `null` until a provider sets it.

**Usage:**

```javascript
import { useContext } from "react";
import { ThemeContext } from "@trops/dash-react";

function MyComponent() {
    const { currentTheme, themeVariant, changeThemeVariant } =
        useContext(ThemeContext);
    // Use currentTheme for styling
}
```

### ThemePreviewProvider

**File:** [src/Context/ThemePreviewProvider.js](src/Context/ThemePreviewProvider.js)

Shows its children in another theme without changing the real one. Inside it, `useThemePreview()` gives `isPreview`, `showPreview`, `previewTheme`, `setPreviewTheme(theme)`, `clearPreview()` and `togglePreview()`.

### WidgetContext

**File:** [src/Context/WidgetContext.js](src/Context/WidgetContext.js)

Holds `{ widgetData }`, `null` by default. Dash widgets use dash-core's own `WidgetContext` instead, which also carries the widget's `api`: import it from `@trops/dash-core`.

---

## Hooks

| Hook                  | Purpose                                                                             |
| --------------------- | ----------------------------------------------------------------------------------- |
| `useDashTokens()`     | Classes for the color roles (see [Color Roles](#color-roles-for-app-code))          |
| `useStatusTokens()`   | Classes for error, success, warning and info                                        |
| `useResizableWidth()` | A panel's width, clamped and remembered; spread its `handleProps` on `ResizeHandle` |
| `useLazyEnrichment()` | Fetches missing details for a list's items, a few at a time                         |
| `useSidebar()`        | The `Sidebar`'s collapsed state, from inside it                                     |

---

## Utilities Reference

### colors.js

**Key Functions:**

| Function                                                 | Purpose                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------- |
| `getStylesForItem(itemName, theme, overrides, id, size)` | A component's CSS classes (`.string`, and each style by name) |
| `getDefaultStylesForItem(itemName)`                      | A component's default tokens                                  |
| `getCSSStyleForClassname(className, itemName)`           | One default token, e.g. `("backgroundColor", "panel")`        |
| `getClassForObjectType(type)`                            | Style name for a token type (`"bg"` → `"backgroundColor"`)    |
| `getStyleName(type)`                                     | Readable name for a type (`"bg"` → `"background"`)            |

**Key Constants:**

| Constant        | Purpose                                       |
| --------------- | --------------------------------------------- |
| `colorTypes`    | `primary`, `secondary`, `tertiary`, `neutral` |
| `colorNames`    | Available Tailwind color names                |
| `shades`        | Tailwind shades, 50 to 900                    |
| `themeVariants` | Token shades, `very-light` to `very-dark`     |
| `objectTypes`   | Token types (`bg`, `text`, `hover-bg`…)       |

### Other utilities

| File                 | Main exports                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `statusColors.js`    | `getStatusColors(themeVariant)`: what `useStatusTokens` returns                                    |
| `colorMath.js`       | `contrastRatio`, `deriveShades`, `normalizeHex`, conversions and color harmonies                   |
| `tailwindPalette.js` | `TAILWIND_PALETTE`, `hexForTailwindClass(className)`                                               |
| `readableError.js`   | `readableError(error, fallback)`: a message a person can read, from an error or a failed tool call |
| `strings.js`         | `capitalizeFirstLetter`, `getUUID`, `getRandomInt`                                                 |
| `objects.js`         | `deepCopy`, `isObject`                                                                             |
| `css.js`             | `tailwindHeightFractions`                                                                          |

### themeObjects.js

The theme key of each component, used by `getStylesForItem()` and by themes that override a component:

```javascript
themeObjects.PANEL; // "panel"
themeObjects.PANEL_2; // "panel-2"
themeObjects.PANEL_HEADER; // "panel-header"
themeObjects.BUTTON; // "button"
```

---

## Styling Components

Override component styles with common props:

```jsx
<Panel
    backgroundColor="bg-blue-100"
    borderColor="border-blue-300"
    defaultPadding="p-4"
/>
```

On panels, `padding` is on or off and `defaultPadding` is the class. In app code, prefer the [color roles](#color-roles-for-app-code) to fixed shades.

---

## Testing Integration with Dash

### Local Testing Workflow

Clone dash-react and dash-electron side by side.

**Method 1: Link (recommended)**

```bash
# In dash-electron
npm run link-react      # Builds dash-react and links it
npm run dev
npm run unlink-react    # Back to the published version
```

**Method 2: Local package install**

```bash
# In dash-react
npm run build

# In dash-electron
npm install ../dash-react/package/trops-dash-react.tgz
npm run dev
```

### Verifying Changes

After changing dash-react:

1. Check the component in Storybook, dark and light
2. Link or install it in dash-electron
3. Test in dash Electron app
4. Verify theme system works
5. Check console for errors

---

## Troubleshooting

### Theme Issues

**Problem:** Components not receiving theme

**Solution:** Ensure consuming app imports ThemeContext from dash-react:

```javascript
// CORRECT
import { ThemeContext } from "@trops/dash-react";

// WRONG - creates separate context instance
import { ThemeContext } from "./Context/ThemeContext";
```

### Build Issues

**Problem:** Rollup build fails

**Solutions:**

- Check for syntax errors in source files
- Ensure all imports are valid
- Run `npm run prettify` to fix formatting
- Check rollup.config.js for plugin errors

**Problem:** CSS not updating

**Solution:**

```bash
npm run build:css   # `npm run build` runs this too; `npm run prod` doesn't
```

If components look unstyled in your app, check that it loads `designSystem.css` and sets `data-design="aurora"` on `<html>`.

### Storybook Issues

**Problem:** Components not showing in Storybook

**Solutions:**

- Ensure the `.stories.js` file is under `src/`
- Restart Storybook: `npm run storybook`
- Check browser console for errors

### Package Installation Issues

**Problem:** Can't install @trops/dash-react in consuming app

**Solutions:**

- It's on the public npm registry and needs no token. Remove any `.npmrc` line that points `@trops` at GitHub Packages
- For peer dependency conflicts, use `npm install --legacy-peer-deps` (this repo's `.npmrc` sets it)
- Check that the version exists: `npm view @trops/dash-react versions`

---

## Related Projects

| Repo                                                        | Relationship                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| [**@trops/dash-core**](https://github.com/trops/dash-core)  | Core dashboard framework -- primary consumer of this library |
| [**dash-electron**](https://github.com/trops/dash-electron) | Electron app template built on dash-core + dash-react        |

**Critical:** `@trops/dash-core` MUST import `ThemeContext` from `@trops/dash-react` to avoid dual context issues.

---

## Documentation

- [Storybook](https://trops.github.io/dash-react/) - Every component, live
- [Design Guide](docs/design-guide.html) and [Component Gallery](docs/component-gallery.html) - How Dash screens are built
- [Contributing rules](CLAUDE.md) - The steps every change follows
- [Documentation Index](./docs/INDEX.md) - Component library documentation
- [Product Requirements](./docs/requirements/README.md) - PRDs for component API design and changes

---

## Support

For questions or issues, open a [GitHub issue](https://github.com/trops/dash-react/issues).

## License

[MIT](LICENSE)
