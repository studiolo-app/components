// The checks that need a real browser: the gallery is opened in Firefox and what a person does with it is done by script and by the pointer.
// `node tools/gallery.mjs [--root dir]` (`npm run check:browser`); the folder holds `src/` and `gallery/` (the repository by default), so a
// copy with a broken component can be checked to see the checks fail. Firefox is found by tools/browser.mjs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { firefoxPath, launch } from './browser.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

function serve(root) {
  const server = createServer(async (request, response) => {
    try {
      const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
      if (path.startsWith('..')) throw new Error('outside');
      const file = extname(path) ? path : join(path, 'index.html'); // a folder, with the last slash or without
      const body = await readFile(join(root, file));
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      response.end(body);
    } catch { response.writeHead(404); response.end(); }
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const MODULE = name => `import('/src/${name}.js')`;

/** A toast of .4 s, with a rule of the page on top of the library's own CSS: is it gone after .9 s? */
const toastGoes = css => `(async () => {
  const { toast } = await ${MODULE('toast')}; const style = document.createElement('style'); style.textContent = ${JSON.stringify(css)}; document.head.append(style);
  const el = toast('x', { duration: 400 }); await new Promise(r => setTimeout(r, 900));
  const gone = !document.body.contains(el); el.remove(); style.remove(); return gone; })()`;

export const checks = [
  ['the gallery draws its sections, each with buttons and cards', async page => page.run(`[...document.querySelectorAll('section')].length >= 4 && [...document.querySelectorAll('section')].every(s => s.querySelector('.st-button') && s.querySelector('.st-card'))`)],
  ['a toast goes by itself', async page => page.run(toastGoes(''))],
  ['a toast goes by itself when the page turns CSS animations off', async page => page.run(toastGoes('html *, html ::before, html ::after { animation: none !important; transition: none !important; }'))],
  ['a toast goes by itself when the page makes animations very short', async page => page.run(toastGoes('html *, html ::before, html ::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }'))],
  ['a toast stays while the pointer is on it and goes after', async page => {
    const [x, y] = await page.run(`(async () => { const { toast } = await ${MODULE('toast')}; window.__toast = toast('Hold on', { duration: 1200 }); const r = window.__toast.getBoundingClientRect(); return [Math.round((r.left + r.right) / 2), Math.round((r.top + r.bottom) / 2)]; })()`);
    await page.move(x, y); await pause(2200);
    const holds = await page.run('document.body.contains(window.__toast)');
    await page.move(5, 5); await pause(2000);
    return holds && await page.run('!document.body.contains(window.__toast)');
  }],
  ['a dialog opens modally and its close button removes it', async page => page.run(`(async () => {
    const { dialog } = await ${MODULE('dialog')}; const { button } = await ${MODULE('button')}; const close = button('x', null); const box = dialog(['text'], { label: 'd', close });
    const open = box.open; close.click(); await new Promise(r => setTimeout(r, 60)); return open && !document.body.contains(box); })()`)],
  ['a sheet stays on a click on its own padding and closes on a click above it', async page => {
    const [x, y] = await page.run(`(async () => { const { sheet } = await ${MODULE('sheet')}; const { button } = await ${MODULE('button')}; window.__sheet = sheet(Array.from({ length: 40 }, (_, i) => ({ label: 'item ' + i })), { label: 's', close: button('c', null) }); await new Promise(r => setTimeout(r, 100));
      window.__sheet.scrollTop = window.__sheet.scrollHeight;
      const r = window.__sheet.getBoundingClientRect(); return [Math.round(r.left) + 3, Math.round(r.top) + 3]; })()`);
    await page.click(x, y); await pause(300);
    const stays = await page.run('document.body.contains(window.__sheet)');
    await page.click(5, 5); await pause(300);
    return stays && await page.run('!document.body.contains(window.__sheet)');
  }],
  ['a menu under a trigger at the bottom of the page turns over and opens above it', async page => page.run(`(async () => {
    const { menu } = await ${MODULE('menu')}; const { button } = await ${MODULE('button')}; const trigger = button('menu', null);
    menu(trigger, () => Array.from({ length: 6 }, (_, i) => ({ label: 'item ' + i, onclick: () => {} })), { label: 'm' }); trigger.style.cssText = 'position:fixed;bottom:12px;left:20px'; document.body.append(trigger);
    trigger.click(); await new Promise(r => setTimeout(r, 250)); const panel = trigger.nextSibling, p = panel.getBoundingClientRect(), t = trigger.getBoundingClientRect();
    const above = panel.matches(':popover-open') && p.bottom <= t.top + 1; panel.hidePopover(); trigger.remove(); return above; })()`)],
  ['the arrow keys of tabs follow the direction of the text', async page => page.run(`(async () => {
    const { tabs } = await ${MODULE('tabs')}; const press = (list, key) => { list.children[0].focus(); list.children[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); };
    const items = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]; let ltr = '', rtl = '';
    const left = tabs(items, 'a', id => ltr = id); document.body.append(left); press(left, 'ArrowRight'); left.remove();
    const box = document.createElement('div'); box.dir = 'rtl'; const right = tabs(items, 'a', id => rtl = id); box.append(right); document.body.append(box); press(right, 'ArrowLeft'); box.remove();
    return ltr === 'b' && rtl === 'b'; })()`)],
];

/** A date component of its own on the page, as `window.__date`; `fields` are the attributes of its inputs. */
const makeDate = (fields, lang = 'en') => `(async () => { const { date } = await ${MODULE('date')}; window.__date?.closest('form').remove();
  const form = document.createElement('form'), host = document.createElement('span'), open = document.createElement('button'); form.lang = ${JSON.stringify(lang)}; form.style.cssText = 'position:fixed;z-index:9;top:20px;left:20px'; host.className = 'st-date';
  host.append(...${JSON.stringify(fields)}.map((field, i) => { const input = document.createElement('input'); input.type = 'date'; input.name = 'd' + i; for (const key in field) input.setAttribute(key, field[key]); return input; }), open);
  open.type = 'button'; open.ariaLabel = 'Open'; open.append('v'); form.append(host); document.body.append(form); window.__date = date(host, { previous: 'Back', next: 'Forward' });
  window.__say = () => [...host.querySelectorAll('input')].map(input => input.value).join(' '); window.__title = () => host.querySelector('.st-date__title').textContent;
  window.__day = value => [...host.querySelectorAll('.st-date__grid button')].find(cell => cell.value === value && !cell.hidden); const r = open.getBoundingClientRect(); return [Math.round((r.left + r.right) / 2), Math.round((r.top + r.bottom) / 2)]; })()`;
const KEY = { escape: '\uE00C', right: '\uE014', pageDown: '\uE00F' };

export const dateChecks = [
  ['a calendar opens on the chosen day, the keys move in it, Escape closes it and gives the focus back', async page => {
    await page.click(...await page.run(makeDate([{ value: '2024-01-30' }]))); await pause(150);
    const seen = [await page.run('document.activeElement.value')];
    for (const key of [KEY.right, KEY.right, KEY.pageDown]) { await page.press(key); seen.push(await page.run('document.activeElement.value')); }
    await page.press(KEY.escape); await pause(150);
    return seen.join(' ') === '2024-01-30 2024-01-31 2024-02-01 2024-03-01' && await page.run(`!document.querySelector('.st-date__panel:popover-open') && document.activeElement.ariaLabel === 'Open' && __say() === '2024-01-30'`);
  }],
  ['a month later is the last day of a shorter month', async page => {
    await page.click(...await page.run(makeDate([{ value: '2024-01-31' }]))); await pause(150); await page.press(KEY.pageDown);
    return await page.run('document.activeElement.value') === '2024-02-29';
  }],
  ['a chosen day is what the form sends, and required, min and max are the browser\'s', async page => {
    await page.run(makeDate([{ required: '', min: '2024-03-10', max: '2024-03-20' }]));
    return page.run(`(() => { const form = __date.closest('form'), open = __date.querySelector('button'), heard = []; for (const type of ['input', 'change']) form.addEventListener(type, () => heard.push(type)); const empty = form.checkValidity(); open.click();
      const free = [...__date.querySelectorAll('.st-date__grid button')].filter(cell => !cell.disabled).length; __day('2024-03-12').click(); const full = form.checkValidity();
      __date.querySelector('input').value = '2024-04-20'; return !empty && full && free === 11 && heard.join() === 'input,change' && new FormData(form).get('d0') === '2024-04-20' && !form.checkValidity(); })()`);
  }],
  ['a period is written at its second click, in order, and both days before anyone hears', async page => {
    await page.run(makeDate([{ value: '2024-03-04' }, { value: '2024-03-06' }]));
    return page.run(`(() => { const heard = []; __date.addEventListener('input', () => heard.push(__say())); __date.querySelector('button').click(); __day('2024-03-20').click(); const before = __say(); __day('2024-03-11').click();
      __date.querySelector('button').click(); const days = [...__date.querySelectorAll('[aria-pressed=true]')].length, ends = [...__date.querySelectorAll('[data-end]')].map(cell => cell.value).join(' ');
      return before === '2024-03-04 2024-03-06' && heard.join() === '2024-03-11 2024-03-20,2024-03-11 2024-03-20' && days === 10 && ends === '2024-03-11 2024-03-20'; })()`);
  }],
  ['a calendar moved in the page, or asked for twice, answers once', async page => {
    await page.run(makeDate([{ value: '2024-03-04' }]));
    return page.run(`(async () => { const { date } = await ${MODULE('date')}, form = __date.closest('form'); for (let i = 0; i < 3; i++) { form.append(__date); date(__date, { previous: 'Back', next: 'Forward' }); }
      __date.querySelector('button').click(); __date.querySelector('[aria-label=Forward]').click(); return __date.querySelectorAll('.st-date__panel').length === 1 && __title() === 'April 2024'; })()`);
  }],
  ['the title goes from days to months to years and a choice comes back', async page => {
    await page.run(makeDate([{ value: '2024-03-04' }]));
    return page.run(`(() => { __date.querySelector('button').click(); const seen = [__title()]; __date.querySelector('.st-date__title').click(); seen.push(__title()); __date.querySelector('.st-date__title').click(); seen.push(__title());
      __day('2019-01-01').click(); seen.push(__title()); __day('2019-05-01').click(); seen.push(__title(), document.activeElement.value); return seen.join('|').replace(/\\s*–\\s*/, '-') === 'March 2024|2024|2016-2027|2019|May 2019|2019-05-01'; })()`);
  }],
  ['the calendar speaks the language of the page, with its digits and its first day', async page => {
    await page.run(makeDate([{ value: '2024-03-04' }], 'ar-EG'));
    const arabic = await page.run(`(() => { __date.querySelector('button').click(); return __day('2024-03-04').textContent + ' ' + new Date(__date.querySelector('.st-date__grid button').value).getUTCDay(); })()`);
    await page.run(makeDate([{ value: '2024-03-04' }], 'it'));
    const italian = await page.run(`(() => { __date.querySelector('button').click(); return [__title(), __day('2024-03-04').ariaLabel, new Date(__date.querySelector('.st-date__grid button').value).getUTCDay()].join(' '); })()`);
    return arabic === '٤ 6' && italian === 'marzo 2024 lunedì 4 marzo 2024 1';
  }],
];
checks.push(...dateChecks);

checks.push(
  ['hidden hides every component and every part', page => page.run(`(() => { const all = [...document.querySelectorAll('[class*=st-]')].filter(el => !el.hidden && getComputedStyle(el).display !== 'none' && !el.matches('dialog, [popover]'));
    const seen = all.filter(el => { el.hidden = true; const still = getComputedStyle(el).display !== 'none'; el.hidden = false; return still; }); if (seen.length) throw new Error([...new Set(seen.map(el => el.className))].join(', ')); return all.length > 200; })()`)],
  ['tabs and chips are round, and take the corners of the theme when the token pill is 0', page => page.run(`(() => { const of = name => document.querySelector('.st-' + name), read = name => parseFloat(getComputedStyle(of(name)).borderTopLeftRadius), root = document.documentElement.style;
    const all = ['tabs', 'tab', 'chip'], round = all.every(name => read(name) >= of(name).offsetHeight / 2); root.setProperty('--st-pill', 0); const seen = all.map(read); root.removeProperty('--st-pill'); return round && seen.join() === '16,9.6,9.6'; })()`)],
);

/** Under forced colours the states that colour alone said must still differ. `page` is a Firefox with the mode on. */
export const forcedChecks = [
  ['forced colours are on', async page => page.run(`matchMedia('(forced-colors: active)').matches`)],
  ['a pressed chip, a selected tab, a checked choice and the current navlink are not drawn as the others', async page => page.run(`(() => {
    const sec = document.querySelector('section'), probe = Object.assign(document.createElement('i'), { style: 'background: Canvas' }); document.body.append(probe);
    const canvas = getComputedStyle(probe).backgroundColor; probe.remove(); /* a transparent ground shows the canvas: it must not look different from it */
    const look = el => { const s = getComputedStyle(el); return [s.backgroundColor === 'rgba(0, 0, 0, 0)' ? canvas : s.backgroundColor, s.color, s.borderTopColor, s.textDecorationLine].join(' '); };
    const pick = (list, yes, no) => [list.find(yes), list.find(no)]; const all = s => [...sec.querySelectorAll(s)];
    const pairs = [pick(all('.st-chip'), e => e.getAttribute('aria-pressed') === 'true', e => e.getAttribute('aria-pressed') === 'false'),
      pick(all('.st-tab'), e => e.getAttribute('aria-selected') === 'true', e => e.getAttribute('aria-selected') === 'false'),
      pick(all('.st-choice'), e => e.querySelector(':checked'), e => !e.querySelector(':checked') && !e.querySelector(':disabled')),
      pick(all('.st-navlink:not([data-mark=plain])'), e => e.hasAttribute('aria-current'), e => !e.hasAttribute('aria-current')),
      pick(all('.st-navlink[data-mark=plain]'), e => e.hasAttribute('aria-current'), e => !e.hasAttribute('aria-current'))];
    return pairs.every(([a, b]) => a && b && look(a) !== look(b)); })()`)],
  ['a chosen day is not drawn as the others', async page => { await page.run(makeDate([{ value: '2024-03-04' }])); return page.run(`(() => { __date.querySelector('button').click(); const probe = Object.assign(document.createElement('i'), { style: 'background: Canvas' }); document.body.append(probe); const canvas = getComputedStyle(probe).backgroundColor; probe.remove();
    const look = day => { const ground = getComputedStyle(__day(day)).backgroundColor; return ground === 'rgba(0, 0, 0, 0)' ? canvas : ground; }; return look('2024-03-04') !== canvas && look('2024-03-05') === canvas; })()`); }],
  ['a toast has an edge and the bars of a skeleton are not the page', async page => page.run(`(async () => {
    const { toast } = await ${MODULE('toast')}; const el = toast('x', { duration: 0 }); const edge = parseFloat(getComputedStyle(el).borderTopWidth) > 0; el.remove();
    const bar = document.querySelector('.st-skeleton__bar'); return edge && !!bar && getComputedStyle(bar).backgroundColor !== getComputedStyle(document.body).backgroundColor; })()`)],
];

// ---- the short calls: what a caller no longer writes by hand
checks.push(
  ['a dialog with a title and actions makes its parts, and an action closes it unless it says no', page => page.run(`(async () => { const { dialog } = await ${MODULE('dialog')}, { button } = await ${MODULE('button')}; const heard = [], x = button('x', null, { label: 'Close' });
    const open = () => dialog(['It has ', document.createElement('b')], { title: 'Delete?', close: x, actions: [button('Stay', event => { heard.push('stay'); event.preventDefault(); }), button('Go', () => heard.push('go'))], onclose: () => heard.push('closed') });
    const box = open(), [stay, go] = box.querySelectorAll('.st-dialog__actions > .st-button'), parts = [...box.children].map(el => el.className).join() === 'st-dialog__header,st-dialog__body,st-dialog__actions' && box.ariaLabel === 'Delete?' && x.parentNode.className === 'st-dialog__header';
    stay.click(); const stayed = box.open; go.click(); await new Promise(r => setTimeout(r, 50)); const plain = dialog('text'), bare = plain.firstChild.nodeType === 3 && !plain.hasAttribute('aria-label'); plain.close();
    return parts && stayed && !box.isConnected && heard.join() === 'stay,go,closed' && bare; })()`)],
  ['a menu is in the page only while it is open, beside its button, and a second call replaces the first', page => page.run(`(async () => { const { menu } = await ${MODULE('menu')}; const box = document.createElement('div'), trigger = document.createElement('button'); trigger.textContent = 'More'; box.append(trigger, 'after'); box.style.cssText = 'position:fixed;top:9rem;left:9rem'; document.body.append(box); let chosen;
    const same = menu(trigger, [{ label: 'old' }]) === trigger; menu(trigger, [{ label: 'Rename', onclick: () => chosen = 'Rename' }, 'separator', { label: 'Archive' }]); const before = document.querySelectorAll('.st-menu').length; trigger.focus(); trigger.click(); const panel = box.querySelector('.st-menu'), items = [...panel.querySelectorAll('[role=menuitem]')];
    const right = same && before === 0 && box.firstChild === trigger && box.querySelectorAll('.st-menu').length === 1 && panel.matches(':popover-open') && panel.ariaLabel === 'More' && items.map(el => el.textContent).join() === 'Rename,Archive' && Math.abs(panel.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom) < 20;
    items[0].click(); const shut = !panel.matches(':popover-open'); await new Promise(r => setTimeout(r, 80)); const gone = !panel.isConnected, focus = document.activeElement === trigger; trigger.click(); const again = panel.matches(':popover-open'); panel.hidePopover(); box.remove(); return right && shut && gone && again && focus && chosen === 'Rename'; })()`)],
  ['a sheet takes a list or a function, as a menu does', page => page.run(`(async () => { const { sheet } = await ${MODULE('sheet')}; return [[{ label: 'a' }], () => [{ label: 'a' }]].every(items => { const box = sheet(items, { label: 's' }), text = box.textContent; box.close(); return text === 'a'; }); })()`)],
  ['tabs with a panel in each item show one and hide the others, and need nothing else', page => page.run(`(async () => { const { tabs } = await ${MODULE('tabs')}; const box = document.createElement('div'), panels = ['one', 'two'].map(text => Object.assign(document.createElement('section'), { textContent: text, className: 'st-stack' }));
    const row = tabs([{ id: 'a', label: 'A', panel: panels[0] }, { id: 'b', label: 'B', count: 0, panel: panels[1] }]); box.append(row, ...panels); document.body.append(box); const seen = () => panels.map(el => getComputedStyle(el).display !== 'none').join(), states = [seen()];
    row.lastChild.click(); states.push(seen()); row.lastChild.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); states.push(seen()); const named = panels.every((el, i) => el.role === 'tabpanel' && el.ariaLabelledByElements[0] === row.children[i] && row.children[i].ariaControlsElements[0] === el), count = row.lastChild.textContent; box.remove();
    return named && count === 'B0' && states.join(' ') === 'true,false false,true true,false'; })()`)],
  ['a button takes a list, an icon and its word', page => page.run(`(async () => { const { button } = await ${MODULE('button')}; const el = button([document.createElement('i'), null, 'Save']); return el.innerHTML === '<i></i>Save' && el.type === 'button'; })()`)],
  ['a date makes its calendar when the pointer or the focus reaches its button, not before, and does not turn an open one back', page => page.run(`${makeDate([{ value: '2024-03-04' }])}.then(() => { const panel = __date.querySelector('.st-date__panel'), open = __date.querySelector('button'), days = () => panel.querySelectorAll('.st-date__grid button').length, reach = () => open.dispatchEvent(new PointerEvent('pointerenter'));
    const seen = [days()]; reach(); seen.push(days()); __date.querySelector('input').value = '2024-05-06'; open.click(); seen.push(__title()); __date.querySelector('[aria-label=Forward]').click(); reach(); seen.push(__title(), days()); return seen.join(' ') === '0 42 May 2024 June 2024 42'; })`)],
);

// ---- the page that composes the files (compose/), opened without the last slash, as some servers give it

/** What every check of it needs: the page once it shows a choice, a control by its value, and what a press of a download would save. */
const COMPOSE = `
  const id = name => document.getElementById(name), seen = () => [...id('mine').children].filter(chip => !chip.hidden).map(chip => chip.value).join();
  const until = async done => { for (let i = 0; i < 100; i++) { const it = done(); if (it) return it; await new Promise(r => setTimeout(r, 30)); } throw new Error('waited too long'); };
  const shown = names => until(() => document.documentElement.dataset.ready === '' && seen() === names);
  const go = async (hash, names) => { location.hash = hash; await shown(names); };
  const piece = name => document.querySelector('#components button[value="' + name + '"]'), stage = name => piece(name).closest('article').querySelector('.stage');
  const saved = async which => { const make = URL.createObjectURL, press = HTMLAnchorElement.prototype.click; let blob, name; URL.createObjectURL = it => make.call(URL, blob = it); HTMLAnchorElement.prototype.click = function () { name = this.download; };
    try { id(which).click(); } finally { URL.createObjectURL = make; HTMLAnchorElement.prototype.click = press; } return [name, await blob.text()]; };
`;
const inCompose = body => page => page.run(`(async () => { ${COMPOSE} ${body} })()`);

export const composeChecks = [
  ['compose: every component is on the shelf, drawn and inside its card', inCompose(`await until(() => document.documentElement.dataset.ready === ''); const stages = [...document.querySelectorAll('.stage')];
    return document.querySelectorAll('#components button[value]').length === id('mine').children.length && stages.length > 15 && stages.every(el => el.children.length && [...el.children].every(part => part.getBoundingClientRect().height > 8) && el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth);`)],
  ['compose: with nothing chosen there is nothing to download, and a ready set can be undone', inCompose(`await go('use=card,chip', 'card,chip'); id('sets').lastChild.click(); await shown(''); const none = id('open-files').disabled && id('css').disabled && id('js').disabled;
    document.querySelector('body > .st-toast button').click(); await shown('card,chip'); return none && !id('open-files').disabled && !document.querySelector('body > .st-toast');`)],
  ['compose: a part takes its component, and a component taken away its parts', inCompose(`await go('use=card', 'card'); piece('toast-close').click(); const both = seen(); piece('toast').click(); const gone = seen(); await go('use=sheet', 'menu,sheet'); return both === 'toast,toast-close,card' && gone === 'card';`)],
  ['compose: a card shows the parts that are chosen, and its button opens the real one', inCompose(`await go('use=toast', 'toast'); const press = () => { stage('toast').querySelector('button.try').click(); const el = document.querySelector('body > .st-toast'), said = [el.matches(':popover-open'), el.dataset.y, el.dataset.bar, !!el.querySelector('.st-toast__close')].join(); el.remove(); return said; };
    const plain = press(); for (const part of ['toast-close', 'toast-bar', 'toast-place']) piece(part).click(); return plain === 'true,,,false' && press() === 'true,top,true,true' && !!stage('toast').querySelector('.still .st-toast__close');`)],
  ['compose: an address gives the choice back, and what is not a choice is ignored', inCompose(`await go('use=toast,evil&radius=0&accent=112233,aabbcc&line=9;}', 'toast');
    const style = getComputedStyle(document.documentElement); return style.getPropertyValue('--st-radius') === '0px' && style.getPropertyValue('--st-line') === '1px' && location.hash === '#use=toast&accent=112233,aabbcc&radius=0';`)],
  ['compose: the files saved hold the rules the page wears, and work in a page with nothing else', inCompose(`await go('use=button,toast&radius=3', 'button,toast');
    const [cssName, css] = await saved('css'), [jsName, js] = await saved('js'), worn = new Set(id('made').textContent.split('\\n')), rules = css.slice(css.indexOf('*/') + 3).trim().split('\\n');
    const frame = document.body.appendChild(Object.assign(document.createElement('iframe'), { srcdoc: '<!doctype html><button class="st-button" data-kind="primary">Save</button>' })); await new Promise(r => { frame.onload = r; });
    const page = frame.contentDocument; page.head.append(Object.assign(page.createElement('style'), { textContent: css })); page.head.append(Object.assign(page.createElement('script'), { type: 'module', textContent: js.replace(/export [^;]*;/, 'toast("Saved");') })); await until(() => page.querySelector('.st-toast:popover-open'));
    const look = el => { const style = el.ownerDocument.defaultView.getComputedStyle(el); return [style.borderRadius, style.backgroundColor, style.color].join(); }, same = look(page.querySelector('.st-button')) === look(stage('button').querySelector('.st-button')); frame.remove();
    return cssName === 'components.css' && jsName === 'components.js' && rules.length > 20 && rules.every(rule => worn.has(rule)) && css.includes('--st-radius: 3px;') && js.includes('export { button, toast };') && same;`)],
  ['compose: a component with no script leaves the script out', inCompose(`await go('use=card', 'card'); return id('js').disabled && !id('css').disabled && !id('snippet').textContent.includes('import');`)],
  ['compose: a colour reaches the cards without drawing them again, is kept when it is let go, and leaves its own panel readable', inCompose(`await go('use=button', 'button'); const primary = stage('button').querySelector('[data-kind=primary]'), input = document.querySelector('#accent input'); id('open-look').click(); const own = () => getComputedStyle(id('look')).getPropertyValue('--st-ground'), before = own();
    input.value = '#ffee00'; input.oninput(); const style = getComputedStyle(primary), right = primary.isConnected && style.backgroundColor === 'rgb(255, 238, 0)' && style.color === 'rgb(17, 17, 17)' && /Accent” on “Card/.test(id('warnings').textContent), moving = location.hash; input.onchange();
    const kept = location.hash.includes('accent=ffee00'); const ground = document.querySelector('#colours input'); ground.value = '#000000'; ground.oninput(); const after = own(); id('close-look').click(); return right && moving === '#use=button' && kept && before === after;`)],
  ['compose: a piece taken away from the bar leaves the focus on the next one', inCompose(`await go('use=button,link,card', 'button,link,card'); const chip = name => id('mine').querySelector('[value=' + name + ']'); chip('link').focus(); chip('link').click(); const next = document.activeElement.value; chip('card').click(); const last = document.activeElement.value; chip('button').click();
    return next === 'card' && last === 'button' && document.activeElement.id === 'open-look' && seen() === '';`)],
];

async function inBrowser(origin, prefs, list, path = 'gallery/index.html') {
  const page = await launch({ prefs });
  const results = [];
  try {
    await page.go(`${origin}/${path}`); await pause(1200);
    for (const [name, check] of list) {
      try { results.push([name, (await check(page)) === true]); } catch (error) { results.push([name, false, error.message]); }
    }
  } finally { page.stop(); }
  return results;
}

export async function runChecks(root) {
  if (!firefoxPath()) throw new Error('Firefox not found: set the environment variable FIREFOX to its executable');
  const { server, origin } = await serve(root);
  try {
    return [...await inBrowser(origin, {}, checks), ...await inBrowser(origin, { 'browser.display.document_color_use': 2 }, forcedChecks), ...await inBrowser(origin, {}, composeChecks, 'compose')];
  } finally { server.close(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--root');
  const root = at > 0 ? process.argv[at + 1] : fileURLToPath(new URL('..', import.meta.url));
  try {
    const results = await runChecks(root);
    for (const [name, ok, error] of results) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${error ? ` (${error})` : ''}`);
    const failed = results.filter(([, ok]) => !ok).length;
    console.log(failed ? `${failed} of ${results.length} failed` : `${results.length} pass`);
    process.exit(failed ? 1 : 0);
  } catch (error) { console.error(error.message); process.exit(1); }
}
