# dash-react — Dashboard UI Component Library

> **THIS FILE IS A PROTOCOL, NOT DOCUMENTATION.**
> Every section marked MANDATORY must be followed in order, without exception.
> If anything is unclear — requirements, file locations, which repo to change —
> **ASK before proceeding. Do not infer. Do not improvise.**

---

## MANDATORY: Before Any Code Changes

These steps are NON-NEGOTIABLE and must happen in this exact order before writing any code:

1. Sync dash-react (this repo):

    ```bash
    git checkout main && git pull origin main
    ```

    **If this checkout is already in use** (on another branch, with changes, or a
    bot or another Claude session is working in it), don't switch it. Work in a new
    git worktree instead, and skip step 4 (the worktree already has its branch):

    ```bash
    git fetch origin main
    git worktree add -b feat/<TICKET-KEY>-<slug> ../$(basename "$PWD")-<TICKET-KEY> origin/main
    cd ../$(basename "$PWD")-<TICKET-KEY> && npm ci
    ```

    `ci.sh` works the same in a worktree (it never checks out `main`).

2. Locate and sync sibling repos:

    ```bash
    REPO_ROOT="$(git rev-parse --show-toplevel)"
    DASH_CORE="$(find "$(dirname "$REPO_ROOT")" -maxdepth 3 -name "package.json" | xargs grep -l '"name": "@trops/dash-core"' 2>/dev/null | head -1 | xargs dirname)"
    DASH_ELECTRON="$(find "$(dirname "$REPO_ROOT")" -maxdepth 3 -name "package.json" | xargs grep -l '"name": "dash-electron"' 2>/dev/null | head -1 | xargs dirname)"
    echo "dash-core:     $DASH_CORE"
    echo "dash-electron: $DASH_ELECTRON"
    ```

    If either is not found, **STOP and ask the user where the repo is cloned.** Do not assume a path.
    If it finds a worktree copy (a folder like `dash-react-DASH-48`), use the plain sibling
    folder (`dash-react`, `dash-electron`, …) instead.

3. Pull latest in each found sibling repo:

    ```bash
    cd "$DASH_CORE" && git pull origin master
    cd "$DASH_ELECTRON" && git pull origin master
    ```

4. Return to this repo and create a feature branch:
    ```bash
    cd "$REPO_ROOT"
    git checkout -b feat/<TICKET-KEY>-<slug>
    ```

**If any pull fails: STOP. Report the exact error. Do not proceed.**

---

## MANDATORY: Design Guide

**Compose, don't invent.** dash-react is a component library: larger UI is
composed from the existing smaller components. Before proposing a new
component, map every part of the screen to an existing one (ListRow, Menu,
Checkbox, Card, SegmentedControl, SearchInput, StatusBadge, Tag, Panel,
SettingsModal, …). Change a component only when it lacks a feature the screen
needs. Add a new component only when a pattern recurs and cannot be composed.
A screen is never "missing" because no single component draws it.

UI work follows [docs/design-guide.html](docs/design-guide.html): components from
dash-react only (add a missing one here first, with a story), Aurora color roles
instead of palette shades in app code, the 4–24px spacing scale, and the review
checklist in dark **and** light before a change is called done. When you add or
change a component, rebuild the live gallery (`npm run build:gallery`) and check
its card in [docs/component-gallery.html](docs/component-gallery.html).

### Numbered variants (DASH-159): pick by emphasis, 1 = loudest

