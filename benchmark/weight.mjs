// What a component weighs beside the libraries that do the same job.
//   npm install && cd benchmark && npm ci --ignore-scripts && node weight.mjs
// Everyone is measured the same way, the one `npm run check` uses: the stylesheets first, then the scripts bundled with what they
// import, all minified by esbuild, in one `gzip -9` stream. Nothing of a library is run: it is only bundled.
// A library gets the files its own documentation says to take for that job, and no stylesheet when it ships none.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { buildSync, transformSync } from 'esbuild';
import { compileString } from 'sass';
import { pieceSize } from '../tools/check.mjs';
import { pieces } from '../tools/pieces.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), src = join(here, '../src');
const build = (contents, loader) => buildSync({ stdin: { contents, loader, resolveDir: here }, bundle: true, format: 'esm', minify: true, write: false, logLevel: 'silent',
  define: { 'process.env.NODE_ENV': '"production"' } }).outputFiles[0].text;
/** `css`: files to import, or the text of a stylesheet; `js`: the lines that import what a page uses. */
export const weigh = ({ css = [], js = '' }) => {
  const style = typeof css === 'string' ? transformSync(css, { loader: 'css', minify: true }).code : css.length ? build(css.map(file => `@import "${file.startsWith('.') ? file : `./node_modules/${file}`}";`).join('\n'), 'css') : '';
  return gzipSync([style, js && build(js, 'js')].filter(Boolean).join('\n'), { level: 9 }).length;
};
/** A page that uses these names and no other, so what a library does not need for the job is dropped: `use('{ dialog } from x', 'M from y')`.
 *  A file with no name is imported for what it does (it defines an element). */
const use = (...imports) => {
  const names = imports.map(line => line.split(' from ')), used = names.filter(([, file]) => file).map(([name]) => name.replace(/[{}]/g, '').trim());
  return [...names.map(([name, file]) => file ? `import ${name} from '${file}';` : `import '${name}';`), ...(used.length ? [`globalThis.used = [${used}];`] : [])].join('\n');
};

