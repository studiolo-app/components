// What the page says of each component, and how it shows it: a test fails when a component of src/ is not here.
// `of` is the component a part belongs to; `script` says it has one; `sample(c)` gives the preview, as HTML or as an element, and `c`
// holds the functions of the script a person is about to download.
const html = text => Object.assign(document.createElement('div'), { className: 'line', innerHTML: text });
const opens = (c, text, onclick) => Object.assign(document.createElement('button'), { type: 'button', className: 'plain', textContent: text, onclick });
const items = () => [{ label: 'Rename', onclick() {} }, { label: 'Duplicate', onclick() {} }, 'separator', { label: 'Archive', onclick() {} }];
const days = { previous: 'Back', next: 'Forward' };

export const CATALOGUE = [
  { group: 'Things to click', list: [
    { name: 'button', script: true, what: 'Quiet, primary, outline, danger', sample: () => '<button class="st-button" data-kind="primary">Save</button><button class="st-button" data-kind="outline">Preview</button><button class="st-button">Cancel</button><button class="st-button" data-kind="danger">Delete</button>' },
    { name: 'link', what: 'A link in a line of text', sample: () => '<p>Read <a class="st-link" href="#">how it works</a> before you start.</p>' },
    { name: 'navlink', what: 'An entry of a bar or a list of places', sample: () => '<a class="st-navlink" href="#" aria-current="page">Classes</a><a class="st-navlink" href="#">People</a><a class="st-navlink" href="#">Shelf</a>' },
    { name: 'menu', script: true, what: 'A list that opens under a button', sample: c => c.menu(opens(c, 'Open the menu'), items, { label: 'More', align: 'start' }) },
    { name: 'menu-check', of: 'menu', what: 'A tick beside the chosen entry', sample(c) { let chosen = 'Week'; return c.menu(opens(c, 'Choose a view'), () => ['Day', 'Week', 'Month'].map(label => ({ label, checked: label === chosen, onclick() { chosen = label; } })), { label: 'View', align: 'start' }); } },
    { name: 'sheet', of: 'menu', script: true, what: 'The same list at the bottom of a phone', sample: c => opens(c, 'Open the sheet', () => c.sheet(items(), { label: 'More' })) },
  ] },
  { group: 'Forms', list: [
    { name: 'field', what: 'Text, select and text area', sample: () => '<label>Name<input class="st-field" value="Clay for beginners"></label><label>Level<select class="st-field"><option>Beginners</option><option>All</option></select></label>' },
    { name: 'check', what: 'Tick boxes and radios', sample: () => '<label class="row"><input type="checkbox" class="st-check" checked> Tools included</label><label class="row"><input type="radio" name="check" class="st-check" checked> Morning</label><label class="row"><input type="radio" name="check" class="st-check"> Evening</label>' },
    { name: 'choice', what: 'A radio drawn as a card or a row', sample: () => '<div class="st-choices"><label class="st-choice"><input type="radio" name="choice" checked>One class</label><label class="st-choice"><input type="radio" name="choice">A course</label></div>' },
    { name: 'date', script: true, what: 'The browser’s date field with a calendar, for a day or a period', sample(c) { const one = html('<span class="st-date"><input type="date" aria-label="Day" value="2027-03-11"><button type="button" aria-label="Choose a day">▾</button></span><span class="st-date"><input type="date" aria-label="From" value="2027-03-08"><input type="date" aria-label="To" value="2027-03-12"><button type="button" aria-label="Choose a period">▾</button></span>'); for (const host of one.children) c.date(host, days); return one; } },
  ] },
  { group: 'Over the page', list: [
    { name: 'dialog', script: true, what: 'A window that asks for an answer', sample: c => opens(c, 'Open the dialog', () => { const close = Object.assign(document.createElement('button'), { type: 'button', className: 'st-button', textContent: 'Close' }); const body = html('This class has four people in it.'); body.className = 'st-dialog__body'; const foot = html(''); foot.className = 'st-dialog__actions'; foot.append(close); const head = html('<h2 class="st-dialog__title">Delete the class?</h2>'); head.className = 'st-dialog__header'; c.dialog([head, body, foot], { label: 'Delete the class?', close }); }) },
    { name: 'toast', script: true, what: 'A short message, with Undo', sample: c => opens(c, 'Show a toast', () => c.toast('Saved', { action: { label: 'Undo', onclick() {} } })) },
    { name: 'toast-close', of: 'toast', script: true, what: 'A button that closes it', sample: c => opens(c, 'A toast to close', () => c.toast('Nothing was sent', { duration: 0, parts: [c.close(Object.assign(document.createElement('button'), { type: 'button', ariaLabel: 'Close', textContent: '×' }))] })) },
    { name: 'toast-bar', of: 'toast', what: 'A bar for the time that is left', sample: c => opens(c, 'A toast with a bar', () => c.toast('Saved', { bar: true })) },
    { name: 'toast-place', of: 'toast', what: 'Nine places on the screen', sample: c => opens(c, 'A toast at the top', () => c.toast('Saved', { y: 'top', x: 'end' })) },
  ] },
  { group: 'On the page', list: [
    { name: 'card', what: 'A box with a line around it', sample: () => '<div class="st-card">Bring an apron. The clay is ours.</div>' },
    { name: 'card-treatment', of: 'card', what: 'Five other looks, and an edge in colour', sample: () => '<div class="st-card" data-treatment="lifted">Lifted</div><div class="st-card" data-treatment="offset">Offset</div><div class="st-card" data-treatment="filled">Filled</div><div class="st-card" data-edge="start">Edge</div>' },
    { name: 'tabs', script: true, what: 'A row of tabs the arrow keys move through', sample: c => c.tabs([{ id: 'week', label: 'Week', count: 4 }, { id: 'month', label: 'Month' }, { id: 'year', label: 'Year' }], 'week', () => {}, { label: 'Period' }) },
    { name: 'chip', what: 'A label, a state, a filter', sample: () => '<span class="st-chip" data-dot="positive">Open</span><span class="st-chip" data-dot="attention">2 places</span><button type="button" class="st-chip" aria-pressed="true">All levels</button><button type="button" class="st-chip" aria-pressed="false">Beginners</button>' },
    { name: 'avatar', what: 'A person’s initial in a circle', sample: () => '<span class="st-avatar" aria-hidden="true">I</span><span class="st-avatar" data-tone="accent" aria-hidden="true">M</span>' },
    { name: 'eyebrow', what: 'A small heading over a group', sample: () => '<h3 class="st-eyebrow">This week</h3>' },
    { name: 'skeleton', what: 'Bars while something loads', sample: () => '<div class="st-skeleton" role="status" aria-busy="true" aria-label="Loading"><div class="st-skeleton__bar" aria-hidden="true"></div><div class="st-skeleton__bar" aria-hidden="true"></div><div class="st-skeleton__bar" aria-hidden="true"></div></div>' },
    { name: 'empty', what: 'What to say when there is nothing', sample: () => '<div class="st-empty">No classes this week.</div>' },
    { name: 'layout', what: 'Columns, lines, grids and a readable width', sample: () => '<div class="st-grid" data-min="narrow" data-gap="tight"><i>one</i><i>two</i><i>three</i></div>' },
  ] },
];
export const ENTRIES = CATALOGUE.flatMap(({ list }) => list);

