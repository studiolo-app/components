# Studiolo components

The interface pieces every part of Studiolo draws the same way: a button, a field, a card, tabs, a menu, a dialog. Plain
HTML elements, one stylesheet of tokens a theme changes, and a function for each piece. No dependency, no build step to
use them, no Shadow DOM.

**Status: a contract and a first set of seventeen components and five layout primitives** (`src/`, seen in `gallery/index.html`). What a component is, how a
theme reaches it and how it is checked are in the contract. A component's CSS needs `src/tokens.css` and nothing else; the layout primitives are `src/layout.css`.

## Why a repository of its own

Studiolo and the applications on it must look and behave alike without each writing its own card, field and tab strip.
The first consumer's frame wrote its card eight times in four ways and a theme did not reach them all. This repository holds
each piece once, so a theme reaches every one and an application, or a widget someone else writes later, needs no
stylesheet of its own.

## Documentation

- [The contract](docs/contract.md): the rules, the names, the tokens, the layout primitives, the first set, how a
  component is checked, and what is open.
- [Use one component, in any framework](docs/use.md): what each one needs, and how it goes in React, Vue and Svelte.
- [`TODO.md`](TODO.md): the work in order, with its checks.

## Checks

`npm test` runs the tests of the checks; `npm run check` applies them to `src/` (what a component's files may hold, and
what they weigh against `budgets.json`). Node and one tool, esbuild, which only measures the weight as a build for production
would leave it (`npm install` once; nothing to install to use a component). `npm run check:browser` opens the gallery in Firefox, headless,
and does by script and by pointer what a person does (the tool is two files of `tools/` with no dependency; it needs Firefox on the machine and is not part of `npm test`). `npm run pieces` lists the files and the weight of each component.

The first consumer is the frame that is moving into Studiolo; Studiolo's own pages are at
[studiolo-app/core](https://github.com/studiolo-app/core).

## Licence

[MIT](LICENSE).
