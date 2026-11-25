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
      const body = await readFile(join(root, path));
      response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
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
    const host = menu(trigger, () => Array.from({ length: 6 }, (_, i) => ({ label: 'item ' + i, onclick: () => {} })), { label: 'm' }); host.style.cssText = 'position:fixed;bottom:12px;left:20px'; document.body.append(host);
    trigger.click(); await new Promise(r => setTimeout(r, 250)); const panel = host.querySelector('.st-menu'), p = panel.getBoundingClientRect(), t = trigger.getBoundingClientRect();
    const above = panel.matches(':popover-open') && p.bottom <= t.top + 1; panel.hidePopover(); host.remove(); return above; })()`)],
  ['the arrow keys of tabs follow the direction of the text', async page => page.run(`(async () => {
    const { tabs } = await ${MODULE('tabs')}; const press = (list, key) => { list.children[0].focus(); list.children[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); };
    const items = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]; let ltr = '', rtl = '';
    const left = tabs(items, 'a', id => ltr = id); document.body.append(left); press(left, 'ArrowRight'); left.remove();
    const box = document.createElement('div'); box.dir = 'rtl'; const right = tabs(items, 'a', id => rtl = id); box.append(right); document.body.append(box); press(right, 'ArrowLeft'); box.remove();
    return ltr === 'b' && rtl === 'b'; })()`)],
];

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
  ['a toast has an edge and the bars of a skeleton are not the page', async page => page.run(`(async () => {
    const { toast } = await ${MODULE('toast')}; const el = toast('x', { duration: 0 }); const edge = parseFloat(getComputedStyle(el).borderTopWidth) > 0; el.remove();
    const bar = document.querySelector('.st-skeleton__bar'); return edge && !!bar && getComputedStyle(bar).backgroundColor !== getComputedStyle(document.body).backgroundColor; })()`)],
];

async function inBrowser(origin, prefs, list) {
  const page = await launch({ prefs });
  const results = [];
  try {
    await page.go(`${origin}/gallery/index.html`); await pause(1200);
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
    return [...await inBrowser(origin, {}, checks), ...await inBrowser(origin, { 'browser.display.document_color_use': 2 }, forcedChecks)];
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