`Button`, `Panel`, `Tag`, `Heading`, `SubHeading`, `Paragraph` and `Caption` come as 1/2/3.
The number steps down in emphasis (theme primary → secondary → tertiary color family, smaller
defaults); the props are the same. Never add a `4`; never restyle a `2` into a `1`. Full table:
[docs/design-guide.html#variants](docs/design-guide.html#variants).

| Use                   | For                                                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`              | The one main action of a pane (Save, Create). At most one per pane.                                                                                             |
| `Button2`             | Other actions beside it (Cancel, Back, Edit).                                                                                                                   |
| `Button3`             | Quiet/repeated actions: row actions, toolbars, "Show more". Icon-only: `ButtonIcon3`.                                                                           |
| `Panel`               | The main surface: screen, modal body, widget card (`p-6`, `h-full`, has `brand`). Default.                                                                      |
| `Panel2`              | A section inside a screen or Panel (`p-4`, content height).                                                                                                     |
| `Panel3`              | A small box nested in a panel: menu section, details column (`p-2`).                                                                                            |
| `Tag`                 | The default label chip: status, category, provider (`text-sm`).                                                                                                 |
| `Tag2`                | A toggling filter chip: the only Tag with `active` (`text-xs`).                                                                                                 |
| `Tag3`                | Small inline chips in dense lists (`text-xs`, tighter).                                                                                                         |
| `Heading` / `2` / `3` | Display titles only: splash (5xl) / full-screen flow step (4xl) / big modal or empty result (3xl). Pane and section titles use `SubHeading3` or a panel header. |

Use a Panel's own parts (`Panel2.Body` inside `Panel2`). In Aurora all three Panels render the
same glass card; the number changes padding and height.

---

## MANDATORY: PRD Gate

Before writing any code for a feature:

1. Run:
    ```bash
    ls docs/requirements/prd/
    ```
2. If a relevant PRD exists, read it fully before proceeding.
3. For framework features, also check dash-core PRDs by discovering dash-core using the repo discovery protocol above.
4. Confirm to the user: "Read PRD: `<filename>`" or "No relevant PRD found."
5. Do not start implementation until this confirmation is given.

---

## MANDATORY: PRD Management

When implementing a new feature or significant enhancement:

1. **Check for existing PRD:** Check `docs/requirements/prd/` in this repo. For framework
   features, also check dash-core's `docs/requirements/prd/`.
2. **If a PRD exists:** Read it fully. Update its status, acceptance criteria, and implementation
   notes to reflect the current work. Do not create a duplicate.
3. **If no PRD exists:** Create one manually from the template at `docs/requirements/PRD-TEMPLATE.md`.
   At minimum, fill in: Executive Summary, Problem Statement, and User Stories with acceptance criteria.
4. **After implementation:** Update the PRD with implementation notes, lessons learned,
   and correct status (Draft -> In Progress -> Implemented).

Bug fixes and single-file changes do not require a PRD.
Cross-repo features: the PRD lives in the repo that owns the primary implementation.

### Documentation Hierarchy

```
PRDs (requirements) -> Architecture Docs (design) -> Implementation Guides (code)
```

**PRDs answer:**

- **Why** are we building this component? (Consumer needs, design goals)
- **Who** is it for? (Library consumers, use cases)
- **What** defines success? (API design criteria, adoption metrics)
- **When** should it be prioritized? (Implementation phases)

**Technical docs answer:**

- **How** is it built? (Implementation patterns, code structure)
- **Where** is the code? (Source file locations)
- **What** are the APIs? (Component props, hooks, utilities)

### Creating New PRDs (Library Context)

PRDs for dash-react focus on component API design and consumer needs:

- Component families (e.g., new Chart components)
- Theme system enhancements
- Breaking API changes requiring migration

See [docs/requirements/README.md](docs/requirements/README.md) for:

- When to create library PRDs
- Library-specific PRD considerations
- API design goals and success metrics

**Note:** For application-level PRDs (features in Dash app), see the [dash-electron project requirements](../../dash-electron/dash-electron/docs/requirements/).

---

## MANDATORY: Development Phases

These four phases are sequential and cannot be skipped, combined, or reordered.

### Phase 1 — PLAN

1. State the task in one sentence.
2. List every file that will be created or modified.
3. List any dependencies that will be added.
4. Identify risks, ambiguities, or cross-repo implications.
5. Explicitly state whether this change has downstream effects on dash-core or dash-electron.
6. **Wait for explicit user approval before writing a single line of code.**
   Acceptable approvals: "proceed", "looks good", "go ahead".
   Silence is NOT approval.

### Phase 2 — IMPLEMENT

1. Make only the changes listed in the approved plan.
2. Do not refactor, rename, or "improve" anything outside the plan.
3. Do not add dependencies not listed in the plan.
4. Run Prettier when done:
    ```bash
    npm run prettify
    ```
5. Fix any Prettier errors before proceeding.
6. Stage any new (untracked) files created in this phase before proceeding to Phase 3:
    ```bash
    git add <each new file explicitly by path>
    ```

### Phase 3 — VALIDATE

1. Run the full CI validation:
    ```bash
    npm run ci
    ```
2. If it fails, fix the errors and re-run. Do not proceed with a failing build.
3. Do not mark this phase complete until `npm run ci` exits cleanly.
4. Verify build output files exist:
    ```bash
    ls dist/index.js dist/tailwind.css
    ```
    If any file is missing, the build silently failed — treat this as a CI failure.
5. **If you cannot make CI pass: STOP. Report the exact output. Do not proceed.**

### Phase 4 — RELEASE

1. Use the CI script — **this is the only approved release path**:
    ```bash
    npm run ci:release -- -m "type(scope): description"
    ```
2. Do not manually construct `git commit`, `git push`, `git tag`, or `gh pr` commands.
   Manual git commands outside of `ci.sh` are not permitted.
3. It ends with `Release complete: v<version> (<commit>)`. Confirm that line to the user.
4. **If it stops partway** (a failed push, a merge conflict, a closed laptop): fix the cause
   and run the **same command again** on the same branch. It resumes from where it stopped.
   Never finish a release with hand-made git commands.

---

## MANDATORY: Cross-Repo Changes

dash-react is a peer dependency of dash-core and consumed by dash-electron. Changes here
have downstream consequences. The mandatory order is:

1. Sync ALL repos first (see Mandatory Pre-Work above).
2. Make and validate changes in dash-react **first**.
3. Run `npm run ci` in dash-react and confirm it passes.
4. If the change affects dash-core, apply and validate those changes next.
5. Only then update dash-electron to consume the new version.
6. Never modify dash-core or dash-electron to work around a missing dash-react change — fix it at the source.

---

## NON-NEGOTIABLE RULES

- **Never skip a phase.** Even if the task "seems simple."
- **Never combine phases.** Do not implement and validate in the same step.
- **Never push directly to main.** Always use feature branches and PRs via `ci:release`.
- **Never use `git push --force` or `git reset --hard`.**
- **Never use `git add .` or `git add -A`.** Stage only the files changed in Phase 2.
- **When in doubt, ask.** Do not infer requirements. Do not improvise solutions.
- **If a command fails, stop.** Report the exact error output. Do not attempt workarounds.

---

## ci.sh — The Only Approved Release Path

The `scripts/ci.sh` script handles the full pipeline: Node 20 via nvm, a Prettier
**check** (it never rewrites files; run `npm run prettify` when it fails), ESLint against
its baseline (`npm run lint`), Jest (`npm test`),
Rollup build plus `npm run copy` into `dist/`, output verification, package creation, commit,
version bump, push, PR, merge, tag, and cleanup.

`dist/` is **not tracked** (DASH-155). It is built by `ci.sh`, by `npm run build`/`prod`, and
by `release-package.yml` (`clean-dist`, `roll`, `copy`, then `npm publish` from the repo root;
`files: ["dist"]` decides what ships). dash-core and dash-electron get it from npm, or from
`dash-electron`'s `link-react`, which runs `npm run build` first. Never commit `dist/`.

```bash
# Validate only
npm run ci

# Validate + commit + version bump
npm run ci:commit -- -m "Your commit message"

# Above + push branch
npm run ci:push -- -m "Your commit message"

# Above + create PR
npm run ci:pr -- -m "Your commit message"

# Above + merge PR + tag + cleanup
npm run ci:release -- -m "Your commit message"
```

Each flag is cumulative. `--release` runs all prior steps automatically.

### What the release commits (DASH-163)

The commit step commits exactly the tracked files changed (or staged) before validation
ran; never `git add -u`. A brand-new file must be `git add`ed first or it's left out. If
validation (or anything else) changed another tracked file, it stops, commits nothing, and
names the file: undo it with `git checkout HEAD -- <file>`. `package-lock.json` is committed
only when a dependency in package.json changed on the branch (or only its version moved);
`RELEASE_ALLOW_LOCKFILE=1` overrides that (a person's call, not a bot's).

### Resuming and rerunning (DASH-48)

The git half of `ci.sh` is `scripts/release.js` (tested by `scripts/release.test.js`).
It is resumable and safe to run again:

- `npm run ci:pr -- -m "..."` now, `npm run ci:release -- -m "..."` later on the same
  branch: the second run finds nothing new to commit, keeps the version already bumped,
  and merges, tags and cleans up. Use the same message.
- The version is bumped **once per branch** (past `main`'s), not on every run.
- The tag goes on the PR's **merge commit**. A tag that already exists there counts as done;
  one on another commit stops the release.
- A PR that is already merged (say, on GitHub) skips straight to tagging.
- It never checks out `main` if another worktree has it; it ends detached on the merge
  commit instead. A second run after success changes nothing.
- No changes and no PR on the branch → it stops with "Nothing to release".

**PR CI:** every pull request runs `.github/workflows/pr-ci.yml` (the validation part of
`ci.sh` on GitHub; `ci.sh` skips nvm when `GITHUB_ACTIONS` is set). `ci:release` **waits
for it** before merging (up to 30 minutes) and stops, with nothing merged, if a check fails
or the PR has no checks. Fix, push, and run the same command again.

**Changing `.github/workflows/`** needs the `workflow` scope on the `gh` login, or the push
is refused. The user adds it once with `gh auth refresh -h github.com -s workflow`
(a browser sign-in: it's theirs to do).

**Getting it into dash-electron:** after the publish, dash-electron's `bump-deps`
workflow opens a PR `chore(deps): take @trops/dash-react X` on its own (every 15 minutes, or at
once when `DASH_BOT_TOKEN` is set here, which lets `release-package.yml` notify it).
Release that PR in dash-electron like any other; don't bump the version there by hand.

---

## ThemeContext Import Rule

**ThemeContext** must ALWAYS be imported from `@trops/dash-react`, never from a local file.
Importing from a local file creates a duplicate React context instance that won't receive
theme updates from consuming applications.

```javascript
// CORRECT — consuming apps import from the package
import { ThemeContext } from "@trops/dash-react";

// WRONG — creates separate context
import { ThemeContext } from "./Context/ThemeContext";
```

---

### Visual Inspection

When changes affect rendered UI, validate visually using Storybook:

```bash
npm run storybook
```

Verify components render correctly with proper theming, interactive states, and no console errors.

---

## Code Style

- **Formatting:** Prettier (`.prettierrc`), 4-space indentation. `ci.sh` only checks; `npm run prettify` fixes.
- **Lint (DASH-159):** ESLint with `react` and `react-hooks` (`.eslintrc.json`), run by `ci.sh` as
  `npm run lint` over `src/`. Problems already in `scripts/eslint-baseline.json` (22 when it was made) are
  allowed; any new one fails. Fix it, or disable one line with a reason
  (`// eslint-disable-next-line <rule> -- <why>`). Never raise the baseline to pass. After fixing old
  problems, `npm run lint -- --update` lowers it.
- **The baseline only goes down (DASH-189):** `npm run lint -- --update` refuses to write a count that
  rose (or a new file/rule) and lists them. `--allow-raise` exists for a person who has decided to;
  bots and the Code Factory never pass it. `ci.sh` also fails when the committed baseline has a count
  above `origin/main`'s (`npm run lint -- --check-base origin/main`; GitHub CI fetches main first), so the
  factory doesn't need its own baseline check: this repo's CI covers it.
- **Never-baseline rules:** `NEVER_BASELINE` in `scripts/lint.js` (`react-hooks/rules-of-hooks`) fails on
  any occurrence, whatever the baseline says. The occurrences that were already there are in
  `GRANDFATHERED` and may only go down; DASH-162 fixes the last two (`Panel.js`, `ThemePreviewBanner.js`).
  When you fix one, remove it from `GRANDFATHERED` and run `npm run lint -- --update`.
- **Accessibility (DASH-195):** `ci.sh` runs `npm run check:a11y`: a static Storybook build served by
  `http-server` (no dev server), then axe on every story in both the dark and the light frame
  (`.storybook/test-runner.js`). It fails on text contrast below WCAG AA (`color-contrast`), missing names on
  buttons and inputs (`button-name`, `input-button-name`, `label`, `select-name`) and `heading-order`. Failures
  that were already there are in `scripts/a11y-baseline.json` (a count per story, mode and rule). Any new one
  fails. A story that throws on render fails the check too (DASH-219), named with its error, from the smoke
  tests' report (`__a11y__/report.json`); there is no known-broken list, and the Algolia stories render offline
  through `MockAlgolia` (`src/Mock`). Fix it; never raise the baseline. After fixing old ones,
  run `npm run check:a11y`, then `npm run a11y -- --update` to lower it. The baseline only goes down, like the
  ESLint one: `--update` refuses a rise, `ci.sh` fails when it rose vs `origin/main`, and **`--allow-raise` is
  for a person, never for a bot or the Code Factory.** The browser comes from `npm run install:browser` (once).
  `src/A11yFixtures/ContrastFixture.stories.js` is dark text on a dark surface and must fail:
  `npm run check:a11y:fixture` exits 1 and `ci.sh` requires it (as it does `BrokenFixture.stories.js`, which
  throws on render), so the check can't quietly stop working. Fixture
  stories (ids `a11y-fixtures-…`) are never baselined. Results are written to `__a11y__/` (not tracked).
- **Components:** PascalCase (`Panel.js`)
- **Utilities:** camelCase (`colors.js`)
- **Constants:** SCREAMING_SNAKE_CASE (`PANEL_HEADER`)
- **Contexts:** PascalCase with suffix (`ThemeContext.js`)

---

## Reference

For architecture, component reference, theme system, build process, and troubleshooting,
see [README.md](README.md).
