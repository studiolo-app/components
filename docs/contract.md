# The contract of the components

This page is the contract every component of this repository keeps, and every consumer can rely on. It says what a
component is, how a theme reaches it, how it is named, and how it is checked. It does not say how a component is built
inside: that is each component's own page (`docs/components/`), written before its code.

Status: **a contract and a first set of thirteen components and four layout primitives** (`src/`). What is tagged **[decided]** the owner took; **[proposal]** is for the owner to confirm;
**[measured]** was run, with where.

## What this is for

Workspace and every application that uses it draw the same small set of interface pieces: a button, a field, a card, a
tab strip. Written once in each screen they drift (the first consumer's frame wrote its card eight times, in four
different ways), a theme does not reach all of them, and an application on Workspace has to write them again. This
repository holds them once.

The owner's four requirements, in this order of weight when they pull apart:

1. **Dependency-free.** Nothing to install to use a component: no runtime, no framework, no build step on the consumer's
   side. Plain ES modules and CSS.
2. **Lightweight.** As few bytes and as little work as the component needs. A browser feature that does the job is
   used instead of code.
3. **Barebone.** A component has what its element needs and nothing more. No option exists for a case nobody has.
4. **Themeable.** A theme changes a component only through tokens, so one theme reaches every component.

## What it is not

- **Not a security boundary.** How the code of a third party's widget runs is a different question, open, kept in
  Workspace's [web frame page](https://github.com/work-a-space/workspace/blob/main/docs/web-frame.md#open-how-the-code-of-a-third-partys-widget-runs). Nothing here
  assumes an answer. A component behaves the same wherever it is drawn.
- **Not the shell.** The bar, the picker, the panels and the grid of a page are the frame's. This repository holds
  the leaf pieces the frame and an application's widgets are made of.
