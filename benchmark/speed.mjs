// How fast each date calendar is made, opens and turns a month, and how fast a dialog, a toast, a row of tabs and a menu show: one page for
// each library, the same loop in all.
//   node speed.mjs            in Firefox, without a window (tools/browser.mjs finds it), and prints the table
//   node speed.mjs --serve    gives an address to open in any other browser; the page runs the same loop and shows the same table
// A figure is the time of the call and of the layout it causes, read at once (`getBoundingClientRect`). Of the repeats of a round the
// low quartile is kept, and of five rounds, each in another order, the middle one. A round is dropped with an error if the calendar did not open or the month did not change.
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { launch } from '../tools/browser.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
// each: how to put the calendar on an input, open it, find its panel, go to the next month, close it; `field` writes the markup a library
// asks for around the input, which a page has before any script runs, so it is not timed
const LIBRARIES = {
  ours: [`import { date } from '../src/date.js'; export default { field(input) { const host = document.createElement('span'), button = document.createElement('button'); host.className = 'st-date'; input.type = 'date';
    button.type = 'button'; button.ariaLabel = 'Choose'; input.before(host); host.append(input, button); return host; }, attach: host => date(host, { previous: 'Back', next: 'Forward' }),
    open: host => host.querySelector('button').click(), panel: host => host.querySelector('.st-date__panel'), close: host => host.querySelector('.st-date__panel').hidePopover(),
    next(host) { const arrow = host.querySelector('.st-date__panel').firstChild.lastChild; arrow.focus(); arrow.click(); } };`, ['../src/tokens.css', '../src/date.css']],
  'tiny-date-picker': [`import T from 'tiny-date-picker'; export default { attach: input => T({ input }), open: p => p.opts.input.click(), panel: p => p.root, next: p => p.root.querySelector('.dp-next').click(),
    close: () => document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })) };`, ['tiny-date-picker/dist/tiny-date-picker.css']],
  '@handsontable/pikaday': [`import P from '@handsontable/pikaday'; export default { attach: field => new P({ field }), open: p => p.show(), panel: p => p.el, next: p => p.nextMonth(), close: p => p.hide() };`, ['@handsontable/pikaday/css/pikaday.css']],
  pikaday: [`import P from 'pikaday'; export default { attach: field => new P({ field }), open: p => p.show(), panel: p => p.el, next: p => p.nextMonth(), close: p => p.hide() };`, ['pikaday/css/pikaday.css']],
  'js-datepicker': [`import J from 'js-datepicker'; export default { attach: input => J(input), open: p => p.show(), panel: p => p.calendarContainer, next: p => p.calendar.querySelector('.qs-right').click(), close: p => p.hide() };`, ['js-datepicker/dist/datepicker.min.css']],
  'vanillajs-datepicker': [`import D from 'vanillajs-datepicker/Datepicker'; export default { attach: input => new D(input), open: p => p.show(), panel: p => p.picker.element, next: p => p.picker.element.querySelector('.next-button').click(), close: p => p.hide() };`, ['vanillajs-datepicker/dist/css/datepicker.css']],
  litepicker: [`import L from 'litepicker/dist/nocss/litepicker.js'; const Picker = [L?.Litepicker, L?.default, L, globalThis.Litepicker].find(x => typeof x === 'function') ?? globalThis.Litepicker;
    export default { attach: element => new Picker({ element }), open: p => p.show(), panel: p => p.ui, next: p => p.ui.querySelector('.button-next-month').click(), close: p => p.hide() };`, ['litepicker/dist/css/litepicker.css']],
  'air-datepicker': [`import A from 'air-datepicker'; export default { attach: input => new A(input), open: p => p.show(), panel: p => p.$datepicker, next: p => p.next(), close: p => p.hide() };`, ['air-datepicker/air-datepicker.css']],
  flatpickr: [`import F from 'flatpickr'; export default { attach: input => F(input), open: p => p.open(), panel: p => p.calendarContainer, next: p => p.changeMonth(1), close: p => p.close() };`, ['flatpickr/dist/flatpickr.css']],
  'vanilla-calendar-pro': [`import { Calendar } from 'vanilla-calendar-pro'; export default { attach(input) { const c = new Calendar(input, { inputMode: true }); c.init(); return c; }, open: c => c.show(), panel: c => c.context.mainElement,
    next: c => c.context.mainElement.querySelector('[data-vc-arrow=next]').click(), close: c => c.hide() };`, ['vanilla-calendar-pro/styles/index.css']],
};
// each: what a page has ready (`ready`), the one act that is timed (`act`, which gives the element to look at), and what puts it back (`end`).
// The other libraries of a dialog and of a menu find their markup written; ours makes it in the act.
const TWO = '<button type="button">Cancel</button><button type="button">Delete</button>', FIVE = ['Rename', 'Duplicate', 'Move', 'Share', 'Archive'];
const OTHERS = {
  dialog: {
    ours: [`import { dialog } from '../src/dialog.js'; import { button } from '../src/button.js'; export default { ready: () => {}, act: () => dialog('It has four people in it.', { title: 'Delete the class?', actions: [button('Cancel'), button('Delete')] }), end: (_, box) => box.close() };`, ['../src/tokens.css', '../src/button.css', '../src/dialog.css']],
    'a11y-dialog': [`import D from 'a11y-dialog'; export default { ready(here) { here.innerHTML = '<div id="d" class="over" aria-hidden="true" aria-labelledby="t"><div role="document"><h2 id="t">Delete the class?</h2><p>It has four people in it.</p>${TWO}</div></div>'; return new D(here.firstChild); }, act: d => (d.show(), d.$el), end: d => { d.hide(); d.destroy(); } };`, [], '.over{position:fixed;inset:0;background:#0006}.over[aria-hidden=true]{display:none}.over>div{width:20rem;margin:10rem auto;background:#fff;padding:1rem}'],
    micromodal: [`import M from 'micromodal'; export default { ready(here) { here.innerHTML = '<div id="d" class="over" aria-hidden="true"><div tabindex="-1"><div role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">Delete the class?</h2><p>It has four people in it.</p>${TWO}</div></div></div>'; return here.firstChild; }, act: el => (M.show('d'), el), end: () => { M.close('d'); M.removeModal('d'); } };`, [], '.over{position:fixed;inset:0;background:#0006;display:none}.over.is-open{display:block}.over>div{width:20rem;margin:10rem auto;background:#fff;padding:1rem}'],
  },
  toast: {
    ours: [`import { toast } from '../src/toast.js'; export default { ready: () => {}, act: () => toast('Saved'), end: (_, el) => el.remove() };`, ['../src/tokens.css', '../src/toast.css']],
    'toastify-js': [`import T from 'toastify-js/src/toastify-es.js'; export default { ready: () => {}, act() { const it = T({ text: 'Saved', duration: 3500 }); it.showToast(); return it.toastElement; }, end: (_, el) => el.remove() };`, ['toastify-js/src/toastify.css']],
    notyf: [`import { Notyf } from 'notyf'; export default { ready: () => globalThis.notes ??= new Notyf({ duration: 3500 }), act: notes => (notes.success('Saved'), document.querySelector('.notyf__toast')), end: notes => { notes.dismissAll(); document.querySelector('.notyf').replaceChildren(); } };`, ['notyf/notyf.min.css']],
  },
  tabs: {
    ours: [`import { tabs } from '../src/tabs.js'; export default { ready(here) { here.innerHTML = '<section>One</section><section>Two</section><section>Three</section>'; return here; }, act(here) { const row = tabs([...here.children].map((panel, i) => ({ id: i, label: 'Tab ' + i, panel }))); here.prepend(row); return row; }, end: () => {} };`, ['../src/tokens.css', '../src/tabs.css']],
    '@u-elements/u-tabs': [`import '@u-elements/u-tabs'; export default { ready: here => here, act(here) { here.innerHTML = '<u-tabs><u-tablist><u-tab>Tab 0</u-tab><u-tab>Tab 1</u-tab><u-tab>Tab 2</u-tab></u-tablist><u-tabpanel>One</u-tabpanel><u-tabpanel>Two</u-tabpanel><u-tabpanel>Three</u-tabpanel></u-tabs>'; return here.firstChild; }, end: () => {} };`, []],
  },
  menu: {
    ours: [`import { menu } from '../src/menu.js'; import { button } from '../src/button.js'; export default { ready(here) { const more = menu(button('More'), ${JSON.stringify(FIVE.map(label => ({ label })))}); here.append(more); return more; }, act: more => (more.click(), more.nextSibling), end: (_, list) => list.hidePopover() };`, ['../src/tokens.css', '../src/button.css', '../src/menu.css']],
    '@github/details-menu-element': [`import '@github/details-menu-element'; export default { ready(here) { here.innerHTML = '<details><summary>More</summary><details-menu role="menu">${FIVE.map(label => `<button type="button" role="menuitem">${label}</button>`).join('')}</details-menu></details>'; return here.firstChild; }, act: box => (box.firstChild.click(), box.lastChild), end: box => { box.open = false; } };`, [], 'details-menu{position:absolute;display:block;background:#fff;border:1px solid}details-menu button{display:block}'],
    'makeup-menu-button': [`import * as M from 'makeup-menu-button'; const Menu = [M.default?.default, M.default].find(it => typeof it === 'function'); export default { ready(here) { here.innerHTML = '<span class="menu-button"><button class="menu-button__button" type="button" aria-expanded="false" aria-haspopup="true">More</button><div class="menu-button__menu"><div role="menu">${FIVE.map(label => `<div role="menuitem"><span>${label}</span></div>`).join('')}</div></div></span>'; return { box: here.firstChild, it: new Menu(here.firstChild) }; }, act: ({ box }) => (box.firstChild.click(), box.lastChild), end: ({ box }) => box.firstChild.click() };`, [], '.menu-button__menu{position:absolute;display:none;background:#fff;border:1px solid}.menu-button__button[aria-expanded=true]~.menu-button__menu{display:block}'],
  },
};
const ACT = `
const now = () => performance.now(), pause = () => new Promise(done => setTimeout(done, 5)), low = all => all.sort((a, b) => a - b)[all.length >> 2];
globalThis.bench = async () => {
  const times = [], here = document.getElementById('here');
  for (let i = 0; i < 60; i++) {
    const state = lib.ready(here); await pause(); here.getBoundingClientRect();
    const start = now(), el = lib.act(state), box = el.getBoundingClientRect(); times.push(now() - start);
    if (box.height < 10) throw new Error('did not show'); lib.end(state, el); await pause(); here.replaceChildren();
  }
  return { time: low(times) };
};`;
const LOOP = `
const now = () => performance.now(), pause = () => new Promise(done => setTimeout(done, 5)), text = panel => (panel.shadowRoot ?? panel).textContent, low = all => all.sort((a, b) => a - b)[all.length >> 2];
globalThis.bench = async (rounds = 30, months = 40) => {
  const opening = [], month = [], making = [], here = document.getElementById('here');
  for (let i = 0; i < rounds; i++) {
    const input = document.createElement('input'); here.append(input); const field = lib.field?.(input) ?? input; await pause();
    here.getBoundingClientRect(); let start = now(); const it = lib.attach(field); here.getBoundingClientRect(); making.push(now() - start); await pause();
    start = now(); lib.open(it); lib.panel(it).getBoundingClientRect(); opening.push(now() - start); await pause();
    if (lib.panel(it).getBoundingClientRect().height < 100) throw new Error('did not open');
    if (i < 8) {
      const before = text(lib.panel(it)); start = now();
      for (let k = 0; k < months; k++) { lib.next(it); lib.panel(it).getBoundingClientRect(); }
      month.push((now() - start) / months);
      if (text(lib.panel(it)) === before) throw new Error('the month did not change');
    }
    lib.close(it); await pause(); here.replaceChildren();
  }
  return { making: low(making), opening: low(opening), month: low(month) };
};`;
const page = ([code, css, own = ''], loop = LOOP) => {
  const build = (contents, loader, format) => buildSync({ stdin: { contents, loader, resolveDir: here }, bundle: true, format, minify: true, write: false, logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' } }).outputFiles[0].text;
  const style = build(css.map(file => `@import "${file.startsWith('.') ? file : `./node_modules/${file}`}";`).join('\n'), 'css') + own;
  const script = build(`${code.replace('export default', 'const lib =')}\n${loop}`, 'js', 'iife').replaceAll('</script', '<\\/script');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><style>body{font:16px system-ui;padding:20px;min-height:900px}${style}</style><div id="here"></div><script>${script}</script>`;
};
const ALL = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Speed of the calendars</title><style>body{font:16px system-ui;padding:20px}iframe{width:1000px;height:800px;border:0}td,th{padding:.2em 1em;text-align:left}</style>
<p id="state">Running, keep this tab in front…</p><table id="table"></table><script type="module">
const names = ${JSON.stringify(Object.keys(LIBRARIES))}, others = ${JSON.stringify(Object.fromEntries(Object.entries(OTHERS).map(([job, list]) => [job, Object.keys(list)])))}, runs = {}, middle = all => all.sort((a, b) => a - b)[all.length >> 1];
// each round starts from another library: the first page a browser opens is the slowest, and it must not always be the same one
const turned = (list, by) => [...list.slice(by % list.length), ...list.slice(0, by % list.length)];
for (let round = 0; round < 5; round++) for (const name of [...turned(names, round * 2), ...Object.entries(others).flatMap(([job, list]) => turned(list, round).map(name => job + ' ' + name))]) {
  const frame = document.createElement('iframe'); frame.src = '/' + encodeURIComponent(name); document.body.append(frame); await new Promise(done => { frame.onload = done; });
  try { (runs[name] ??= []).push(await frame.contentWindow.bench()); } catch (error) { (runs[name] ??= []).push({ error: String(error) }); } frame.remove();
}
globalThis.results = names.map(name => { const error = runs[name].find(run => run.error)?.error; return error ? { name, error } : { name, making: +middle(runs[name].map(run => run.making)).toFixed(3), opening: +middle(runs[name].map(run => run.opening)).toFixed(2), month: +middle(runs[name].map(run => run.month)).toFixed(2), months: runs[name].map(run => +run.month.toFixed(2)).join(' ') }; }).sort((a, b) => a.month - b.month);
globalThis.results.others = Object.entries(others).flatMap(([job, list]) => list.map(name => { const all = runs[job + ' ' + name], error = all.find(run => run.error)?.error; return { job, name, ms: error ?? +middle(all.map(run => run.time)).toFixed(3) }; }).sort((a, b) => a.ms - b.ms));
state.textContent = navigator.userAgent;
table.innerHTML = '<tr><th>library<th>a month, ms<th>opening, ms<th>making, ms'; for (const row of results) { const line = table.insertRow(); for (const value of [row.name, row.month ?? row.error, row.opening ?? '', row.making ?? '']) line.insertCell().textContent = value; }
for (const row of results.others) { const line = table.insertRow(); for (const value of [row.job + ': ' + row.name, row.ms]) line.insertCell().textContent = value; }
</script>`;

const server = createServer((request, response) => {
  const name = decodeURIComponent(request.url.slice(1)), [job, ...rest] = name.split(' '), other = OTHERS[job]?.[rest.join(' ')], body = name === '' ? ALL : other ? page(other, ACT) : LIBRARIES[name] && page(LIBRARIES[name]);
  // cross-origin isolation: without it a browser rounds its clock to a tenth of a millisecond or more
  response.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }).end(body || '');
}).listen(0, '127.0.0.1');
await new Promise(done => server.on('listening', done));
const address = `http://127.0.0.1:${server.address().port}/`;
if (process.argv[2] === '--serve') console.log(address);
else {
  const browser = await launch({ width: 1100, height: 900, prefs: { 'privacy.reduceTimerPrecision': false } });
  try {
    await browser.go(address);
    let rows; while (!(rows = await browser.run('globalThis.results ?? null'))) await new Promise(done => setTimeout(done, 1000));
    console.table(rows); console.table(await browser.run('results.others'));
  } finally { browser.stop(); server.close(); }
}
