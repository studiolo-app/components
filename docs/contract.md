# The contract of the components

This page is the contract every component of this repository keeps, and every consumer can rely on. It says what a
component is, how a theme reaches it, how it is named, and how it is checked. It does not say how a component is built
inside: that is each component's own page (`docs/components/`), written before its code.

Status: **a contract and a first set of seventeen components and five layout primitives** (`src/`). What is tagged **[decided]** the owner took; **[proposal]** is for the owner to confirm;
**[measured]** was run, with where.

## What this is for

Studiolo and every application that uses it draw the same small set of interface pieces: a button, a field, a card, a
tab strip. Written once in each screen they drift (the first consumer's frame wrote its card eight times, in four
different ways), a theme does not reach all of them, and an application on Studiolo has to write them again. This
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
  Studiolo's [web frame page](https://github.com/studiolo-app/core/blob/main/docs/web-frame.md#open-how-the-code-of-a-third-partys-widget-runs). Nothing here
  assumes an answer. A component behaves the same wherever it is drawn.
- **Not the shell.** The bar, the picker, the panels and the grid of a page are the frame's. This repository holds
  the leaf pieces the frame and an application's widgets are made of.
- **Not charts, data widgets or icon sets.** A chart engine is a part installed apart (Studiolo's decision on the kit);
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

**[measured]** Tailwind as a tool for the library's own build, tried and not adopted. Button, chip and toast were written as
one utility per declaration (tailwindcss and @tailwindcss/cli 4.3.4, `--minify`, in a folder outside the repository) and compiled to
plain CSS. By `gzip -9` after esbuild minified both: the three stylesheets of `src/` together 923 B (brotli 788), Tailwind's CSS for the same
three 1,691 B (brotli 1,501, 1,511 B without its `@layer properties` fallback block), and the class lists the factories would then
have to carry 816 B more, so 2,507 B in all, 2.7 times as much, before any script that picks the list for a variant. The utilities
fold each declaration once, but gzip already folds what the files repeat, and the classes move the same text into the script. Not
checked: that the compiled CSS draws the same (the lists were written by hand, and the order of utilities decides which of two
conflicting ones wins), a style that uses Tailwind's own scale and not arbitrary values, and any other tool.

**[decided] 4. A theme is data.** A theme is a set of token values and a choice among the treatments a component ships;
it carries no CSS.

**[decided] 5. One way to consume.** A component is a CSS file and a function that returns real elements. Custom elements
(`<st-tabs>`) are not part of this contract; they can be added later if an application that writes HTML on its server needs
them. **[decided]** (the owner, 2026-12-12) A component whose field must stay the framework's or the form's own (`date`) is given the element that
holds it, completes it and returns it; how each way goes in a framework is in [`use.md`](use.md).

**[decided]** (the owner, 2026-12-12) Who has no bundler can take several components as one stylesheet and one script, from the page in `compose/`. It adds
nothing of its own: `compose/compose.js` joins the files of `src/`, each once and after those it needs, takes the comments out and writes the chosen values in
the place of the defaults of `tokens.css`.

**[decided]** (the owner, 2026-12-17) The page is a shelf: a person chooses by seeing the component itself on a card, and the weight and the files are always in sight.

How the shelf is made, which is not a rule: its cards are drawn with the sheet and the script that `compose.js` makes of all the components, so what works there works in the
files; and the panel where the look is changed keeps the first colours, so a look that cannot be read can be mended.

**[decided]** (the owner, 2026-12-12) So that the page can join them, a component keeps to three forms, which are those of every file of today: `import { x } from './file.js';`,
`export const x =`, and "Needs x.css." at the head of a stylesheet. A script with another form of import or export is refused, not joined badly. A new
component is added to `compose/catalogue.js` too, with its name, a line about it, a sample and what to write in a page: a test fails until it is.

**[decided] 6. The theme reaches a component only as inherited custom properties.** The CSS of a component contains
no selector on an ancestor (`html[data-x] …`) and no `:host-context`. A host that sets a trait on the page maps it to
tokens in its own layer; the component reads tokens. So the library works wherever it is placed, in the page, in an
isolated container or in another host, without being rewritten.

**[decided] 7. A component inherits what inheritance gives.** It never sets `line-height`, `letter-spacing`,
`word-spacing` or the size of the root, so the person's text and spacing preferences reach it by themselves. One
exception: capitals are spaced (`letter-spacing: var(--st-tracking)`), only from a token, so a theme or a readable mode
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

- A component is a class `st-<component>`; a part is `st-<component>__<part>`; both are documented and stable. Anything
  else inside a component is private, and a theme or widget must not depend on it.
- A custom property is `--st-<name>`; one that only a component reads is `--st-<component>-<name>`.
- A factory is the component's name as a function (`button`, `dialog`), in `src/<component>.js`; its stylesheet is
  `src/<component>.css`. A component's files hold everything it needs; the files several share are `src/tokens.css` and, for the scripts, `src/data.js`.

## The calls

**[decided]** (the owner, 2026-12-17) What makes a factory easy to call, and the same from one component to the next:

- **The first arguments are what it cannot do without**; everything else is an option with a name and a default.
- **A content is a text, a node or a list of them**, wherever it goes: a button, a title, an item, a tab. `null`, `undefined` and `false` in a
  list are skipped. A text is still set as text (rule 10).
- **What every caller wrote by hand, the factory writes.** `dialog` makes its header, its body and its foot from `title` and `actions`, and an
  action closes it unless its click calls `preventDefault()`. `tabs` shows and hides the `panel` of each item. Without those options both are as before.
- **An element already in the page stays where it is**: `menu` and `date` complete it and return it, so a framework keeps what it has written. The
  list of a menu is in the page only while it is open, and a second call on the same button replaces the first. **This breaks a caller of 0.2.0**, where
  `menu` put the button in an element of its own, `st-menu__host`, and returned that: the class is gone, and what is returned is the button.
- **Types beside each script** (`src/<component>.d.ts`), which a page does not load. A test fails when a script has none or they name something else.

The count that rule 10a asks for, in the two consumers on 2026-12-17: the title and the actions of a dialog are written by hand in the wrapper each
of them keeps, for 25 calls; an icon beside a word, 18 calls; a menu on a button they made themselves, 6.
**No consumer has a use yet** for the `panel` of a tab and for a menu given as a plain list: the owner accepted them for who takes one piece alone.

## Cascade layers

The library declares `@layer st.tokens, st.layout, st.components;` and puts every rule in one of them. A consumer
imports it before its own layers, so a rule of the consumer wins over a component without raising specificity, and an
application with no layers wins as well. Defaults of the tokens are set on `:where(:root, :host)`, so they work on the page and
inside a container that adopts the sheet, and any theme overrides them with no specificity fight.

**[decided] A component's files hold all it needs, with no shared base file** (the owner, 2026-11-23). What several components say
alike (a control's `font: inherit`, the bare button, the radius of a control, the pill, the panel's surface and line,
`box-sizing`, `margin: 0`, the focus ring) each file says in its own rules, and gzip folds the repetition. So a piece is its own
files and `tokens.css` and nothing else, a consumer may load one component alone, and adding a component changes no other file.
The one thing every interactive component says, the focus ring, is checked to be the same text everywhere (section "How it is
checked"), so a theme still reaches all of them through the focus tokens. This replaced a `base.css` that listed the components
for each shared declaration, which every piece had to be charged for and which grew with each new component.

**[measured]** here, esbuild 0.28.2 and `gzip -9`, the CSS of the set (20 files, minified, concatenated, as a consumer that bundles
them ships it): 2,926 B with `base.css`, 2,900 B without it (before the toast's parts and the colour pairs); brotli -11, 2,614 B and 2,585 B. Minified and not compressed it is
larger, 11,780 B and 13,770 B, which is the repetition gzip folds. A consumer that serves each file apart pays more, since each
file is compressed alone (not remeasured after the change; before it, by an automatic copy of the base into each file, the
files summed to 5,510 B with the base and 6,343 B without).

**[measured]** that it changes nothing drawn, in Chrome 158: the gallery before and after, in two frames of one size, every
computed property of 2,760 snapshots (each `.st-` element, its `::before` and `::after`, and the opened dialog, wide dialog,
toasts, menus and sheet with every child and the dialog's `::backdrop`, in the four sections) is equal, except the opacity of the
20 skeleton bars, which is where their animation was when each frame was read. The focus ring was compared apart: of 436 focusable
elements, 264 took `:focus-visible` and the other 172 were equal too; outline and box shadow are the same in all. Not tried:
Firefox, Safari.

**[decided]** (the owner, 2026-12-12) `hidden` hides a component, as it does any element. A rule that says `display` would beat the browser's own for that
attribute, so it is written `.st-x:where(:not([hidden]))`, which adds no weight to the selector and leaves the browser to do the rest (`until-found` too).
The check of a stylesheet refuses a `display` without it, except on an open dialog, an open popover and a `::` part. **[measured]** in Firefox, by the
gallery's check: every `st-` element of the gallery but the dialogs and the popovers goes away with `hidden`.

## Tokens

[proposal] The tokens come from what the first consumer's frame sets today, renamed to one prefix; the rename is a step of
its adoption, listed in `TODO.md`. An application's own colour roles (a gain, a loss) are the application's and are not
here.

| Group | Tokens |
|---|---|
| Surfaces and ink | `ground`, `surface`, `raised`, `ink`, `muted`, `faint`, `rule` |
| Accent and state | `accent`, `on-accent`, `attention`, `positive` (built; no component reads it yet, it is there for a host's theme, which asked for it by name), `neutral`, `secondary` |
| Shape | `radius` (a control uses 0.6 of it), `pill` (1 or 0, **[decided]** by the owner on 2026-12-12, built: tabs and chips are round at 1, and at 0 take the theme's corners, the row of tabs `radius` and a tab and a chip 0.6 of it; a button and a field the caller asks to be round, `data-shape="pill"`, and the circles, the avatar and a status dot, stay so), `line`, `gap` (built, the layout primitives read it), `pad`, `measure` (built, `68ch`: the longest a line of running text may be, read by `st-measure`), `icon-stroke` |
| Type | `font`, `display`, `tracking` (spacing of capitals), `case` (the eyebrow's capitals: `uppercase` or `none`, **[decided]**, built), `title-weight`, `title-tracking`, `title-scale`, `accent-style`, `figure-weight` |
| Status | `dot`: 1 or 0, **[decided]** built; the chip's status dot (`data-dot`: neutral, positive, attention, accent) is drawn at 1 and gone, with its gap, at 0, so a theme says a status as a plain word; the tones are the tokens `muted`, `positive`, `attention` and `accent`, and the word beside the dot carries the meaning. Not measured in a browser; a stamp (a boxed, capital word) is not built |
| Motion | `motion`: 1 or 0; every duration is `calc(var(--st-motion) * N)`, so 0 stops motion and a keyframe animation with it (built; `skeleton` reads it) |
| Focus | `focus-color`, `focus-width`, `focus-offset`, `focus-halo` (built, drawn by each interactive component's own focus rule: the halo is the width of a ring in the ground colour around the outline, 0 by default; `focus-color` has no default, the ring is the accent where it is drawn) |
| Layer | `shadow` (built, a pair: the colour of a soft shadow, black at .14 on a light page and .55 on a dark one, read by the card's `lifted`), `scrim` (the colour behind a modal; a pair of its own, not made from `ink`, so a theme on a part of the page cannot leave it behind) |
| Component | `toast-edge` (built, the gap of a toast to the screen's edge, `1rem`; **[decided]** the name), `skeleton-height` (built, **[decided]**): the height of a skeleton's bars, `1.25em` by default, set on the skeleton by the caller. The first token that only one component reads (`--st-<component>-<name>`), with its default as the fallback in the rule that reads it |

A default that is another token (`--st-focus-color: var(--st-accent)`) is not written in `tokens.css`, because a custom property
that holds a `var()` is resolved where it is declared, on the page, so a theme set on one part of the page would not reach it.
**[measured]** in Chrome 158: the gallery's dark section kept the light accent in the ring until the default became a fallback in
the rule that draws it (`var(--st-focus-color, var(--st-accent))`).

A treatment is a variant of a component that a theme chooses by name: a card can be "flat", "filled", "outline",
"offset" or "lifted", with an accent edge on one side. It is a `data-` attribute on the card itself (`data-treatment`,
`data-edge`), a rule of the card's own CSS and not a token; the host reads the theme and writes the attribute, so the card
knows no theme. **[decided]** (the owner, 2026-11-23) the five treatments the first consumer's themes use (`flat`, `filled`, `outline`,
`offset`, `lifted`) and its two accent edges (`top`, and `start`, the side where the text starts, which is its left) are built, as
an optional file, `card-treatment.css`, after the model of the toast's parts: 296 B gzip, nothing on a page that does not load it. A
treatment that needs a shadow takes its colour from the token `shadow`, never a literal. **[measured]** in Chrome 158 in the gallery's
light, dark and sharp sections: each treatment draws as written (flat has a rule and no box and a square corner, filled a raised
ground, outline the ink for the line, offset a 2 px line and a hard shadow, lifted a soft one) and the edges are 4 and 5 lines wide;
seen in the light and the dark section; the shadows of the first consumer were not copied (its close shadow is lighter, .05, and its
dark one has an inset highlight), so a theme of that application will look a little different. Not seen: the offset shadow mirrored on
a right-to-left page (it is physical, as the consumer's), Firefox, Safari.

**[decided] The colours are pairs** (the owner, 2026-11-23). Each colour token of `tokens.css` is `light-dark(light, dark)`, so it follows the
`color-scheme` of the element a component is in: `color-scheme: dark` on any part of the page turns that part dark, with nothing
else written, and `color-scheme: light dark` on the page follows the person's system. `tokens.css` sets no `color-scheme`, so a page
that does not is light, as before; whether the library should follow the system by default is open. **[measured]** in Chrome 158:
a card inside a `color-scheme: dark` box draws the dark surface, the scrim of that box is the dark one, `light dark` on the page
gave the dark surface with the system preferring dark, and the gallery's dark section, now only `color-scheme: dark`, draws as the
section that listed ten values did (computed styles of 2,472 elements: the same, except the native check box, which now draws dark as
the scheme says, the toast's new box and the skeleton's animation). The pairs add about 90 B to every piece, the dark values
being in `tokens.css`, which every piece carries (section "Budgets"). A theme with other colours overrides the tokens as before.

Every value of a theme is a plain string or number, so a theme can be sent as a map to wherever the components are drawn.

## Layout

[proposal] Five primitives, so that nothing needs a utility class: `st-stack` (a column), `st-row` (a line),
`st-cluster` (a line that wraps), `st-grid` (columns that fit) and `st-measure` (the longest a line of text may be). Their space is `data-gap` (`none`, `tight`,
`normal`, `wide`: 0, 0.5, 1 and 2 times `gap`), their alignment `data-align`, and a grid's column width `data-min`
(`narrow`, `normal`, `wide`). A piece of layout nobody listed is a request to the owner.

**Units, against the owner's flowchart** (whatunit.com, a map of which CSS length unit to use for which property, read on 2026-11-23 from its
Figma board; the small notes in its boxes were not all legible). Font sizes are `em`, since a component is the size of the text around it; spacing that follows
the text is `em` and the fixed one `rem`; borders and the like are `px`, only in `tokens.css`; widths are not declared where the element fills by itself;
heights are not declared except for drawn things (in `em`), and a `max-height` has `overflow: auto`; the viewport is reached by `%` in the top
layer (section "Optional parts") and by `dvh` for the menu; a grid is `fr` over a fixed minimum. The map also says to give running
text a width in `ch`, and the library had none: **[decided]** (the owner asked for it, 2026-11-23) `measure` is a token of `68ch` and `st-measure` the class that
reads it, put on the element that holds the text; the value is mine and a theme changes it. And it says space may follow the screen with
`clamp()`: **[measured]** in Chrome 158, in frames of 340, 700, 1100 and 1700 px, a theme of two lines in the gallery
(`--st-pad: clamp(1rem, 3vw, 1.75rem); --st-gap: clamp(.5rem, 2vw, 1.25rem)`) gave a card's padding of 16, 21, 28 and 28 px and a grid's gap of 8, 14, 20 and 20 px,
where the light theme gave 20 and 16 px at every width; and the measure held the text to 587 px (68 characters of the gallery's 16 px font)
wherever there was more room, and to the width of its place where there was less. No component changed: they read the tokens.

Built in `src/layout.css` (the `st.layout` layer). What the contract did not say, and the owner is to confirm: `data-align` is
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
| button, link, navlink, eyebrow (the small heading), chip, avatar, card, skeleton, empty state | one element and CSS; no JavaScript |
| field (label, control, hint, error), text input, select, textarea, check, radio | native controls and CSS |
| date **[decided]** (the owner, 2026-12-12) | a native `<input type="date">`, and a calendar in a `popover` |
| tabs, menu, dialog, toast and notice | native `popover` and `dialog`, and a few lines of arrow-key handling |
| the five layout primitives | CSS |

### The navigation link, settled by the owner on 2026-11-23

`st-navlink` is one entry of a bar or of a list of places, a link or a button, with `aria-current` for the current one. It is a
component, not the frame's: the first consumer's top bar and its settings list write the same recipe by hand. The row or the
column is the caller's (`st-row`, `st-stack`), and the mark of the current entry is `data-mark` (none for a pill of the raised
surface, `underline`, `block`, `plain`), which a theme chooses and the host writes on each entry. A bar that stacks an icon over the
name (the phone's) stays the frame's, being the shell and one use. **[measured]** in Chrome 158, in a page of the library alone: the
four marks and a column draw as written, a `<button class="st-navlink">` looks as a link does. Not tried: Firefox and Safari.

### Small gaps of the set, settled by the owner on 2026-11-23

Counts are of the first consumer's source (`grep` over its `web/src/main/web`, outside the library's copy).

- **Built:** the skeleton's bar height as the token `skeleton-height` (about 20 calls give a height, in 5 values from 2 to 4 rem and one
  of 16); a field's round shape, `data-shape="pill"` on `st-field`, as the button's (6 uses in 5 files); a check mark on the chosen item
  of a menu or a sheet, as an optional file, `menu-check.css`, loaded after `menu.css` (8 calls with `checked`), kept apart so the menu
  stays under the lightest library's weight (section "Budgets").
- **Composed, not built:** a button with a sentence under it (8 calls in 3 files) is `st-stack data-align="start" data-gap="tight"`
  holding a `st-button` and a paragraph; the paragraph's small muted text is the application's own (the first consumer writes it
  190 times with its own utility classes, which this library does not provide, rule 3).
- **Not built, for want of a second use:** a field that reads as text until it is touched (1 use, and two search fields with no border
  inside a bar that look alike but are not the same thing); and a quieter toast over a phone's bottom bar (no use found: the first
  consumer does not even set the token `dock`).
- **Not built, for want of a use:** an invalid state of the field (the first consumer writes errors as text, so it has none to style), closing a dialog
  on a click outside (its dialog does not; the sheet does), and the notice (one use; `TODO.md`).

### Optional parts, settled by the owner on 2026-11-23

**[decided]** (the owner, 2026-11-23, "use the best architecture", leaving the choice to me) no other component gets parts now. Measured, a
variant costs 7 to 80 B gzip in its file, and the first consumer uses the chip's `data-size` and `data-tone` and every mark of the navlink (never the chip's
`data-dot`), so a split would save it nothing and add a file to load. A feature becomes a part when a page that does not use it exists and
the feature weighs enough to matter, and the toast's three are the model: a stylesheet or a function the caller passes, nothing in the core
that knows of it. **Sizes are percentages.** A modal dialog and a popover are in the top layer, whose containing block is the viewport, so the
dialog, the sheet and the toast size themselves by `%` and not by `vw` or `dvh`, as the browser's own modal dialog does (Chrome 158: `max-height:
calc(100% - 6px - 2em)`); **[measured]** in Chrome 158 in frames of 900 x 600 and 340 x 560: the same rectangles as with `vw` and `dvh`, for
the dialog, the wide dialog, the sheet and the toast. The menu keeps `dvh`: there a percentage is of the room `position-area` leaves, and the
menu then shrank to 99 px under a low trigger instead of turning over to where there were 480 px. Not tried: a phone whose toolbar hides.

A feature that only some pages want is a file of its own, a stylesheet or a function the caller passes, and costs nothing where it is
not loaded. The toast is the first: `toast.css` and `toast.js` are the toast (bottom and middle, a clock, the `tone`, the `action`);
`toast-place.css` puts it in any of nine places (`data-y` top or middle, `data-x` start or end, the gap being `toast-edge`),
`toast-bar.css` draws a bar that shortens with the clock (`data-bar`, its `::after`, no script), `toast-close.js` and
`toast-close.css` are the part `toast(text, { parts: [close(button)] })`: the caller's button, which a click and Escape from inside
the toast both use. The clock is an animation the factory starts with `element.animate`, whose end removes the toast; a page's CSS (`animation: none`, a shortened duration, the token `motion` at 0) does not touch it, and it stops while the pointer is over the toast or
focus is inside it. MDN shows `Element.animate()` and `Animation.pause()` as widely available (March 2020). **[measured]** in Chrome 158 (the gallery, and a page of the toast alone): the nine places to the pixel,
`start` and `end` mirrored on a right-to-left page, the default place the same as before (also with `dock`), the clock removing the
toast at its time and stopping on focus and on a real pointer over it, the same under `animation: none !important` (what the first
consumer's frame writes for less motion), under durations of .01 ms and under `motion` at 0 (a first version, a CSS animation, stayed
for ever under the first and went at once under the second), the bar at 0.75 of its width after a quarter of the time, Escape and the button closing, an
error staying and having no bar, `motion` at 0 not removing the toast, a consumer's rule with no layer winning. By `gzip -9` with
`tokens.css`: the toast alone 1,273 B (brotli 1,085), and each part added to it: places +60 B, bar +153 B, close +130 B (script and
stylesheet), all three 1,600 B (brotli 1,378). Not tried: Firefox, Safari, a screen reader, the toast's leaving animation, several toasts at once
(a new one replaces the last one the factory made).

Invoker commands (`commandfor`, `command`) open and close a dialog and a popover with no script, **[measured]** in Chrome 158: a
`show-modal` button opened the dialog modally, a `close` button closed it and focus went back to the first, and `toggle-popover`
opened and closed a popover. MDN shows them as newly available (December 2025). The factories do not use them; they are the way for a
page written as HTML.

## Accessibility

- The keyboard follows the ARIA Authoring Practices pattern of the piece (tabs, menu, dialog).
- A target is at least 24 CSS pixels, with the hit area enlarged by padding where the drawing is smaller.
- Focus is drawn by each interactive component from the focus tokens, one rule that reads the same in every file, so the person's strong ring is one token change. **[measured]** in Chrome 158,
  with a real Tab key and then script focus, on a button, a link, a field, a box and a tab: a 2 px ring offset 2 px in the accent,
  which a theme on a part of the page changes; the gallery's `sharp` section sets the strong values (3 px, offset 3 px, a 3 px
  halo, in the ink) and the computed styles are those. The reach of a ring (width plus offset) must fit the padding of a parent
  that clips: the menu's is .375rem and the strong ring's reach is 6 px, so a larger offset would be cut. A dialog's body has no
  padding at its top, so a control at its top edge would be cut: not measured, since the gallery's dialog has none there.
- **Forced colours.** Under `forced-colors: active` the browser sets `color`, `background-color` and `border-color` to system colours and takes
  away `box-shadow` and a gradient background (MDN, `@media/forced-colors`, widely available since September 2022). The states that
  a component says only with those are then the same as the others': a pressed chip, a checked choice, a selected tab, the current
  navlink (its weight changes by 100 only), the toast's edge and the skeleton's bars. The focus ring is an `outline`, which stays.
  **[decided]** (the owner, 2026-11-23) one `@media (forced-colors: active)` rule for each of those six, at the end of its file, with
  system colours: `Highlight` and `HighlightText` for the pressed, checked, selected and current states, `CanvasText` for the toast's
  edge, `GrayText` for the skeleton's bars (the navlink's plain mark keeps its underline, which stays). System colour keywords are
  not colour literals for the check. Cost by `gzip -9`: 235 B over the six files, one line each. **[measured]** in Firefox with the mode on
  (the preference `browser.display.document_color_use` at 2, which makes `forced-colors: active` true): a pressed chip, a selected tab, a checked choice and the current
  navlink draw in `Highlight` against the others' canvas; the plain mark keeps its underline and its weight of 700; a toast has a 1 px edge; the bars of a skeleton are grey; seen in a picture too.
  Without the chip's rule the pressed chip is `Canvas` and an unpressed one transparent on a canvas, the same on a screen (a first version of the check compared the two as
  different strings and let it pass). Not seen: Chrome or Safari with the mode on; outside the mode the rules match nothing.
- Contrast is a property of a theme, not of a component, and the themes of an application are that application's (Studiolo's, for the first
  consumer), so the library does not judge them. The library's own defaults, the light and the dark pair of each colour in `tokens.css`, were
  measured once by the WCAG formula (the relative luminance of the sRGB values, by a script, not by a tool of the standard): text on the grounds is 4.63:1 at the least (`muted` on
  `raised`, light) and `ink` on `ground` 13.0:1 light and 14.8:1 dark, over 4.5:1, WCAG's AA for text. No check keeps it so: a change of a default colour is measured by hand.
- Motion goes through `--st-motion`; nothing moves when it is 0. **[measured]** in Chrome 158 on the skeleton, the only thing that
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
| `:has()`, `:focus-visible` (`choice.css` and every focus rule) | widely available (December 2023, March 2022) |
| `light-dark()`, `color-scheme` (`tokens.css`) | widely available (May 2024, January 2022) |
| `Element.animate()`, `Animation.pause()` (`toast.js`) | widely available (March 2020) |
| Popover API (`popover`) | newly available (January 2025) |
| `anchor-name`, `position-area`, `position-try-fallbacks` | newly available (January 2026) |
| `:dir()`, ARIA as properties (`ariaPressed`, `role`), `valueAsDate`, `formatRange()` (`date`) | widely available (December 2023, October 2023, November 2017, August 2021), read on 2026-12-12 |
| `<input type="date">` (`date`) | widely available (April 2021), with the note that some parts vary: its own icon is hidden in Chrome by a name and cut off in Firefox, which has none |
| `Intl.Locale.getWeekInfo()` (`date.js`, the first day of the week) | newly available (July 2026), read on 2026-12-12 |
| `accent-color` (`check.css`) | **limited availability**: the page says it does not work in some of the most widely used browsers |
| `self-block-end`, `span-self-inline-start` (`menu.css`) | in the formal syntax of the `position-area` page, newly available (January 2026) |
| `dvh` (`menu.css`, the only use left) | no badge of its own on MDN, read twice (the `<length>` page has one for `<length>` only; its last 6 kB were not read); the menu already needs anchor positioning, newly available (January 2026), so a browser that can place it is, as far as I know from memory and not from a page read, newer than any without `dvh` |
| `position-anchor` | not looked up |

**[decided] The exception is `accent-color`**: a browser without it draws the native control in its own colour, and it works.
**[decided] A sheet closes on a click above it by its own listener** (the owner, 2026-11-25), and does not use `closedby`,
which is below the threshold (limited availability, MDN page `HTMLDialogElement/closedBy`) and whose lack left a phone with
no way to close the sheet by a tap outside. `Escape` and the platform's close request stay the browser's. The caller still
gives a close, because a person who cannot tap outside needs one: `sheet(items, { label, close })` puts the caller's button
in a footer, and `dialog(content, { close })` makes any button of the caller's close the dialog on click (the library holds
no text, so the button and its name are the caller's). An application may keep that footer unseen until it has the focus.
**[measured]** in Firefox, by the gallery's check: a sheet long enough to scroll stays on a click on its own padding and
closes on a click above it; with the listener taken out, or without its test of where the click fell, the check fails. The
dialog's own close button closes it and runs `onclose`. Not tried: Safari, a screen reader, and where focus goes after a
sheet that a person opened with a real click is closed. The toast has no close part yet (`TODO.md`).
Our own sightings are narrower than MDN's badges: anchor positioning was seen working in Chrome 158 and in Firefox (user
agent `Firefox/160.0`, headless; section "How it is checked"), not yet in Safari. Where this page says Chrome, the browser had Chrome's
engine, Chromium: the one used in December 2026 is Brave 159.

## How it is checked

A component is not accepted until each of these runs and passes:

- **Weight.** The lines and the gzip size of each component's CSS and JavaScript, and of the whole, against the budget
  (section "Budgets"). The test fails over budget.
- **No literal.** In a component's CSS: no colour that is not a token, no `px`, no font family that is not a token, no
  `line-height`, `word-spacing` or a `letter-spacing` that is not a token, no selector that does not start with a `st-` class (so none on an
  ancestor), no nested rule, nothing outside `@layer st`. In its script: no import that is not a relative file, no
  markup made from text, no listener on the window or the document. The literals live in `tokens.css`, which holds
  nothing but `--st-` properties.
- **The same ring.** The focus ring is the one declaration every interactive component says. Each rule that draws one
  (`outline`) must hold the same declarations as the rest, so a theme's focus tokens reach all of them; the ring written most often
  is the one the others are compared with. **The same corner.** A control's corner is `calc(var(--st-radius) * factor)`, said in nine
  rules of nine files; the factor must be one, so a theme's radius reaches all of them alike (the panel's plain `var(--st-radius)` is another
  recipe and not checked). Other repetition between files is not a problem: gzip folds it.
- **A token that exists.** A token a component reads with no fallback (`var(--st-x)`) must be defined: in `tokens.css`, in a rule of
  a stylesheet, or by a script that sets it (the toast's time). So a component cannot ask for a token nobody gave. It does not see a theme
  that leaves a defined token to its default, which only the gallery can show.
- **What these checks do not see.** They read the text of the files. A colour written as an unusual name, a text
  written into a script and a theme that a component ignores are caught only by the gallery, which is not built yet.
- **The gallery in Firefox, by script** (`npm run check:browser`, `tools/gallery.mjs`, with a small driver of WebDriver BiDi in `tools/browser.mjs` and no
  dependency; it needs Firefox, found in `FIREFOX` or at its usual place). It opens the gallery headless and checks thirty-seven things: the sections are drawn; a toast
  goes by itself, also when the page turns CSS animations off or makes them very short; a toast stays under a real pointer and goes after it; a dialog opens
  modally and closes; a sheet stays on a click on its padding and closes on a click above it; a menu at the bottom of the page opens above its trigger; the arrow keys of tabs
  follow the direction; seven of the date (its keys, the ends of the months, what the form sends and refuses, a period, a calendar moved or asked for twice, the months and the
  years, the language); `hidden` on every component, and the token `pill`; six of the short calls (the parts of a dialog and an action that keeps it open, a menu on a button of the page, a list
  or a function, the panels of tabs, a list as content, a calendar not made before its button is reached); in a second Firefox with forced colours on, the states that colour said still differ; and nine of the compose page (every
  component on its card, a ready set and its undo, the parts, the address, the two files saved and used in an empty page, a colour while it is chosen, the focus). **[measured]** it passes on the repository (37), each of the six of the short calls fails on the scripts of 0.2.0, each of ten ways of breaking the date and of nine of breaking the compose page fails one at least, on a copy with the toast's `onfinish` taken out it fails four, and with the chip's forced-colours rule taken out it fails one. It is not part of `npm test`, which needs no browser.
- **A gallery in a real browser.** Every component, in every variant and state, under every theme the repository ships and
  every one of the person's preferences (text size, spacing, contrast, focus, motion). It fails on a console error, a
  sideways scroll or a target under 24 px.
- **The same in a container.** The gallery also draws each component inside an isolated container that adopts the sheet
  and receives the tokens as a map; the computed styles must match the page's. This keeps rule 6 true.
- **Keyboard.** Each interactive component is driven by key presses only, in the browser.

## Budgets

The figures live in `budgets.json`, for each file (`button.css`: lines and gzip bytes) and for the whole (`total`); a
file with no budget fails. `npm run check` reads it. Lines are lines of code, without blank lines or comments; the size is
the gzip size of the file minified by esbuild, as a build for production ships it, so a component's head comment (its
specification) is as long as it needs to be. esbuild (0.28.2, `devDependencies`) is the one tool of the repository, and it is
there only to measure: `npm install` once to run the check, nothing to install to use a component.

**[decided]** The rule that sets a figure: lines as measured, gzip bytes of the file minified by esbuild, rounded up to the
next 50, the total the same. The figures written before the check minified (the files' own and the total) were set by the rule as
it was, on the code with its comments out, and have not been recalculated: they are looser than the rule now gives. A component does not grow past its figure
without the owner raising it, which is how "minimal" is kept. **[decided]** (the owner, 2026-11-23) the figures of the 18 files that grew with the conversion, the colour pairs, the toast's parts and the forced-colours rules, or had none, were set by this rule on that day, and the total is 10,650 B (10,604 B measured; it was 8,200 B, then 10,300 B). The files that shrank (`dialog.css`, `menu.js`) keep their old, looser figure. A reference, **[measured]** here: the first consumer's `dom.js` (button, tick, tabs,
menu, sheet, dialog, notice, toast and icons) is 7.0 kB gzip as JavaScript (`gzip -9` of the file as it stands, comments included, so not measured like the library's figures), without the
stylesheet its classes need; Lit alone is 6.0 kB and a headless dialog of one popular library 20.9 kB (esbuild, minified,
gzip -9, each on its own). The library is to be lighter than the first, and it uses neither of the others.

**[decided]** A piece that has an equivalent among the vanilla libraries (dialog, toast, tabs, menu, date) may not weigh more than the
lightest library found for it, a ceiling in addition to its files' figures. A piece is its files and `data.js`, with `tokens.css`, which every piece needs; the
library is bundled with its dependencies. `budgets.json` (`pieces`) holds the library's
size and name, and `npm run check` fails over it. The check measures a piece as the libraries were measured: scripts bundled and
stylesheets minified by esbuild, a module shared by two scripts counted once, all in one `gzip -9` stream (the order of the
parts changes the result by some bytes: the check puts the stylesheets first). By `npm run pieces`, 2026-12-17: dialog 1,238 B of 1,711,
toast 1,356 of 2,237, tabs 1,409 of 2,730, menu 1,677 of 1,716 and date 3,178 of 4,724. A
piece with no equivalent (button, card, chip, avatar, choice) keeps its files' figures and the total. A library lighter than a
piece is found by measuring it as the table below does, then replacing the figure; a heavier one is never a reason to raise one.

**[measured]** by `npm run check`, 2026-11-23: the 27 files, each gzipped alone, sum 8,958 B; the figures of the files the
conversion made larger (`button.css`, `check.css`, `chip.css`, `choice.css`, `field.css`, `link.css`, `menu.css`, `tabs.css`, `toast.css`),
of `navlink.css` and of the total are the owner's to set (`TODO.md`), so the check fails on them until the owner does.

**[measured]** against other libraries: every figure, the versions, the method and what it leaves out are in [`benchmarks.md`](benchmarks.md),
and `benchmark/` repeats it. That folder has its own `package.json`, with the libraries in it: it is there for the comparison only, and no
check needs it.

Not measured: that the libraries do what ours do (they differ: a11y-dialog traps focus itself where ours uses the native modal; the
GitHub menu is a `<details>` and has no anchoring or sheet), React, Vue and Svelte libraries, and the pieces with no equivalent
(button, card, chip, avatar, choice). The menu was the one place where a library on its own was lighter than ours (1,987 B
against 1,735 B) while every piece paid for the whole of a shared base; it was refactored (the sheet in `sheet.js` apart from the menu,
the trigger as the popover's implicit anchor, `autofocus` instead of a toggle handler, `data.js` not imported: the menu has a small helper
of its own, because with the shared one it weighs 1,778 B, over the ceiling, **[measured]** 2026-12-17, the sheet's list
rule in `sheet.css`) and then the base was dropped (section "Cascade layers"), which is why it is now under it. The refactor kept
the same behaviour **[measured]** in Chrome 158 on a page with four menus (default, start-aligned, right-to-left, flipped near the
bottom edge): the rectangles of the trigger and of the panel, the focus on opening, the roles, the arrow, Home and End keys, the
click and the return of focus were the same before and after. Not tried: Firefox and Safari, a real Escape key, a screen reader. What
did not shrink: rewriting the ARIA attributes as properties (`ariaChecked`) and merging CSS rules, which gzip had already folded.

**[decided]** (the owner, 2026-12-12) `date.js` 104 lines and 1,850 B, `date.css` 25 lines and 900 B, the total 13,300 B (13,266 B
measured). The date is the lightest of the calendars measured and not the fastest
([`benchmarks.md`](benchmarks.md), "Speed of the date"). What a month cost most, half of it, was a `tabindex` written on the cell with the focus, which
makes Chrome lay the page out at once: it is written last, on the two cells that change.

**[decided]** (the owner, 2026-12-17) For the short calls and `hidden` on every component: `data.js` 8 lines and 200 B, `dialog.js` 400 B, `sheet.js` 8 lines,
`empty.css` 250 B, `layout.css` 450 B, `skeleton.css` 350 B, the total 13,650 B (13,623 B measured).

## Versions

The documented anatomy (parts, variants, states, tokens) is the public interface. Adding to it is a minor version;
renaming or removing a token, a part or a variant is a major one, and before 1.0 a minor one that says so (0.3.0 took
`st-menu__host` away). Everything else may change in any version.

## What is open

- Forced colours (section "Accessibility"): the six rules are written and not seen with the mode on.
- **[decided]** (the owner, 2026-11-23, leaving the choice to me) the toast's names stay (`data-y`, `data-x`, `data-bar`, `toast-edge`, `parts`, `close`), and the library never sets `color-scheme` itself: the page owns it, and `color-scheme: light dark` on the page is the one line that follows the system.
- Whether a toast the owner has built elsewhere matches this contract; if so it is taken in, not rewritten (the date field did not, and `date` was written anew).
- The fallback where CSS anchor positioning is missing: the menu places itself with it (`position-area`); MDN's badge says newly available (January 2026), and we saw it working in Chrome 158 and in Firefox, not in Safari (in Firefox a menu under a trigger at the bottom of the page turned over and opened above it, as in Chrome).
- The right-to-left item still open (section "Accessibility"): the menu's placement.
- The sheet's click above it in Safari and on a real phone: seen in Firefox only (section "How it is checked").
- The treatments a theme may choose, beyond the card's five, and whether a status may be a stamp.
- How the first consumer adopts it (`TODO.md`).
