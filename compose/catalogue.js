// What the page says of each component and how it shows it: a test fails when a component of src/ is not here.
// `title` and `what` are for a person; `of` is the component a part belongs to; `script` says it has one; `html` and `js` are what to write in a
// page. `sample(c, has)` is what the card shows, as HTML, an element or a list of them: `c` holds the functions of the composed script, and
// `has(name)` says whether a part is chosen, so a card shows the parts a person takes.
const opens = (textContent, onclick) => Object.assign(document.createElement('button'), { type: 'button', className: 'st-button try', textContent, onclick });
const action = (text, kind) => { const el = Object.assign(opens(text), { className: 'st-button' }); if (kind) el.dataset.kind = kind; return el; };
/** What opens over the page, as it looks when it is open: a picture made of the real classes, with the button that opens the real one beside it. */
const still = innerHTML => Object.assign(document.createElement('div'), { className: 'still', inert: true, innerHTML });
const entries = ['Rename', 'Duplicate', 'Archive'].map(label => ({ label, onclick() {} }));

export const CATALOGUE = [
  { group: 'Things to click', list: [
    { name: 'button', script: true, title: 'Button', what: 'Quiet, primary, outline, danger', html: '<button type="button" class="st-button" data-kind="primary">Save</button>',
      sample: () => '<button type="button" class="st-button" data-kind="primary">Save</button><button type="button" class="st-button" data-kind="outline">Preview</button><button type="button" class="st-button" data-kind="danger">Delete</button>' },
    { name: 'link', title: 'Link in a text', what: 'Underlined, in your colour', html: '<a class="st-link" href="/help">how it works</a>', sample: () => '<p>Read <a class="st-link" href="#">how it works</a> first.</p>' },
    { name: 'navlink', title: 'Page links', what: 'The current page is marked', html: '<a class="st-navlink" href="/classes" aria-current="page">Classes</a>\n<a class="st-navlink" href="/people">People</a>',
      sample: () => '<a class="st-navlink" href="#" aria-current="page">Classes</a><a class="st-navlink" href="#">People</a><a class="st-navlink" href="#">Shelf</a>' },
    { name: 'tabs', script: true, title: 'Tabs', what: 'The arrow keys move through them', html: '<div id="row"></div>\n<section id="week">…</section>\n<section id="month">…</section>',
      js: "document.querySelector('#row').append(tabs([\n  { id: 'week', label: 'Week', panel: document.querySelector('#week') },\n  { id: 'month', label: 'Month', panel: document.querySelector('#month') },\n]));",
      sample: c => c.tabs([{ id: 'week', label: 'Week', count: 4 }, { id: 'month', label: 'Month' }, { id: 'year', label: 'Year' }], 'week', null, { label: 'Period' }) },
  ] },
  { group: 'Forms', list: [
    { name: 'field', title: 'Text field', what: 'Text, select and text area', html: '<label>Name <input class="st-field" name="name"></label>', sample: () => '<label class="named">Name<input class="st-field" value="Clay for beginners"></label>' },
    { name: 'check', title: 'Tick box', what: 'Ticks and radios', html: '<label><input type="checkbox" class="st-check" name="tools"> Tools included</label>',
      sample: () => '<label class="st-row" data-gap="tight"><input type="checkbox" class="st-check" checked>Tools</label><label class="st-row" data-gap="tight"><input type="radio" name="check" class="st-check" checked>Day</label><label class="st-row" data-gap="tight"><input type="radio" name="check" class="st-check">Evening</label>' },
    { name: 'choice', title: 'Choice', what: 'A radio drawn as a card', html: '<div class="st-choices">\n  <label class="st-choice"><input type="radio" name="kind" checked>One class</label>\n  <label class="st-choice"><input type="radio" name="kind">A course</label>\n</div>',
      sample: () => '<div class="st-choices"><label class="st-choice"><input type="radio" name="choice" checked>One class</label><label class="st-choice"><input type="radio" name="choice">A course</label></div>' },
    { name: 'date', script: true, title: 'Date', what: 'A day or a period, with a calendar', html: '<span class="st-date"><input type="date" name="day"><button type="button" aria-label="Choose a day">▾</button></span>', js: "date(document.querySelector('.st-date'), { previous: 'Back', next: 'Forward' });",
      sample: c => c.date(Object.assign(document.createElement('span'), { className: 'st-date', innerHTML: '<input type="date" aria-label="Day" value="2027-03-11"><button type="button" aria-label="Choose a day">▾</button>' }), { previous: 'Back', next: 'Forward' }) },
  ] },
  { group: 'Over the page', list: [
    { name: 'menu', script: true, title: 'Menu', what: 'A list that opens under a button', html: '<button type="button" id="more">More</button>', js: "menu(document.querySelector('#more'), [\n  { label: 'Rename', onclick: rename },\n  { label: 'Help', href: '/help' },\n]);",
      sample(c, has) {
        let chosen = 'Duplicate';
        const items = () => has('menu-check') ? entries.map(({ label }) => ({ label, checked: label === chosen, onclick() { chosen = label; } })) : entries;
        return [c.menu(opens('Open the menu'), items, { align: 'start' }), has('sheet') && opens('Open the sheet', () => c.sheet(items(), { label: 'More' })),
          still(`<div class="st-menu"><span class="st-menu__item"><span class="st-menu__label">Rename</span></span><span class="st-menu__item"${has('menu-check') ? ' aria-checked="true"' : ''}><span class="st-menu__label">Duplicate</span></span></div>`)];
      } },
    { name: 'menu-check', of: 'menu', title: 'Tick', what: 'A tick beside the chosen entry', js: "menu(document.querySelector('#view'), () => [\n  { label: 'Day', checked: view === 'day', onclick: day },\n  { label: 'Week', checked: view === 'week', onclick: week },\n]);" },
    { name: 'sheet', of: 'menu', script: true, title: 'Phone sheet', what: 'The same list at the bottom of a phone', js: "sheet([{ label: 'Rename', onclick: rename }], { label: 'More' });" },
    { name: 'dialog', script: true, title: 'Dialog', what: 'A window that asks for an answer', js: "const cancel = document.createElement('button');\ncancel.textContent = 'Cancel';\n\ndialog('It has four people in it.', { title: 'Delete the class?', actions: [cancel] });",
      sample: c => [still('<div class="st-dialog"><div class="st-dialog__header"><b class="st-dialog__title">Delete the class?</b></div><div class="st-dialog__body">It has four people in it.</div><div class="st-dialog__actions"><span class="st-button">Cancel</span><span class="st-button" data-kind="primary">Delete</span></div></div>'),
        opens('Open the dialog', () => c.dialog('It has four people in it.', { title: 'Delete the class?', actions: [action('Cancel'), action('Delete', 'primary')] }))] },
    { name: 'toast', script: true, title: 'Toast', what: 'A short message, with Undo', js: "toast('Saved', { action: { label: 'Undo', onclick: undo } });",
      sample: (c, has) => [still(`<div class="st-toast"${has('toast-bar') ? ' data-bar="true"' : ''}>Saved<span class="st-toast__action">Undo</span>${has('toast-close') ? '<span class="st-toast__close">×</span>' : ''}</div>`),
        opens('Show a toast', () => c.toast('Saved', { action: { label: 'Undo', onclick() {} }, bar: has('toast-bar') || undefined, ...(has('toast-place') && { y: 'top', x: 'end' }),
          parts: has('toast-close') ? [c.close(Object.assign(document.createElement('button'), { type: 'button', ariaLabel: 'Close', textContent: '×' }))] : [] }))] },
    { name: 'toast-close', of: 'toast', script: true, title: 'Close', what: 'A button that closes it', js: "const shut = document.createElement('button');\nshut.textContent = '×';\nshut.ariaLabel = 'Close';\n\ntoast('Saved', { parts: [close(shut)] });" },
    { name: 'toast-bar', of: 'toast', title: 'Time bar', what: 'A bar for the time that is left', js: "toast('Saved', { bar: true });" },
    { name: 'toast-place', of: 'toast', title: 'Nine places', what: 'Anywhere on the screen', js: "toast('Saved', { y: 'top', x: 'end' });" },
  ] },
  { group: 'On the page', list: [
    { name: 'card', title: 'Card', what: 'A box with a line around it', html: '<div class="st-card">Bring an apron. The clay is ours.</div>',
      sample: (c, has) => has('card-treatment') ? '<div class="st-card" data-treatment="lifted">Lifted</div><div class="st-card" data-treatment="offset">Offset</div><div class="st-card" data-edge="start">Edge</div>' : '<div class="st-card">Bring an apron. The clay is ours.</div>' },
    { name: 'card-treatment', of: 'card', title: 'Five looks', what: 'Five other looks, and an edge in colour', html: '<div class="st-card" data-treatment="lifted">…</div>\n<div class="st-card" data-edge="start">…</div>' },
    { name: 'chip', title: 'State or filter', what: 'A label, with a dot or pressed', html: '<span class="st-chip" data-dot="positive">Open</span>\n<button type="button" class="st-chip" aria-pressed="true">All levels</button>',
      sample: () => '<span class="st-chip" data-dot="positive">Open</span><button type="button" class="st-chip" aria-pressed="true">All levels</button><button type="button" class="st-chip" aria-pressed="false">Beginners</button>' },
    { name: 'avatar', title: 'Initial', what: 'A person, in a circle', html: '<span class="st-avatar" aria-hidden="true">I</span> Irene', sample: () => '<span class="st-avatar" aria-hidden="true">I</span><span class="st-avatar" data-tone="accent" aria-hidden="true">M</span><span class="st-avatar" aria-hidden="true">T</span>' },
    { name: 'eyebrow', title: 'Small heading', what: 'Over a group of things', html: '<h2 class="st-eyebrow">This week</h2>', sample: () => '<p class="st-eyebrow">This week</p>' },
    { name: 'skeleton', title: 'Loading', what: 'Bars while something arrives', html: '<div class="st-skeleton" role="status" aria-busy="true" aria-label="Loading">\n  <div class="st-skeleton__bar" aria-hidden="true"></div>\n  <div class="st-skeleton__bar" aria-hidden="true"></div>\n</div>',
      sample: () => '<div class="st-skeleton" aria-hidden="true"><div class="st-skeleton__bar"></div><div class="st-skeleton__bar"></div><div class="st-skeleton__bar"></div></div>' },
    { name: 'empty', title: 'Nothing here', what: 'What to say when a list is empty', html: '<div class="st-empty">No classes this week.</div>', sample: () => '<div class="st-empty">No classes this week.</div>' },
    { name: 'layout', title: 'Layout', what: 'Columns, lines and grids', html: '<div class="st-grid" data-min="narrow" data-gap="tight">…</div>\n<div class="st-row">…</div>\n<div class="st-stack">…</div>',
      sample: () => '<div class="st-stack" data-gap="tight" aria-hidden="true"><i></i><div class="st-row" data-gap="tight"><i></i><i></i><i></i></div></div>' },
  ] },
];
export const ENTRIES = CATALOGUE.flatMap(({ list }) => list);

