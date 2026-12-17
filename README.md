<h1 align="center">Studiolo components</h1>

<p align="center">
  <strong>Small interface pieces for any web page. Take one, or take them all.</strong>
</p>

<p align="center">
  <a href="#use-it"><strong>Use it</strong></a> •
  <a href="#compose-your-own"><strong>Compose</strong></a> •
  <a href="#make-it-yours"><strong>Make it yours</strong></a> •
  <a href="docs/benchmarks.md"><strong>Benchmarks</strong></a> •
  <a href="#documentation"><strong>Documentation</strong></a> •
  <a href="https://github.com/studiolo-app/components/issues"><strong>Ask or report</strong></a>
</p>

<p align="center">
  <a href="https://github.com/studiolo-app/components/releases/latest"><img src="https://img.shields.io/github/v/release/studiolo-app/components?label=release" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/dependencies-none-2e6b44" alt="Dependencies: none">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-blue" alt="Licence: MIT"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-dark.png">
    <img src="docs/images/cover-light.png" alt="The page of an invented pottery workshop made with the components: a bar of links, tabs, a list of classes with their state, a booking form with its calendar open, and a message with an Undo button">
  </picture>
</p>

## About

> Want a toast, and not a framework to show it?
> A calendar that does not weigh more than the page around it?
> **Take that piece, and leave the rest here.**

A component is one stylesheet and, when it does something, one small script. They are plain CSS and plain JavaScript: you can
read them, copy them and change them.

- **Lightweight.** What the browser already does is not written again. A dialog is the browser's `<dialog>`, a menu its
  `popover`, a date its own date field, so the keyboard, the focus and the form come with them.
- **Agnostic.** Nothing here knows a framework. The same two files serve a page written by hand, React, Vue or Svelte
  ([how, and what was tried](docs/use.md)).
- **Independent.** Every component works alone. There is no runtime to load first and nothing to build.
- **Yours to restyle.** Colours, corners, lines and spacing are CSS variables. One theme reaches every component.
- **Silent.** A component holds no words of its own, so it fits any language.

## How light

A button, a text field, a dialog, tabs and a menu, taken one by one from each library, minified and compressed:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/weight-five-dark.svg">
    <img src="docs/images/weight-five-light.svg" alt="Studiolo 3.0 kB, daisyUI (CSS only) 6.0, Basecoat 8.6, Bootstrap 23.9, Material Web 41.0, Shoelace 50.1, Web Awesome 76.3">
  </picture>
</p>

And each component beside libraries that do only that job, the lightest we found among them:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/weight-one-dark.svg">
    <img src="docs/images/weight-one-light.svg" alt="Dialog: Studiolo 1.2 kB, a11y-dialog 1.7, micromodal 3.1. Toast: Studiolo 1.4, toastify-js 2.2, notyf 4.1. Tabs: Studiolo 1.4, u-tabs 2.7. Menu: Studiolo 1.7, details-menu-element 1.7, makeup-menu-button 5.5. Date: Studiolo 3.2, tiny-date-picker 4.7, pikaday 7.6, flatpickr 17.7">
  </picture>
</p>

These are the figures of a page built for production. Files copied by hand keep their comments and weigh more: the toast is 2.6 kB.

Light is not the same as fastest. Every component we timed shows in under 2 ms, and a screen draws every 16, but others are often quicker: our
calendar is fourth of ten at turning a month in a Chromium browser and seventh at opening, and two menus open in a third of the time of ours.
The larger libraries also do things these components do not. [Benchmarks](docs/benchmarks.md) has every figure, what it leaves
out and how to repeat it.

## Before you rely on it

The library is young, and so far only its authors use it.

| | Where it stands |
|---|---|
| Browsers | Tried in Brave, which has Chrome's engine, and in Firefox, in their current versions. Not tried in Safari or on a phone. The menu and the calendar need CSS anchor positioning, which older browsers lack |
| Accessibility | Built on native elements and the ARIA patterns. Not yet tried with a screen reader |
| Frameworks | Toast, date and menu tried in React, Vue and Svelte. Not tried: the others, and rendering on a server |
| Set | Seventeen components. No table, no select with search, no tooltip |

## Use it