/** Themes to start from, as what each changes: colours as a light and a dark one. */
export const THEMES = {
  Studiolo: {},
  Slate: { ground: ['#f3f5f8', '#0e131a'], surface: ['#ffffff', '#161d27'], raised: ['#e6ebf2', '#212b38'], ink: ['#17202b', '#e6ecf3'], muted: ['#55637a', '#98a7bb'], rule: ['#d5dce6', '#2b3747'],
    accent: ['#1f5fd0', '#8ab4ff'], 'on-accent': ['#ffffff', '#0b1a33'], attention: ['#b3261e', '#ffb4a9'], radius: 8, pad: 1, gap: .75 },
  Print: { ground: ['#ffffff', '#101010'], surface: ['#ffffff', '#101010'], raised: ['#f1f1f1', '#262626'], ink: ['#111111', '#f5f5f5'], muted: ['#555555', '#b0b0b0'], rule: ['#111111', '#f5f5f5'],
    accent: ['#111111', '#f5f5f5'], 'on-accent': ['#ffffff', '#101010'], attention: ['#b3261e', '#ffb4a9'], radius: 0, line: 2, case: false, dot: false },
  Sweet: { ground: ['#fdf1f6', '#1d0f18'], surface: ['#ffffff', '#2a1723'], raised: ['#fbe3ed', '#3a2231'], ink: ['#3a1830', '#f8e6ef'], muted: ['#7d5670', '#c9a3b8'], rule: ['#f3cfdf', '#4a2d3f'],
    accent: ['#b4236b', '#ff8fc0'], 'on-accent': ['#ffffff', '#3a0d24'], attention: ['#b3261e', '#ffb4a9'], positive: ['#1f6f5c', '#7fc79a'], radius: 28, pad: 1.6 },
};
/** Text on its ground, in every place the components write it. */
export const READ = [['ink', 'ground'], ['ink', 'surface'], ['ink', 'raised'], ['muted', 'ground'], ['muted', 'surface'], ['accent', 'surface'], ['on-accent', 'accent'], ['attention', 'surface'], ['on-accent', 'attention']];
