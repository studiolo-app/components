# The contract of the components

This page is the contract every component of this repository keeps, and every consumer can rely on. It says what a
component is, how a theme reaches it, how it is named, and how it is checked. It does not say how a component is built
inside: that is each component's own page (`docs/components/`), written before its code.

Status: **a contract, no code.** What is tagged **[decided]** the owner took; **[proposal]** is for the owner to confirm;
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

**[proposal] 6. The theme reaches a component only as inherited custom properties.** The CSS of a component contains
no selector on an ancestor (`html[data-x] …`) and no `:host-context`. A host that sets a trait on the page maps it to
tokens in its own layer; the component reads tokens. So the library works wherever it is placed, in the page, in an
isolated container or in another host, without being rewritten.

**[proposal] 7. A component inherits what inheritance gives.** It never sets `line-height`, `letter-spacing`,
`word-spacing` or the size of the root, so the person's text and spacing preferences reach it by themselves. One
exception: capitals are spaced (`letter-spacing: var(--ws-tracking)`), only from a token, so a theme or a readable mode
sets it to 0. It writes no
colour of its own (a colour is a token) and no length in `px`, which does not follow the person's text size; its own
spacing is in `em` or `rem`, and a line, a radius and a gap come from tokens.

**[proposal] 8. State is native or ARIA; a variant is a `data-` attribute.** `[open]`, `:disabled`, `aria-selected`,
`aria-current`, `aria-expanded`, `aria-checked` say a state, and the CSS reads them, so state and what a screen reader
hears cannot differ. A class is never a state. A variant is `data-kind`, `data-size`, `data-shape`, from a closed list
on the component's page.

**[proposal] 9. No global state and no window listener.** A component that opens something uses the browser's own
dismissal (`popover`, `dialog`). It leaves nothing behind when its element is removed.

**[proposal] 10a. Minimal in code.** A component is as little code as does its job. A feature is not added for a case
nobody has: a variant, an option or a token enters when the first consumer uses it, and the count of its uses is the
reason. A line that can be removed with the checks still passing is removed. The weight in lines and bytes is checked like
any other budget.

**[proposal] 10. Text is text.** A factory sets text as text, never as markup. There is no way to hand it HTML.

## Names

- A component is a class `ws-<component>`; a part is `ws-<component>__<part>`; both are documented and stable. Anything
  else inside a component is private, and a theme or widget must not depend on it.
- A custom property is `--ws-<name>`; one that only a component reads is `--ws-<component>-<name>`.
- A factory is the component's name as a function (`button`, `dialog`), in `src/<component>.js`; its stylesheet is
  `src/<component>.css`.

## Cascade layers

The library declares `@layer ws.tokens, ws.base, ws.layout, ws.components;` and puts every rule in one of them. A consumer
imports it before its own layers, so a rule of the consumer wins over a component without raising specificity, and an
application with no layers wins as well. Defaults of the tokens are set on `:where(:root, :host)`, so they work on the page and
inside a container that adopts the sheet, and any theme overrides them with no specificity fight.

## Tokens

[proposal] The tokens come from what the first consumer's frame sets today, renamed to one prefix; the rename is a step of
its adoption, listed in `TODO.md`. An application's own colour roles (a gain, a loss) are the application's and are not
here.

| Group | Tokens |
|---|---|
| Surfaces and ink | `ground`, `surface`, `raised`, `ink`, `muted`, `faint`, `rule` |
| Accent and state | `accent`, `on-accent`, `attention`, `positive`, `neutral`, `secondary` |
| Shape | `radius` (a control uses 0.6 of it), `line`, `gap`, `pad`, `icon-stroke` |
| Type | `font`, `display`, `tracking` (spacing of capitals), `title-weight`, `title-tracking`, `title-scale`, `accent-style`, `figure-weight` |
| Motion | `motion`: 1 or 0; every duration is `calc(var(--ws-motion) * N)`, so 0 stops motion and a keyframe animation with it |
| Focus | `focus-color`, `focus-width`, `focus-offset`, `focus-halo` |
| Layer | `scrim` (the colour behind a modal) |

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
- Focus is drawn from the focus tokens, so the person's strong ring is one token change.
- Contrast is a property of a theme, not of a component: the gallery measures every theme's pairs and fails the one
  that does not pass.
- Motion goes through `--ws-motion`; nothing moves when it is 0.

## How it is checked

A component is not accepted until each of these runs and passes:

- **Weight.** The lines and the gzip size of each component's CSS and JavaScript, and of the whole, against the budget
  (section "Budgets"). The test fails over budget.
- **No literal.** In a component's CSS: no colour that is not a token, no `px`, no font family that is not a token, no
  `line-height`, `word-spacing` or a `letter-spacing` that is not a token, no selector that does not start with a `ws-` class (so none on an
  ancestor), no nested rule, nothing outside `@layer ws`. In its script: no import that is not a relative file, no
  markup made from text, no listener on the window or the document. The literals live in `tokens.css`, which holds
  nothing but `--ws-` properties.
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

**[proposal]** The rule that set the first figures: lines as measured, gzip bytes rounded up to the next 50, the total the
same. A component does not grow past its figure without the owner raising it, which is how "minimal" is kept. The owner
has not yet answered the two questions this rests on (the file as shipped or the code alone, and how much room a figure
leaves); the figures hold until the owner does. A reference, **[measured]** here: the first consumer's `dom.js` (button, tick, tabs,
menu, sheet, dialog, notice, toast and icons) is 7.0 kB gzip as JavaScript (`gzip -9` of the file as it stands), without the
stylesheet its classes need; Lit alone is 6.0 kB and a headless dialog of one popular library 20.9 kB (esbuild, minified,
gzip -9, each on its own). The library is to be lighter than the first, and it uses neither of the others.

## Versions

The documented anatomy (parts, variants, states, tokens) is the public interface. Adding to it is a minor version;
renaming or removing a token, a part or a variant is a major one. Everything else may change in any version.

## What is open

- The budgets (above).
- Whether a date field and a toast the owner has built elsewhere match this contract; if so they are taken in, not rewritten.
- The fallback where CSS anchor positioning is missing: the menu places itself with it (`position-area`); seen working in Chrome 158 only, not in Firefox or Safari.
- Whether `closedby` on a dialog can be relied on: the sheet uses `closedby="any"` for a click outside; seen working in Chrome 158 only.
- The treatments a theme may choose, beyond a card's five.
- The name of the package and the licence (Workspace's `TODO.md`, Next 3).
- How the first consumer adopts it (`TODO.md`).