**By hand.** Take the archive of the component you want from the [latest release](https://github.com/studiolo-app/components/releases/latest),
for example `toast.zip`, and unpack it beside your page:

```html
<link rel="stylesheet" href="components/tokens.css">
<link rel="stylesheet" href="components/toast.css">

<script type="module">
  import { toast } from './components/toast.js';

  toast('Saved', { action: { label: 'Undo', onclick: () => console.log('undone') } });
</script>
```

**With a bundler.** Install a release from GitHub and import the files you use. The rest never reaches your page.

```bash
npm install github:studiolo-app/components#0.3.0
```

```js
import 'components/tokens.css';
import 'components/toast.css';
import { toast } from 'components/toast.js';
```

> **With Vite, add one setting.** Its production build rewrites `light-dark()`, the CSS function our colours use, and the
> components can lose them. [The line to add](docs/use.md#with-vite) keeps it as it is.

**Every call is short**, and its options have a name ([all of them](docs/use.md#the-calls)). Editors suggest them, and TypeScript checks them:

```js
dialog('It has four people in it.', {
  title: 'Delete the class?',
  actions: [button('Cancel'), button('Delete', remove, { kind: 'danger' })],
});

menu(document.querySelector('#more'), [{ label: 'Rename', onclick: rename }, { label: 'Help', href: '/help' }]);
```

**Many components have no script at all.** Write the class and you are done:

```html
<button class="st-button" data-kind="primary">Save</button>
<span class="st-chip" data-dot="positive">Open</span>
```

### Compose your own

Want several, in your colours and without a bundler? **[Open the compose page](https://studiolo-app.github.io/components/compose/)**: the
components are there to be pressed, in four looks or in your own. Add the ones you like, or start from a ready set, and download one
stylesheet and one script with only those inside.

The address of the page holds your choice, and the head of both files repeats it: open it to change something later, or send it to someone.
The page gives the components as they are on `main`, and works from a copy of this repository too, with any static server.

### More than one

Components share two files: `tokens.css`, the colours and sizes, and `data.js`, eight lines of code. Archives unpacked in the same
folder share them, the browser loads each script once, and a bundler puts each in your page once.

Without a bundler every file travels on its own, with its comments, and compresses less. A button, a field, a dialog, a toast, a menu and
a date copied from here are 13 files and 13.0 kB. The compose page makes two files and 6.1 kB of them, a bundler 5.0 kB.

## Make it yours

The same form four times. The markup never changes, only the variables do ([the page](gallery/themes.html)):

<p align="center">
  <img src="docs/images/themes.png" alt="One form in four themes: light, dark, a black and white one with square corners and a serif font, and a pink one with very round corners">
</p>

```css
/* the third one */
:root {
  --st-ground: #ffffff;  --st-surface: #ffffff;  --st-raised: #f1f1f1;
  --st-ink: #111111;     --st-muted: #555555;    --st-rule: #111111;
  --st-accent: #111111;  --st-on-accent: #ffffff;
  --st-radius: 0px;      --st-line: 2px;
  --st-case: none;       --st-tracking: 0;       --st-dot: 0;       --st-pill: 0;
}
```

- **The whole page, or one part of it.** Set the variables on any element and what is inside follows.
- **Light and dark.** Every colour is a pair. `color-scheme: light dark` on the page follows the person's system, and
  `color-scheme: dark` on a box turns that box dark.
- **Your font.** The components use the font and the text size of the place they are in.
- **Your own CSS wins.** The library's rules sit in cascade layers, so a plain `.st-button { … }` of yours is enough: no
  `!important`, no longer selector.

Not everything has a variable yet. The space inside a button or a field follows its text, not the theme: for that, write a rule of
your own. The [list of variables](src/tokens.css) is one short file.

## What is in it

| Component | What it is |
|---|---|
| button, link, navlink | Things to click, the current page marked |
| field, check, choice | Text inputs, selects and text areas; tick boxes and radios; a radio drawn as a card |
| date | The browser's date field with a calendar, for one day or a period |
| dialog, menu | A window over the page; a menu under a button, or at the bottom of a phone (`sheet`) |
| toast | A short message, with Undo, and more parts if you load them: a close button, a bar, nine places on the screen |
| tabs | A row of tabs that the arrow keys move through |
| card, eyebrow, chip, avatar | A box, its small heading, a label with a state, a person's initial |
| skeleton, empty | What to show while waiting, and when there is nothing |
| layout | A column, a line, a line that wraps, a grid, and a readable width for text |

Each file begins with a comment that says how to write the component and what it accepts. To see them all, serve this folder with any
static server and open `gallery/`.

## Getting involved

🐛 **Found a bug, or have an idea?** [Open an issue](https://github.com/studiolo-app/components/issues). The browser, its version and a
few lines of HTML help most.

🧑‍💻 **Want to change something?** Read [the contract](docs/contract.md) first: it says what a component may and may not do, and how much it
may weigh. Open an issue before writing a new component.

## Develop it

You need Node and, for the checks in a browser, Firefox.

```bash
npm install            # one tool, esbuild: it only measures the weight
npm test               # the tests of the checks
npm run check          # what a component's files may hold, and their weight against budgets.json
npm run check:browser  # opens the gallery in Firefox, without a window, and does what a person does
npm run pieces         # the files and the weight of each component
```

## Licence

[MIT](LICENSE). Use it where you like, and keep the licence with the files.

The components were born in [Studiolo](https://github.com/studiolo-app), a dashboard for any application, and do not need it.

## Documentation

| Page | What it covers |
|---|---|
| [Use one component, in any framework](docs/use.md) | What to take, with and without a bundler, and how it goes in React, Vue and Svelte |
| [Benchmarks](docs/benchmarks.md) | Weight and speed beside other libraries, how they were measured and what they leave out |
| [The contract](docs/contract.md) | For contributors: the rules, the names, the variables, the budgets and how a component is checked |
