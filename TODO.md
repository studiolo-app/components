# Workspace components — TODO

Only work whose outcome can be checked now. One outcome per entry, with `Done when`. A finished entry is deleted.

## Now

### Confirm the contract
- **Why:** the rules (6 to 10) and the budgets are decided; three **[proposal]** are left in `docs/contract.md` and each waits
  for something that is not built: the tokens (13 of those listed are not in `tokens.css`, `focus-color` among them, which has a fallback instead), the four layout primitives (built, with
  what the contract left unsaid) and the first set (avatar and notice are not built; `skeleton` and the empty state are, and
  its name and `data-tone="error"` are the owner's to confirm).
- **Done when:** each of the three is confirmed, changed or dropped by the owner, and the tag becomes **[decided]**.

### Decide how a component is customised and how its optional features are split
- **Why:** the owner wants almost every aspect customisable (the toast: any corner, a progress bar, a close button with
  the keyboard) while the code stays light and unused features are absent. Today only 21 tokens exist and about 60
  fixed `em`/`rem` values sit inside the CSS files.
- **Done when:** the owner has chosen, and `docs/contract.md` says it: (a) three levels of customisation (global tokens;
  component tokens with a fallback, `var(--ws-toast-pad, .75em 1em)`; `data-*` for discrete choices); (b) optional
  features as separate modules and stylesheets that a component takes as `parts`, each with its own budget; (c) one shared
  file for placing an element on the screen (fixed, `inset: 0`, auto margins: 9 positions) for toast, dialog, sheet and
  a side drawer, with the menu's anchoring apart; (d) a shared `close` part for toast and dialog.
- **Notes:** order proposed: try the placement in a browser first (not yet tried); rebuild the toast on these rules
  (positions, progress bar by a CSS animation that pauses on hover and focus, a close button, Escape from inside it) and
  measure each part; only then apply the same to the other components.
  Stop and rethink the rule if the measured cost per token or part is high.

### Try the other browsers
- **Why:** `base.css`, the focus ring, the right-to-left pass and the close part the caller gives were seen in Chrome 158
  (`docs/contract.md`, "Browsers"). What is left: `dvh` has no badge of its own on the page read; Firefox and Safari were not tried.
- **Done when:** (a) the status of `dvh` is read from its own MDN page, or its use is replaced; (b) the gallery
  has been opened in Firefox and in Safari, or the owner says they are not required now, and what fails is written in the
  contract (the menu's anchor positioning and the `self-` keywords are the first to look at).

## Next

0. **Try Tailwind as a build-time tool for the library only.** Done when two or three components (button, chip, toast) are
   written with it, compiled to plain CSS that a consumer loads with no Tailwind, and their bytes are measured against the
   files now in `src/` (concatenated and gzipped, comments out, as in `docs/contract.md`, "Cascade layers"). Why: its atomic
   classes say each declaration once; whether that beats `base.css` on a closed set of components is not measured. The contract
   (rules 1 and 3) and `CLAUDE.md` do not allow a dependency of the consumer, or a build tool that is not for checking, so the
   result goes to the owner before anything is adopted.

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
   checked when it adopts the button. The focus ring is drawn by `base.css` from the focus tokens.
3. **Build the rest of the first set and measure it.** Done when every component passes the checks, and the sizes are
   written beside the budgets. Blocked by: 1 and 2. Notes: done and seen in the gallery under three themes: `card`
   (`ws-card`, CSS only, `data-pad="none"`; 4 lines, no script), `eyebrow` (3 lines) and `link` (5 lines; accent, or
   `data-tone="muted"`; also on a `<button>`), all CSS only, and `field` (`ws-field` on input, select and textarea; 6 lines; full width, `data-width="auto"`; no
   invalid state yet, since the first consumer writes errors as text and has none to style; the focus ring is drawn by `base.css`) and `chip` (`ws-chip`; 9 lines; a label on a span or a toggle on a button with
   `aria-pressed`, `data-size="small"`, `data-tone="muted|accent"`; always a pill, whatever the theme's radius). Not
   built: the status dot with a tone, which only one widget of the first consumer uses) and `check` (`ws-check` on a
   checkbox or a radio; 4 lines; the native control in the accent, 1.25 times the text size). Not built: the checkbox
   that dom.js draws itself, and the radios that look like cards or a segmented row (preferences, settings); both hide
   the native input, so they belong to a "choice" component with its own decision. Next in the census's order:
   avatar (one direct use; wait for a second). Built since: `skeleton` (`ws-skeleton`, `ws-skeleton__bar`; CSS only, 7 lines), the empty state (`ws-empty`, 4 lines) and the layout primitives (`layout.css`, 17 lines). Each takes a variant only where the first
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
6. **Build what the first consumer still writes by hand, so it can delete its own.** The first consumer now draws
   its card, field, link, eyebrow, chip, check, button, dialog, menu, sheet, tabs, toast, loading and failure with the
   library (its `TODO.md` and `docs/design-guide.md`, "Components"). Entries 7 to 13 are what it still writes itself, each
   with its count of uses (a piece enters on its second use, not its first: the count is the reason). Done when every entry below is built or refused by the owner
   with a reason, the first consumer has synced and deleted its copy of each, and its guard test
   (`component-guard.test.mjs`) lists no exception. Each piece follows the contract: a page (the comment at the head of its
   CSS) is approved before its code.
7. **Avatar.** Why: 3 uses in 2 files of the first consumer (the bar's member button, the people list, the account's
   holder chip): an initial, or an icon for "shared", in a circle. Done when `ws-avatar` exists with a size and a tone
   (accent, raised), takes its initial from the caller (the library holds no text), and passes the checks.
8. **A choice: a radio or a checkbox drawn as a card, a row, or one segment of a group.** Why: 7 files hide the native
   input and draw the choice (preferences, settings parts, invite and people roles, the profile quiz, the picker's doors
   and sizes, leave-the-group ways). Done when one component covers the card form and the segmented row, keeps the
   native input, its group and the keyboard, and takes `aria-checked`/`:checked` as its state. Notes: the segmented row
   and `tabs` look alike; decide whether they are one component.
9. **A status mark: a dot with a tone, beside a word.** Why: 6 places (a file's status, an import's tag, a verdict, a
   member's state, a service's state, the page's "held" and "stale" notes); the chip has no dot. Done when the dot and its
   tones (positive, attention, neutral, accent) exist with the chip or on their own, the tone is a token and never the
   only carrier of the meaning, and the contract says how a theme turns it into a stamp or a plain word (the first
   consumer's themes have a "how a status is said" choice).
10. **The card's treatments, its edge and its small-heading style.** Why: the first consumer's themes choose flat, filled,
    outline, offset or lifted tiles, an accent edge on the top or the left, and capitals or not on the title; it writes
    them as `html[data-tile] .tile` rules in its own stylesheet, so a theme of the library does not reach them. Done when
    `data-treatment` and `data-edge` are on `ws-card` (the contract already says so), the owner has settled which
    treatments exist, and the first consumer maps its theme to them and drops its rules. Blocked by: 5.
11. **Small gaps of existing components.** Each is a variant or a part, asked one by one: the skeleton's block height
    (17 calls give a height: a card is a bar of 4 to 16 rem); a check mark on the chosen item of a menu (the first
    consumer drew it, the library only darkens the item); a field with a round shape (6 places: a search, a filter, a date
    in a line) and a field that edits in place, with no border until it is touched (1 place); a quiet `data-size` for
    the toast over a phone's bottom bar (the token `dock` exists: the first consumer sets it); `describedAction`, a
    button with a sentence under it (9 calls in 3 files), which a stack of a button and a line may already cover.
    Done when each is built, refused or written as the way to compose it in `docs/contract.md`.
12. **The notice.** Why: 1 use (a message with a title, a text and links, shown when an import ends), so it waits for a second use.
    Done when the owner has chosen: a variant of the toast (a title and links), a component of its own, or a piece the
    first consumer keeps, composed from `ws-card` and `ws-link`.
13. **Navigation tabs: links that mark the current one with `aria-current`.** Why: the first consumer's top bar and
    its phone tab bar are links, not a tab list, so `tabs` does not fit; its themes choose how the current entry is marked
    (a pill, an underline, a block, plain). Done when the owner has decided whether this is a component (a `nav` with
    `ws-nav`) or the frame's, and, if it is a component, its marks are `data-` choices.
14. **Take into `tokens.css` the tokens the first consumer already sets.** Why: it writes `faint`, `neutral`, `secondary`,
    `font`, `display`, `title-weight`, `title-tracking`, `title-scale`, `accent-style`, `figure-weight` and
    `icon-stroke` under the `--ws-` prefix itself (listed in the contract's tokens table as proposals), and its own colour
    roles (income, expense and others) under the same prefix too, which the contract says an application's roles must not
    use. Done when the owner has confirmed which tokens enter, each has a default, and the first consumer's roles take
    a prefix of their own. Notes: this is the same decision as "Confirm the contract", under Now.
15. **Settle the package name and the licence.** Done when both are written; it is Workspace's open entry too.
