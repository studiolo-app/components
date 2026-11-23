# Workspace components — TODO

Only work whose outcome can be checked now. One outcome per entry, with `Done when`. A finished entry is deleted.

## Now

### Confirm the contract
- **Why:** nothing is built before the owner has confirmed the rules, the tokens and the first set.
- **Done when:** each **[proposal]** in `docs/contract.md` is confirmed, changed or dropped by the owner, and the tag
  becomes **[decided]**.

### Confirm the rule behind the budgets
- **Why:** the first figures in `budgets.json` were set with a rule the owner has not yet confirmed: lines as measured,
  gzip rounded up to the next 50 bytes, weight as the file is shipped (comments included).
- **Done when:** the owner has said whether the weight is the file as shipped or the code without comments (button:
  `button.css` 632 B against 385 B, `button.js` 385 against 234), and how much room a figure leaves; the section
  "Budgets" of the contract says it as decided.

### Decide how a component is customised and how its optional features are split
- **Why:** the owner wants almost every aspect customisable (the toast: any corner, a progress bar, a close button with
  the keyboard) while the code stays light and unused features are absent. Today only 15 tokens exist and about 60
  fixed `em`/`rem` values sit inside the CSS files, and the same rules repeat across files (control radius in 4 files,
  `font: inherit` in 8, the button reset in 4, the pill in 3). That moves the first consumer's duplication into the library.
- **Done when:** the owner has chosen, and `docs/contract.md` says it: (a) three levels of customisation (global tokens;
  component tokens with a fallback, `var(--ws-toast-pad, .75em 1em)`; `data-*` for discrete choices); (b) optional
  features as separate modules and stylesheets that a component takes as `parts`, each with its own budget; (c) one shared
  file for placing an element on the screen (fixed, `inset: 0`, auto margins: 9 positions) for toast, dialog, sheet and
  a side drawer, with the menu's anchoring apart; (d) a shared `close` part for toast and dialog.
- **Notes:** order proposed: try the placement in a browser first (not yet tried); rebuild the toast on these rules
  (positions, progress bar by a CSS animation that pauses on hover and focus, a close button, Escape from inside it) and
  measure each part; only then apply the same to the other components, and move the repeated rules into one base layer.
  Stop and rethink the rule if the measured cost per token or part is high.

## Next

1. **Build the checks that need a browser:** the gallery (every component, variant and state, under every theme and
   preference), the container test and the keyboard test. Done when they run on one component and fail on a
   deliberately broken one. Notes: done, and run: the weight and no-literal checks (`tools/check.mjs`, 8 tests, no
   browser). Workspace's `harness/` already drives a real browser with no dependency; reuse its way of doing it, do not
   copy it.
2. **Accept the button.** Written (`src/button.css`, `src/button.js`, `src/tokens.css`, `gallery/index.html`): variants
   primary, outline, danger, small, pill and icon, the ones the first consumer uses; seen in a browser under three themes
   that differ only in token values, Enter and Space work, the factory writes no `undefined`. `budgets.json` is set and
   `npm run check` passes. Done when the owner has seen the gallery (run a static server in the repository folder and
   open `gallery/index.html`). Notes: the size is relative (em), so a button
   is the size of the text around it; parity with the first consumer's sizes (its buttons are 14 px in a 16 px page) is
   checked when it adopts the button. The focus ring is the browser's or the host's own rule; whether the library draws
   it from the focus tokens in a base rule is open.
3. **Build the rest of the first set and measure it.** Done when every component passes the checks, and the sizes are
   written beside the budgets. Blocked by: 1 and 2. Notes: done and seen in the gallery under three themes: `card`
   (`ws-card`, CSS only, `data-pad="none"`; 4 lines, no script), `eyebrow` (3 lines) and `link` (5 lines; accent, or
   `data-tone="muted"`; also on a `<button>`), all CSS only, and `field` (`ws-field` on input, select and textarea; 6 lines; full width, `data-width="auto"`; no
   invalid state yet, since the first consumer writes errors as text and has none to style; the focus ring is the host's) and `chip` (`ws-chip`; 9 lines; a label on a span or a toggle on a button with
   `aria-pressed`, `data-size="small"`, `data-tone="muted|accent"`; always a pill, whatever the theme's radius). Not
   built: the status dot with a tone, which only one widget of the first consumer uses) and `check` (`ws-check` on a
   checkbox or a radio; 4 lines; the native control in the accent, 1.25 times the text size). Not built: the checkbox
   that dom.js draws itself, and the radios that look like cards or a segmented row (preferences, settings); both hide
   the native input, so they belong to a "choice" component with its own decision. Next in the census's order:
   avatar (one direct use; wait for a second) and the layout primitives. Each takes a variant only where the first
   consumer uses it. Done too: `menu` and `sheet` (`menu(trigger, items, { label, align })` wraps the trigger and opens a
   native popover anchored under it, so Escape, a click outside and the return of focus are the browser's; `sheet(items)`
   is the same list in a bottom dialog, `data-edge="bottom"`, closed by `closedby="any"`; 13 lines of CSS, 55 of script,
   the largest component; seen in Chrome 158 only: anchor positioning, `closedby`, arrows with wrap, Escape, choice,
   click outside, left alignment, dark theme; not seen: Firefox, Safari, a screen reader. The first consumer's check mark
   on the chosen item is not drawn, the chosen item is heavier and darker instead), and a shared `data.js` (`mark(el,
   data)`) that replaces the four copies of the `data-` loop: it cost 8 more lines and about 90 bytes gzip in all, since
   each file now has an import; decided for one place to fix over the smallest total. Earlier: `toast` (`toast(text, { tone, action, duration })`, a popover so it sits over a dialog;
   6 lines of CSS, 22 of script; token `dock` for the host's own bottom bar; `notice()` of the first consumer is left out,
   it has one use) and `tabs` (`tabs(items, current, choose, { label })`; `ws-tabs`, `ws-tab`; the factory keeps the
   selection, the tab order and the focus, arrows wrap; 7 lines of CSS, 38 of script, the largest script so far). And `dialog` (`ws-dialog` on the native `<dialog>`, with the parts `__header`,
   `__title`, `__body`, `__actions`; `dialog(children, { label, onclose, size })` opens it modally and removes it on
   close; 11 lines of CSS, 12 of script). Not built: closing a dialog on a click outside, which the first consumer's
   dialog does not do.
4. **Check that every theme sets every token a component uses.** Done when the gallery fails on a theme that leaves a
   token to its default. Why: the dark theme of the gallery lacked `--ws-surface`, so a card drew white on white; it was
   seen by eye, and a contrast check would also have caught it.
5. **Make a first theme set.** Done when two themes with different treatments, and the person's preferences, pass the
   gallery. Notes: the treatments a theme may choose are open in the contract.
6. **Adopt the library in the first consumer, one area at a time.** Done when its frame calls the library, the tokens
   are renamed to one prefix, none of its screens writes a card, field or chip of its own, and a test fails when one is
   added. Blocked by: 3. Notes: the first consumer's own `TODO.md` carries the area-by-area order.
7. **Settle the package name and the licence.** Done when both are written; it is Workspace's open entry too.