/** Choices to start from. The first is the one of who arrives with no choice in the address. */
export const SETS = {
  'A booking form': ['button', 'field', 'check', 'date', 'toast'],
  'A list with filters': ['tabs', 'card', 'chip', 'avatar', 'empty'],
  'A site header': ['link', 'navlink', 'menu', 'avatar'],
  Everything: ENTRIES.map(({ name }) => name),
  'Nothing yet': [],
};

/** Themes to start from, as what each changes: colours as a light and a dark one. */
export const THEMES = {
  Studiolo: {},
  Slate: { ground: ['#f3f5f8', '#0e131a'], surface: ['#ffffff', '#161d27'], raised: ['#e6ebf2', '#212b38'], ink: ['#17202b', '#e6ecf3'], muted: ['#55637a', '#98a7bb'], rule: ['#d5dce6', '#2b3747'],
    accent: ['#1f5fd0', '#8ab4ff'], 'on-accent': ['#ffffff', '#0b1a33'], attention: ['#b3261e', '#ffb4a9'], radius: 8, pad: 1, gap: .75 },
  Print: { ground: ['#ffffff', '#101010'], surface: ['#ffffff', '#101010'], raised: ['#f1f1f1', '#262626'], ink: ['#111111', '#f5f5f5'], muted: ['#555555', '#b0b0b0'], rule: ['#111111', '#f5f5f5'],
    accent: ['#111111', '#f5f5f5'], 'on-accent': ['#ffffff', '#101010'], attention: ['#b3261e', '#ffb4a9'], radius: 0, line: 2, case: false, dot: false, pill: false },
  Sweet: { ground: ['#fdf1f6', '#1d0f18'], surface: ['#ffffff', '#2a1723'], raised: ['#fbe3ed', '#3a2231'], ink: ['#3a1830', '#f8e6ef'], muted: ['#7d5670', '#c9a3b8'], rule: ['#f3cfdf', '#4a2d3f'],
    accent: ['#b4236b', '#ff8fc0'], 'on-accent': ['#ffffff', '#3a0d24'], attention: ['#b3261e', '#ffb4a9'], positive: ['#1f6f5c', '#7fc79a'], radius: 28, pad: 1.6 },
};
/** Text on its ground, in every place the components write it. */
export const READ = [['ink', 'ground'], ['ink', 'surface'], ['ink', 'raised'], ['muted', 'ground'], ['muted', 'surface'], ['accent', 'surface'], ['on-accent', 'accent'], ['attention', 'surface'], ['on-accent', 'attention']];