const sources = Object.fromEntries(readdirSync(src).map(file => [file, readFileSync(join(src, file), 'utf8')])), needs = pieces(sources);
/** Ours is weighed by the check itself, so the figure is the one `npm run pieces` prints; it is a few bytes over what a page pays. */
const ours = (...names) => ({ bytes: pieceSize(src, sources, [...new Set(names.flatMap(name => needs[name]))].sort()) });
/** Tailwind's own build, with no source to scan: only what the stylesheet asks for. */
const tailwind = text => {
  const dir = mkdtempSync(join(here, '.tailwind-'));
  try {
    writeFileSync(join(dir, 'in.css'), text);
    execFileSync(process.execPath, [join(here, 'node_modules/@tailwindcss/cli/dist/index.mjs'), '-i', join(dir, 'in.css'), '-o', join(dir, 'out.css')], { cwd: dir, stdio: 'ignore' });
    return readFileSync(join(dir, 'out.css'), 'utf8');
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const bootstrap = parts => compileString(['functions', 'variables', 'variables-dark', 'maps', 'mixins', 'root', ...parts].map(part => `@import "bootstrap/scss/${part}";`).join('\n'),
  { loadPaths: [join(here, 'node_modules')], quietDeps: true, logger: { warn() {}, debug() {} } }).css;

const each = (path, names) => use(...names.map(name => path.replaceAll('*', name)));

/** One job at a time: the lightest library found for it, and others a person is likely to know. */
export const ONE = {
  dialog: {
    ours: ours('dialog'),
    'a11y-dialog': { js: use('A from a11y-dialog'), note: 'ships no CSS' },
    micromodal: { js: use('M from micromodal'), note: 'ships no CSS' },
    sweetalert2: { css: ['sweetalert2/dist/sweetalert2.css'], js: use('S from sweetalert2') },
  },
  toast: {
    ours: ours('toast'),
    'toastify-js': { css: ['toastify-js/src/toastify.css'], js: use('T from toastify-js/src/toastify-es.js') },
    notyf: { css: ['notyf/notyf.min.css'], js: use('{ Notyf } from notyf') },
  },
  tabs: {
    ours: ours('tabs'),
    '@u-elements/u-tabs': { js: use('@u-elements/u-tabs'), note: 'ships no CSS' },
    shoelace: { css: ['@shoelace-style/shoelace/dist/themes/light.css'], js: each('@shoelace-style/shoelace/dist/components/*/*.js', ['tab-group', 'tab', 'tab-panel']) },
  },
  menu: {
    ours: ours('menu'),
    '@github/details-menu-element': { js: use('@github/details-menu-element'), note: 'ships no CSS' },
    'makeup-menu-button': { js: use('M from makeup-menu-button'), note: 'ships no CSS' },
  },
  date: {
    ours: ours('date'),
    'tiny-date-picker': { css: ['tiny-date-picker/dist/tiny-date-picker.css'], js: use('T from tiny-date-picker') },
    '@handsontable/pikaday': { css: ['@handsontable/pikaday/css/pikaday.css'], js: use('P from @handsontable/pikaday') },
    pikaday: { css: ['pikaday/css/pikaday.css'], js: use('P from pikaday') },
    'js-datepicker': { css: ['js-datepicker/dist/datepicker.min.css'], js: use('J from js-datepicker') },
    cally: { js: use('cally'), note: 'styles inside its script' },
    'vanillajs-datepicker': { css: ['vanillajs-datepicker/dist/css/datepicker.css'], js: use('D from vanillajs-datepicker/Datepicker') },
    litepicker: { css: ['litepicker/dist/css/litepicker.css'], js: use('L from litepicker/dist/nocss/litepicker.js') },
    'air-datepicker': { css: ['air-datepicker/air-datepicker.css'], js: use('A from air-datepicker') },
    flatpickr: { css: ['flatpickr/dist/flatpickr.css'], js: use('F from flatpickr') },
    'vanilla-calendar-pro': { css: ['vanilla-calendar-pro/styles/index.css'], js: use('{ Calendar } from vanilla-calendar-pro') },
  },
};

/** The same five pieces (button, text field, dialog, tabs, menu) picked one by one from a whole library. */
export const FIVE = () => ({
  ours: ours('button', 'field', 'dialog', 'tabs', 'menu'),
  daisyui: { css: tailwind(`@import "tailwindcss" source(none); @plugin "daisyui" { include: button, input, modal, tab, dropdown, menu; }
    @source inline("btn btn-primary btn-outline btn-error btn-sm input modal modal-box modal-action modal-backdrop tabs tab tab-active dropdown dropdown-content menu");`), note: 'CSS only: the keys of the tabs and the menu are left to the page' },
  'basecoat-css': { css: tailwind(`@import "tailwindcss" source(none); @import "basecoat-css/base/base.css"; ${['button', 'input', 'dialog', 'tabs', 'dropdown-menu'].map(name => `@import "basecoat-css/components/${name}";`).join(' ')}`),
    js: each('basecoat-css/*', ['basecoat', 'tabs', 'dropdown-menu']), note: 'without a style pack' },
  bootstrap: { css: bootstrap(['buttons', 'forms/labels', 'forms/form-control', 'transitions', 'modal', 'close', 'nav', 'dropdown']), js: use('M from bootstrap/js/src/modal.js', 'T from bootstrap/js/src/tab.js', 'D from bootstrap/js/src/dropdown.js') },
  shoelace: { css: ['@shoelace-style/shoelace/dist/themes/light.css'], js: each('@shoelace-style/shoelace/dist/components/*/*.js', ['button', 'input', 'dialog', 'tab-group', 'tab', 'tab-panel', 'dropdown', 'menu', 'menu-item']) },
  '@awesome.me/webawesome': { css: ['@awesome.me/webawesome/dist/styles/themes/default.css'], js: each('@awesome.me/webawesome/dist/components/*/*.js', ['button', 'input', 'dialog', 'tab-group', 'tab', 'tab-panel', 'dropdown', 'dropdown-item']) },
  '@material/web': { js: each('@material/web/*.js', ['button/filled-button', 'textfield/outlined-text-field', 'dialog/dialog', 'tabs/tabs', 'tabs/primary-tab', 'menu/menu', 'menu/menu-item']), note: 'styles inside its scripts' },
});

const version = name => name === 'ours' ? '' : JSON.parse(readFileSync(join(here, 'node_modules', name === 'shoelace' ? '@shoelace-style/shoelace' : name, 'package.json'), 'utf8')).version;
export const results = () => Object.fromEntries(Object.entries({ ...ONE, five: FIVE() }).map(([job, list]) =>
  [job, Object.entries(list).map(([name, what]) => ({ name, version: version(name), bytes: what.bytes ?? weigh(what), ...(what.note && { note: what.note }) })).sort((a, b) => a.bytes - b.bytes)]));

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [job, rows] of Object.entries(results())) { console.log(job); console.table(rows); }