- **Not charts, data widgets or icon sets.** A chart engine is a part installed apart (Workspace's decision on the kit);
  the kinds of widget read data and are the frame's.
- **Not the words.** A component holds no text. Every string a person can read, including a close button's name, is
  given by the caller, so the component fits any language and any application.

## The rules

**[decided] 1. A native element first.** A button is a `<button>`, a modal a `<dialog>`, a menu a `popover`, a tick box
an `<input type="checkbox">`. The browser gives the keyboard, the focus, `Escape` and the light dismissal; a component
adds only what the element lacks. A library that does again what the browser does is not used.

**[decided] 2. The ordinary DOM, no Shadow DOM.** A component is elements in the page, styled by one stylesheet. This keeps
labels, `aria-*` references, forms, password managers and the global accessibility rules of the host working, and lets
a theme or a widget reach any documented part. Shadow DOM is not a security boundary and is not used to hide anything.

**[decided] 3. No CSS from outside, no Tailwind for others.** The library gives a closed vocabulary, already compiled:
the components, a few layout primitives (section "Layout") and the tokens. A consumer, and a widget a third party writes
later, needs no stylesheet of its own. Tailwind builds its classes from the sources it scans when the application is built, so
the classes of something installed afterwards would not exist; it stays a tool of one application's own code, and the
library is plain CSS. What a widget needs and the vocabulary lacks becomes a component or a variant here, with the
owner's approval, never a copy in the widget.

**[decided] 4. A theme is data.** A theme is a set of token values and a choice among the treatments a component ships;
it carries no CSS.

**[decided] 5. One way to consume.** A component is a CSS file and a function that returns real elements. Custom elements
(`<ws-tabs>`) are not part of this contract; they can be added later if an application that writes HTML on its server needs
them.

**[decided] 6. The theme reaches a component only as inherited custom properties.** The CSS of a component contains
no selector on an ancestor (`html[data-x] …`) and no `:host-context`. A host that sets a trait on the page maps it to
tokens in its own layer; the component reads tokens. So the library works wherever it is placed, in the page, in an
isolated container or in another host, without being rewritten.

**[decided] 7. A component inherits what inheritance gives.** It never sets `line-height`, `letter-spacing`,
`word-spacing` or the size of the root, so the person's text and spacing preferences reach it by themselves. One
exception: capitals are spaced (`letter-spacing: var(--ws-tracking)`), only from a token, so a theme or a readable mode
sets it to 0; the eyebrow's `text-transform` is the token `case` (`none` for a script with no capitals). It writes no
colour of its own (a colour is a token) and no length in `px`, which does not follow the person's text size; its own
spacing is in `em` or `rem`, and a line, a radius and a gap come from tokens.

**[decided] 8. State is native or ARIA; a variant is a `data-` attribute.** `[open]`, `:disabled`, `aria-selected`,
`aria-current`, `aria-expanded`, `aria-checked` say a state, and the CSS reads them, so state and what a screen reader
hears cannot differ. A class is never a state. A variant is `data-kind`, `data-size`, `data-shape`, from a closed list
on the component's page.

**[decided] 9. No global state and no window listener.** A component that opens something uses the browser's own
dismissal (`popover`, `dialog`). It leaves nothing behind when its element is removed.

**[decided] 10a. Minimal in code.** A component is as little code as does its job. A feature is not added for a case
nobody has: a variant, an option or a token enters when the first consumer uses it, and the count of its uses is the
reason. A line that can be removed with the checks still passing is removed. The weight in lines and bytes is checked like
any other budget.

**[decided] 10. Text is text.** A factory sets text as text, never as markup. There is no way to hand it HTML.

## Names

- A component is a class `ws-<component>`; a part is `ws-<component>__<part>`; both are documented and stable. Anything
  else inside a component is private, and a theme or widget must not depend on it.
- A custom property is `--ws-<name>`; one that only a component reads is `--ws-<component>-<name>`.
- A factory is the component's name as a function (`button`, `dialog`), in `src/<component>.js`; its stylesheet is
  `src/<component>.css`. What several components share is in `src/base.css`.

## Cascade layers

The library declares `@layer ws.tokens, ws.base, ws.layout, ws.components;` and puts every rule in one of them. A consumer
imports it before its own layers, so a rule of the consumer wins over a component without raising specificity, and an
application with no layers wins as well. Defaults of the tokens are set on `:where(:root, :host)`, so they work on the page and
inside a container that adopts the sheet, and any theme overrides them with no specificity fight.

**[decided] `base.css` is the `ws.base` layer.** A declaration that several components share (a control's `font: inherit`, the
bare button, the radius of a control, the pill, the panel's surface and line, `box-sizing`, `margin: 0`) is written once there,
in a rule that lists the components. Every component needs it, loaded after `tokens.css`; the head comment of each says so. A
component's own rule is in a later layer, so it wins over the base and a variant never fights it (a variant of a component
that the base also styles is written in the component, not in the base). Adding a component means adding it to the lists it
belongs to.

**[measured]** here, by `gzip -9` of the files as they were (commit `e94e14f`) and as they are, comments included: the CSS of the
eleven components, concatenated, 3,527 B before and 3,738 B after (`base.css` and its notes added); the code alone, without
comments, 7,556 B raw before and 7,312 B after, 1,830 B gzip before and 1,877 B after. So the base does not make the library
smaller once it is compressed, since gzip already folds the repeated declarations; the reason for it is one place to fix and one
place a new component looks first.

**[measured]** that it changes nothing drawn, in Chrome 158: the gallery at `e94e14f` and as it is, in two frames of one size.
The computed styles of its 183 `.ws-*` elements are the same, except the random anchor names and the width of the button whose
label was renamed. Opened, the dialog, the wide dialog, the toasts, the menu and the sheet (every child included) differ only in
`text-align: left` becoming `start`, which draws the same on a left-to-right page. Outlines (focus, hover) were left out of the
comparison, and Firefox and Safari were not tried.

## Tokens

[proposal] The tokens come from what the first consumer's frame sets today, renamed to one prefix; the rename is a step of
its adoption, listed in `TODO.md`. An application's own colour roles (a gain, a loss) are the application's and are not
here.

| Group | Tokens |
|---|---|
| Surfaces and ink | `ground`, `surface`, `raised`, `ink`, `muted`, `faint`, `rule` |
| Accent and state | `accent`, `on-accent`, `attention`, `positive` (built; no component reads it yet, it is there for a host's theme, which asked for it by name), `neutral`, `secondary` |
| Shape | `radius` (a control uses 0.6 of it), `line`, `gap` (built, the layout primitives read it), `pad`, `icon-stroke` |
| Type | `font`, `display`, `tracking` (spacing of capitals), `case` (the eyebrow's capitals: `uppercase` or `none`, **[decided]**, built), `title-weight`, `title-tracking`, `title-scale`, `accent-style`, `figure-weight` |
| Motion | `motion`: 1 or 0; every duration is `calc(var(--ws-motion) * N)`, so 0 stops motion and a keyframe animation with it (built; `skeleton` reads it) |
| Focus | `focus-color`, `focus-width`, `focus-offset`, `focus-halo` (built, drawn by `base.css`: the halo is the width of a ring in the ground colour around the outline, 0 by default; `focus-color` has no default, the ring is the accent where it is drawn) |
| Layer | `scrim` (the colour behind a modal) |

A default that is another token (`--ws-focus-color: var(--ws-accent)`) is not written in `tokens.css`, because a custom property
that holds a `var()` is resolved where it is declared, on the page, so a theme set on one part of the page would not reach it.
**[measured]** in Chrome 158: the gallery's dark section kept the light accent in the ring until the default became a fallback in
the rule that draws it (`var(--ws-focus-color, var(--ws-accent))`).

A treatment is a variant of a component that a theme chooses by name: a card can be "flat", "filled", "outline",
"offset" or "lifted", with an accent edge on one side. It is a `data-` attribute on the card itself (`data-treatment`,
`data-edge`), a rule of the card's own CSS and not a token; the host reads the theme and writes the attribute, so the card
knows no theme. The treatments are not in the card yet: they come with the first theme set (`TODO.md`), where the owner
settles which ones exist. A treatment that needs a shadow takes its colour from a token (`--ws-shadow`), never a literal.

Every value of a theme is a plain string or number, so a theme can be sent as a map to wherever the components are drawn.

## Layout

[proposal] Four primitives, so that nothing needs a utility class: `ws-stack` (a column), `ws-row` (a line),
`ws-cluster` (a line that wraps) and `ws-grid` (columns that fit). Their space is `data-gap` (`none`, `tight`,
`normal`, `wide`: 0, 0.5, 1 and 2 times `gap`), their alignment `data-align`, and a grid's column width `data-min`
(`narrow`, `normal`, `wide`). A piece of layout nobody listed is a request to the owner.

Built in `src/layout.css` (the `ws.layout` layer). What the contract did not say, and the owner is to confirm: `data-align` is
`start`, `center`, `end` or `stretch` on a stack, a row and a cluster (not on a grid), a row and a cluster are centred and a stack
stretched unless told, `data-gap="normal"` is the default and has no rule, and a grid's narrowest column is 10, 16 or 24rem.
**[measured]** in Chrome 158: the gaps (8, 16 and 32 px for `tight`, default and `wide` on a 16 px gap), the alignment and the
wrapping are as written, and the whole gallery at 360 px wide has no sideways scroll.

## The first set

[proposal] What the census of the first consumer found written again and again, plus what a widget needs to be built
without CSS of its own. There is no separate design stage and no page for each piece: a component is specified by the
comment at the head of its CSS file (the markup, its parts, variants, states, tokens and keyboard, a few lines), so the
description and the code cannot drift apart. The look is the first consumer's today, reproduced through tokens; the gallery
is how it is seen. The owner approves the comment and the code together.

| Pieces | Base |
|---|---|
| button, link, eyebrow (the small heading), chip, avatar, card, skeleton, empty state | one element and CSS; no JavaScript |
| field (label, control, hint, error), text input, select, textarea, check, radio | native controls and CSS |
| tabs, menu, dialog, toast and notice | native `popover` and `dialog`, and a few lines of arrow-key handling |
| the four layout primitives | CSS |

## Accessibility

- The keyboard follows the ARIA Authoring Practices pattern of the piece (tabs, menu, dialog).
- A target is at least 24 CSS pixels, with the hit area enlarged by padding where the drawing is smaller.
- Focus is drawn by `base.css` from the focus tokens, so the person's strong ring is one token change. **[measured]** in Chrome 158,
  with a real Tab key and then script focus, on a button, a link, a field, a box and a tab: a 2 px ring offset 2 px in the accent,
  which a theme on a part of the page changes; the gallery's `sharp` section sets the strong values (3 px, offset 3 px, a 3 px
  halo, in the ink) and the computed styles are those. The reach of a ring (width plus offset) must fit the padding of a parent
  that clips: the menu's is .375rem and the strong ring's reach is 6 px, so a larger offset would be cut. A dialog's body has no
  padding at its top, so a control at its top edge would be cut: not measured, since the gallery's dialog has none there.
- Contrast is a property of a theme, not of a component: the gallery measures every theme's pairs and fails the one
  that does not pass.
- Motion goes through `--ws-motion`; nothing moves when it is 0. **[measured]** in Chrome 158 on the skeleton, the only thing that
  moves: 1 gives `animation-duration: 1.5s` and a running animation, 0 gives `0s` and none.
- **Right to left.** A component uses the logical side (`text-align: start`, never `left`), and `tabs` reverses its arrow keys
  when the computed `direction` is `rtl`. **[decided]** the menu's variant is `data-align="start"` (it was `left`;
  the library has no published version and no consumer yet, so the rename costs nothing). The menu is placed with `position-area:
  self-block-end span-self-inline-start` (`span-self-inline-end` for `start`), so it ends where its trigger ends in the
  menu's own direction. **[measured]** in Chrome 158 on the gallery's right-to-left section (a `dir="rtl"` section in a
  left-to-right page): the menu's edge lines up with the trigger's, mirrored from the left-to-right case, and the tabs' arrow
  keys follow the visual order. The non-`self` logical keywords (`block-end span-inline-start`) were also tried: they mirror only
  when the root is right-to-left, because a popover is placed against the page, which is why the `self-` form is used. Not
  seen in Firefox or Safari.

## Browsers

**[decided] A feature may be used when MDN shows it as Baseline newly available or widely available.** No polyfill and
no fallback is written for a browser older than that. One kind of exception is allowed, a feature whose absence changes only how
a thing looks and not how it works; it is listed in this section. What MDN's pages showed on 2026-11-23, read by a subagent from the
badge at the top of each page (the compatibility tables were not in the text it could read, so no engine or version is
stated here), for what `src/` uses:

| Feature | MDN badge |
|---|---|
| `@layer`, `<dialog>` and `showModal()` | widely available (March 2022) |
| `translate`, `:where()`, `env()` | widely available (August 2022, January 2021, January 2020) |
| `color-mix()` | widely available (May 2023) |
| `:popover-open`, `popoverTargetElement` | widely available (April 2024) |
| Popover API (`popover`) | newly available (January 2025) |
| `anchor-name`, `position-area`, `position-try-fallbacks` | newly available (January 2026) |
| `accent-color` (`check.css`) | **limited availability**: the page says it does not work in some of the most widely used browsers |
| `closedby` (`menu.js`, the sheet) | **limited availability** (MDN page `HTMLDialogElement/closedBy`; the page names no browser) |
| `self-block-end`, `span-self-inline-start` (`menu.css`) | in the formal syntax of the `position-area` page, newly available (January 2026) |
| `dvh` | not determined: the `<length>` page has a badge for `<length>` only (widely available, July 2015) and no separate one for `dvh` |
| `position-anchor` | not looked up |

**[decided] The exception is `accent-color`**: a browser without it draws the native control in its own colour, and it works.
`closedby` is the other feature below the threshold and is not an exception, because without it a phone has no way to close the
sheet by a click outside. In Chrome 158 a real click outside closed the sheet; MDN's badge says other browsers lack it, and
none was tried. So the caller gives a close: `sheet(items, { label, close })` puts the caller's button in a footer, and
`dialog(children, { close })` makes any button of the caller's close the dialog on click (the library holds no text, so the button
and its name are the caller's). **[measured]** in Chrome 158 with `closedby` taken off the sheet: a click outside left it open
and the button closed it; the dialog's own close button closes it and runs `onclose`. Not tried: Firefox, Safari, and where focus
goes after a sheet that a person opened with a real click is closed. The toast has no close part yet (`TODO.md`).
Our own sightings are narrower than MDN's badges: anchor positioning and `closedby` were seen working in Chrome 158 only.

## How it is checked

A component is not accepted until each of these runs and passes:

- **Weight.** The lines and the gzip size of each component's CSS and JavaScript, and of the whole, against the budget
  (section "Budgets"). The test fails over budget.
- **No literal.** In a component's CSS: no colour that is not a token, no `px`, no font family that is not a token, no
  `line-height`, `word-spacing` or a `letter-spacing` that is not a token, no selector that does not start with a `ws-` class (so none on an
  ancestor), no nested rule, nothing outside `@layer ws`. In its script: no import that is not a relative file, no
  markup made from text, no listener on the window or the document. The literals live in `tokens.css`, which holds
  nothing but `--ws-` properties.
- **Repetition.** A declaration (`property: value`) that is in `N` component files or more must move to `base.css`; `N` is
  `duplicates.files` in `budgets.json`, **[decided]** 8; `npm run check -- --duplicates` lists what is repeated in two files or
  more. Some repetition is the same word and not the same thing (`color: var(--ws-ink)`, `align-items: center`, which is in 6 to 7
  files), so the limit starts high and is lowered as the base takes what is shared.
- **What these checks do not see.** They read the text of the files. A colour written as an unusual name, a text
  written into a script and a theme that a component ignores are caught only by the gallery, which is not built yet.
- **A gallery in a real browser.** Every component, in every variant and state, under every theme the repository ships and
  every one of the person's preferences (text size, spacing, contrast, focus, motion). It fails on a console error, a
  sideways scroll, a target under 24 px or a contrast that fails.
- **The same in a container.** The gallery also draws each component inside an isolated container that adopts the sheet
  and receives the tokens as a map; the computed styles must match the page's. This keeps rule 6 true.
- **Keyboard.** Each interactive component is driven by key presses only, in the browser.

## Budgets

The figures live in `budgets.json`, for each file (`button.css`: lines and gzip bytes) and for the whole (`total`); a
file with no budget fails. `npm run check` reads it. Lines are lines of code, without blank lines or comments; the size is
the file as it is shipped, comments included, so a component's head comment is kept short.

**[decided]** The rule that sets a figure: lines as measured, gzip bytes of the file as it is shipped (comments included, since a
consumer has no build to remove them), rounded up to the next 50, the total the same. A component does not grow past its figure
without the owner raising it, which is how "minimal" is kept. A reference, **[measured]** here: the first consumer's `dom.js` (button, tick, tabs,
menu, sheet, dialog, notice, toast and icons) is 7.0 kB gzip as JavaScript (`gzip -9` of the file as it stands), without the
stylesheet its classes need; Lit alone is 6.0 kB and a headless dialog of one popular library 20.9 kB (esbuild, minified,
gzip -9, each on its own). The library is to be lighter than the first, and it uses neither of the others.

**[decided]** `base.css` is 12 lines and 450 B, by the same rule, and the total is 8,900 B (the files weigh 8,872 B as they are).

## Versions

The documented anatomy (parts, variants, states, tokens) is the public interface. Adding to it is a minor version;
renaming or removing a token, a part or a variant is a major one. Everything else may change in any version.

## What is open

- The budgets (above).
- Whether a date field and a toast the owner has built elsewhere match this contract; if so they are taken in, not rewritten.
- The fallback where CSS anchor positioning is missing: the menu places itself with it (`position-area`); MDN's badge says newly available (January 2026), and we saw it working in Chrome 158 only, not in Firefox or Safari.
- The right-to-left item still open (section "Accessibility"): the menu's placement.
- Whether `closedby` on a dialog can be relied on: the sheet uses `closedby="any"` for a click outside; seen working in Chrome 158 only.
- The treatments a theme may choose, beyond a card's five.
- The name of the package and the licence (Workspace's `TODO.md`, Next 3).
- How the first consumer adopts it (`TODO.md`).
