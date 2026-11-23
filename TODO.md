# Workspace components — TODO

Only work whose outcome can be checked now. One outcome per entry, with `Done when`. A finished entry is deleted.

## Now

### Confirm the contract
- **Why:** the rules (6 to 10) and the budgets are decided; three **[proposal]** are left in `docs/contract.md` and each waits
  for something that is not built: the tokens (13 of those listed are not in `tokens.css`, `focus-color` among them, which has a fallback instead), the five layout primitives (built, with
  what the contract left unsaid) and the first set (the notice is not built; `skeleton` and the empty state are, and
  its name and `data-tone="error"` are the owner's to confirm).
- **Done when:** each of the three is confirmed, changed or dropped by the owner, and the tag becomes **[decided]**.

### Try the other browsers
- **Why:** the focus ring, the right-to-left pass, the close part, the forced-colours rules and the sizes in percent were seen in Chrome 158 only, or not seen at all (`docs/contract.md`, "Browsers", "Accessibility"). Firefox and Safari were not tried, nor a phone whose toolbar hides.
- **Done when:** the gallery has been opened in Firefox and in Safari, or the owner says they are not required now; the six forced-colours rules are seen with the mode on (Chrome's rendering emulation or a Windows contrast theme); what fails is written in the contract (the menu's anchor positioning and the `self-` keywords are the first to look at).

## Next

0. **Try Tailwind as a build-time tool for the library only.** Done when two or three components (button, chip, toast) are
   written with it, compiled to plain CSS that a consumer loads with no Tailwind, and their bytes are measured against the
   files now in `src/` (concatenated and gzipped, comments out, as in `docs/contract.md`, "Cascade layers"). Why: its atomic
   classes say each declaration once; whether that beats the files now in `src/` on a closed set of components is not measured (without `base.css`, 2,900 B gzip of CSS in all). The contract
   (rules 1 and 3) and `CLAUDE.md` do not allow a dependency of the consumer, or a build tool that is not for checking, so the
   result goes to the owner before anything is adopted.

1. **Build the checks that need a browser:** the gallery (every component, variant and state, under every theme and
   preference), the container test and the keyboard test. Done when they run on one component and fail on a
   deliberately broken one. Notes: done, and run: the weight, no-literal, same-focus-ring, same-corner and token-exists checks (`tools/check.mjs`, 13
   tests, no browser). Done by hand, with a scratch page outside the repository: the comparison of the computed styles of the
   gallery before and after a change, with every overlay opened (`docs/contract.md`, "Cascade layers"); it is the first
   thing to make a check. Workspace's `harness/` already drives a real browser with no dependency; reuse its way of doing it,
   do not copy it.
2. **Accept the button.** Written and seen in a browser under three themes that differ only in token values: variants
   primary, outline, danger, small, pill and icon, the ones the first consumer uses; Enter and Space work, the factory writes
   no `undefined`. Done when the owner has seen the gallery (run a static server in the repository folder and open
   `gallery/index.html`). Notes: the size is relative (em), so a button is the size of the text around it; parity with the first
   consumer's sizes (its buttons are 14 px in a 16 px page) is checked when it adopts the button.
3. **Finish the first set and measure it.** Done when every component passes the checks and the sizes are written beside the
   budgets (`docs/contract.md`, "Budgets"). Blocked by: 1. Notes: built, with a page each (the
   comment at the head of its CSS) and seen in the gallery in Chrome 158 under light, dark, sharp and right-to-left: `button`,
   `card`, `eyebrow`, `link`, `navlink`, `field`, `chip` (with the status dot), `avatar`, `check`, `choice`, `skeleton`, the empty
   state, `tabs`, `menu` and `sheet`, `dialog`, `toast` with its optional parts, and the five layout primitives. Not seen: Firefox, Safari,
   a screen reader. Not built, for want of a use: an invalid state of the field (the first consumer writes errors as text), closing
   a dialog on a click outside (its dialog does not), the notice (entry 12). A component takes a variant only where the first
   consumer uses it.
4. **Check that every theme sets every token a component uses.** Done when the gallery fails on a theme that leaves a
   token to its default. Why: the dark theme of the gallery lacked `--ws-surface`, so a card drew white on white; it was
   seen by eye, and a contrast check would also have caught it. Notes: done, with no browser: a component cannot read a token that
   nothing defines (`tokenProblems`). What is left needs one: a theme that leaves a defined token to its default.
5. **Make a first theme set.** Done when two themes with different treatments, and the person's preferences, pass the
   gallery. Notes: the treatments a theme may choose are open in the contract.
6. **Build what the first consumer still writes by hand, so it can delete its own.** The first consumer now draws its card, field,
   link, eyebrow, chip, check, button, dialog, menu, sheet, tabs, toast, loading and failure with the library (its `TODO.md` and
   `docs/design-guide.md`, "Components"). Entries 10, 12 and 14 are what it still writes itself, each with its count of uses (a
   piece enters on its second use, not its first: the count is the reason). Done when every entry below is built or refused by
   the owner with a reason, the first consumer has synced and deleted its copy of each, and its guard test
   (`component-guard.test.mjs`) lists no exception. Each piece follows the contract: a page (the comment at the head of its CSS) is
   approved before its code. Notes, for its next sync: `base.css` is gone, so its import and the `ws.base` layer go; a page loads
   the files it uses, and the new ones are `avatar`, `choice`, `navlink`, `menu-check`, `sheet` (with `sheet.js`, which `menu.js` no longer
   holds) and the toast's parts.
10. **The card's treatments, its edge and its small-heading style.** Why: the first consumer's themes choose flat, filled,
    outline, offset or lifted tiles, an accent edge on the top or the left, and capitals or not on the title; it writes
    them as `html[data-tile] .tile` rules in its own stylesheet, so a theme of the library does not reach them. Done when
    `data-treatment` and `data-edge` are on `ws-card` (the contract already says so), the owner has settled which
    treatments exist, and the first consumer maps its theme to them and drops its rules. Blocked by: 5.
12. **The notice.** Why: 1 use (a message with a title, a text and links, shown when an import ends), so it waits for a second use.
    Done when the owner has chosen: a variant of the toast (a title and links), a component of its own, or a piece the
    first consumer keeps, composed from `ws-card` and `ws-link`.
14. **Take into `tokens.css` the tokens the first consumer already sets.** Why: it writes `faint`, `neutral`, `secondary`,
    `font`, `display`, `title-weight`, `title-tracking`, `title-scale`, `accent-style`, `figure-weight` and
    `icon-stroke` under the `--ws-` prefix itself (listed in the contract's tokens table as proposals), and its own colour
    roles (income, expense and others) under the same prefix too, which the contract says an application's roles must not
    use. Done when the owner has confirmed which tokens enter, each has a default, and the first consumer's roles take
    a prefix of their own. Notes: this is the same decision as "Confirm the contract", under Now.
15. **Settle the package name and the licence.** Done when both are written; it is Workspace's open entry too.
