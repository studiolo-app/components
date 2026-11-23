# Studiolo components — TODO

Only work whose outcome can be checked now. One outcome per entry, with `Done when`. A finished entry is deleted.

## Now

### Confirm the contract
- **Why:** the rules (6 to 10) and the budgets are decided; three **[proposal]** are left in `docs/contract.md` and each waits
  for something that is not built: the tokens (13 of those listed are not in `tokens.css`, `focus-color` among them, which has a fallback instead), the five layout primitives (built, with
  what the contract left unsaid) and the first set (the notice is not built; `skeleton` and the empty state are, and
  its name and `data-tone="error"` are the owner's to confirm).
- **Done when:** each of the three is confirmed, changed or dropped by the owner, and the tag becomes **[decided]**.

## Next

1. **Widen the checks that need a browser.** `npm run check:browser` exists (`tools/gallery.mjs`, `tools/browser.mjs`; Firefox by WebDriver BiDi, no dependency; `docs/contract.md`, "How it is checked"): twelve checks of what a person does, and it fails on a copy with a component broken on purpose. Done when four more run and each fails on a copy broken on purpose: (a) the comparison of the computed styles of the gallery before and after a change, with every overlay open, which is done by hand today with a scratch page outside the repository (`docs/contract.md`, "Cascade layers"); (b) the container test (each component in an isolated container, the computed styles equal to the page's); (c) the keyboard test of every component; (d) the gallery failing on a console error, a sideways scroll or a target under 24 px.
2. **Build what the first consumer still writes by hand, so it can delete its own.** The first consumer now draws its card, field,
   link, eyebrow, chip, check, button, dialog, menu, sheet, tabs, toast, loading and failure with the library (its `TODO.md` and
   `docs/design-guide.md`, "Components"). Entries 3, 4 and 5 are what it still writes itself, each with its count of uses (a
   piece enters on its second use, not its first: the count is the reason). Done when every entry below is built or refused by
   the owner with a reason, the first consumer has synced and deleted its copy of each, and its guard test
   (`component-guard.test.mjs`) lists no exception. Each piece follows the contract: a page (the comment at the head of its CSS) is
   approved before its code. Notes, for its next sync: `base.css` is gone, so its import and the `st.base` layer go; a page loads
   the files it uses, and the new ones are `avatar`, `choice`, `navlink`, `menu-check`, `sheet` (with `sheet.js`, which `menu.js` no longer
   holds), the toast's parts and `card-treatment`; and the tokens `measure` and `shadow` and the class `st-measure` are new.
3. **The first consumer takes the card's treatments.** Why: its themes choose flat, filled, outline, offset or lifted tiles, an accent edge on the top or the left, and capitals or not on the title, and it writes them as `html[data-tile] .tile` rules in its own stylesheet, so a theme of the library does not reach them. The library has them now (`card-treatment.css`, `data-treatment`, `data-edge`; `docs/contract.md`, "Tokens"), and the capitals are the eyebrow's token `case`. Done when the first consumer loads the file, writes the attributes from its theme, accepts the shadows as the library draws them (not its own) and drops its rules.
4. **The notice.** Why: 1 use (a message with a title, a text and links, shown when an import ends), so it waits for a second use.
    Done when the owner has chosen: a variant of the toast (a title and links), a component of its own, or a piece the
    first consumer keeps, composed from `st-card` and `st-link`.
5. **Take into `tokens.css` the tokens the first consumer already sets.** Why: it writes `faint`, `neutral`, `secondary`,
    `font`, `display`, `title-weight`, `title-tracking`, `title-scale`, `accent-style`, `figure-weight` and
    `icon-stroke` under the `--st-` prefix itself (listed in the contract's tokens table as proposals), and its own colour
    roles (income, expense and others) under the same prefix too, which the contract says an application's roles must not
    use. Done when the owner has confirmed which tokens enter, each has a default, and the first consumer's roles take
    a prefix of their own. Notes: this is the same decision as "Confirm the contract", under Now.
6. **Settle the licence.** Done when it is written; it is Studiolo's open entry too. The package is named `components` (the owner, 2026-11-23).
7. **Test in Safari.** Not a priority (the owner, 2026-11-23). Done when the gallery has been opened in Safari and what fails is written in the contract (the menu's anchor positioning and the `self-` keywords are the first to look at), or the owner drops it.
