// The checks of docs/contract.md that need no browser: what a component's files may hold, and what they weigh.
// node tools/check.mjs [dir]   (default: src). Exit code 1 when anything is wrong. Node's own modules and esbuild, which only
// measures: a file weighs what esbuild's minifier leaves of it, gzipped, the way a build for production would ship it
// (run `npm install` once for it). The library itself has no dependency.

import { buildSync, transformSync } from 'esbuild';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|\b(?:white|black|red|green|blue|gray|grey|yellow|orange|purple|pink|brown|cyan|magenta|silver|gold)\b/i;
const KEYFRAME = /^(?:from|to|[\d.]+%)$/;
const OWN_PROPERTY = /^(?:line-height|letter-spacing|word-spacing)$/;

const withoutComments = (source, kind) => kind === 'css'
  ? source.replace(/\/\*[\s\S]*?\*\//g, '')
  : source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** Calls `visit({prelude, body})` for each rule and statement, entering the blocks of at-rules (`@layer`, `@media`). */
function walk(css, visit, top = true) {
  for (let i = 0; i < css.length;) {
    const open = css.indexOf('{', i), semi = css.indexOf(';', i);
    if (open < 0 || (semi >= 0 && semi < open)) {
      if (semi < 0) return;
      visit({ prelude: css.slice(i, semi).trim(), top });
      i = semi + 1;
      continue;
    }
    let depth = 1, j = open + 1;
    while (j < css.length && depth) depth += css[j] === '{' ? 1 : css[j] === '}' ? -1 : 0, j++;
    const rule = { prelude: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1), top };
    visit(rule);
    if (rule.prelude.startsWith('@')) walk(rule.body, visit, false);
    i = j;
  }
}

/** What is wrong in a stylesheet. `tokens` is the file of defaults: only `--st-` properties, where literals belong. */
export function cssViolations(source, { tokens = false } = {}) {
  const out = [];
  walk(withoutComments(source, 'css'), ({ prelude, body, top }) => {
    if (top && !/^@layer st(?:[.,\s]|$)/.test(prelude)) out.push(`outside @layer st: ${prelude.slice(0, 40)}`);
    if (prelude.startsWith('@') || body === undefined) return;
    for (const selector of prelude.split(/,(?![^(]*\))/).map(s => s.trim())) {
      const fine = tokens ? selector === ':where(:root, :host)'
        : (/^\.st-/.test(selector) && !/:host-context|\bhtml\b|\bbody\b|:root/.test(selector)) || KEYFRAME.test(selector);
      if (!fine) out.push(`selector is not on a st- class: ${selector}`);
    }
    // a rule that says `display` beats the browser's own for `hidden`; a dialog or a popover that is open, and a drawn part, are not hidden with it
    if (/(?:^|;)\s*display\s*:(?!\s*none\b)/.test(body)) for (const selector of prelude.split(/,(?![^(]*\))/).map(s => s.trim())) {
      if (!/:not\(\[hidden\]\)|\[open\]|:popover-open|::/.test(selector)) out.push(`hidden would not hide it, write ${selector}:where(:not([hidden])): ${selector}`);
    }
    if (body.includes('{')) out.push(`nested rule in ${prelude}`);
    for (const declaration of body.split(';')) {
      const at = declaration.indexOf(':');
      if (at < 0) continue;
      const property = declaration.slice(0, at).trim(), value = declaration.slice(at + 1).trim();
      if (tokens) {
        if (!property.startsWith('--st-')) out.push(`the tokens file holds only --st- properties: ${property}`);
        continue;
      }
      const bare = value.replace(/var\([^)]*\)/g, '');
      if (COLOUR.test(bare)) out.push(`colour that is not a token, in ${property}: ${value}`);
      if (/[\d.]px\b/.test(bare)) out.push(`px does not follow the person's text size, in ${property}: ${value}`);
      if (OWN_PROPERTY.test(property) && !(property === 'letter-spacing' && /^var\(--st-/.test(value))) out.push(`${property} is the person's to set (letter-spacing only from a token)`);
      if (property === 'font' && value !== 'inherit') out.push(`font shorthand resets line-height: ${value}`);
      if (property === 'font-family' && !/^var\(--st-|^inherit$/.test(value)) out.push(`font-family is a token: ${value}`);
    }
  });
  return out;
}

/** What is wrong in a component's script. */
export function jsViolations(source) {
  const code = withoutComments(source, 'js'), out = [];
  for (const [, from] of code.matchAll(/\bimport\b[^'"]*['"]([^'"]+)['"]/g)) {
    if (!/^\.\.?\//.test(from)) out.push(`import of ${from}: a component has no dependency`);
  }
  if (/\.(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write/.test(code)) out.push('markup is made from text: text is text');
  if (/\b(?:window|document|globalThis)\.addEventListener/.test(code)) out.push('a listener on the window or the document');
  return out;
}

/** A component's file holds what it needs, so what several say alike can drift. The focus ring is the one thing every
 *  interactive component says, and a theme changes it through its tokens: so each rule that draws one (`outline`) must hold the same
 *  declarations as the others (a rule that only takes the browser's own ring away, `outline: none`, draws none). `sources` is `{ file: css }`; the ring written most often is the one the rest are compared with. */
export function ringProblems(sources) {
  const rings = [];
  for (const [file, source] of Object.entries(sources)) {
    walk(withoutComments(source, 'css'), ({ prelude, body }) => {
      if (prelude.startsWith('@') || body === undefined || !/(?:^|;)\s*outline\s*:(?!\s*(?:0|none)\s*(?:;|$))/.test(body)) return;
      rings.push({ file, prelude, text: body.split(';').map(d => d.trim().replace(/\s+/g, ' ')).filter(Boolean).join('; ') });
    });
  }
  const count = new Map();
  for (const { text } of rings) count.set(text, (count.get(text) ?? 0) + 1);
  const usual = [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  return rings.filter(ring => ring.text !== usual).map(({ file, prelude }) => `${file}: the focus ring of ${prelude} is not the one the other components draw`);
}

/** The corner of a control is the theme's radius times a factor, written in every control's file: the factors must be one. */
export function radiusProblems(sources) {
  const found = [];
  for (const [file, source] of Object.entries(sources)) {
    walk(withoutComments(source, 'css'), ({ prelude, body }) => {
      if (prelude.startsWith('@') || body === undefined) return;
      for (const [, factor] of body.matchAll(/(?:^|;)\s*border-radius\s*:\s*calc\(\s*var\(--st-radius\)\s*\*\s*([^)\s]+)\s*\)/g)) found.push({ file, prelude, factor });
    });
  }
  const count = new Map();
  for (const { factor } of found) count.set(factor, (count.get(factor) ?? 0) + 1);
  const usual = [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  return found.filter(item => item.factor !== usual).map(({ file, prelude, factor }) => `${file}: the corner of ${prelude} is the radius times ${factor}, not ${usual} like the other controls`);
}

/** A token a component reads with no fallback (`var(--st-x)`) must be defined somewhere: in the tokens file, in a rule of a stylesheet or in a
 *  script that sets it (`setProperty('--st-x', …)`); a theme that leaves it out would otherwise draw with nothing. `sources` is `{ file: text }`
 *  for the stylesheets and the scripts. */
export function tokenProblems(sources) {
  const defined = new Set(), reads = [];
  for (const [file, source] of Object.entries(sources)) {
    const code = withoutComments(source, file.endsWith('.js') ? 'js' : 'css');
    if (file.endsWith('.css')) {
      for (const [, name] of code.matchAll(/(?:^|[;{\s])(--st-[a-z0-9-]+)\s*:/g)) defined.add(name);
      for (const [, name] of code.matchAll(/var\(\s*(--st-[a-z0-9-]+)\s*\)/g)) reads.push({ file, name });
    } else {
      for (const [, name] of code.matchAll(/['"`](--st-[a-z0-9-]+)['"`]/g)) defined.add(name);
    }
  }
  const seen = new Set();
  return reads.filter(({ file, name }) => !defined.has(name) && !seen.has(file + name) && seen.add(file + name)).map(({ file, name }) => `${file}: var(${name}) is read with no fallback and nothing defines it`);
}

const gzipped = text => gzipSync(text, { level: 9 }).length;
const minified = (source, loader) => transformSync(source, { loader, minify: true }).code;

/** Lines of code (no blank line, no comment) and the gzip size of the file minified by esbuild, as a build for production ships it. */
export function measure(source, kind) {
  const lines = withoutComments(source, kind).split(/\r?\n/).filter(line => line.trim()).length;
  return { lines, gzip: gzipped(minified(source, kind)) };
}

/** `budgets` is `{ "button.css": {lines, gzip}, …, "total": {gzip} }`, the owner's figures. */
export function budgetProblems(rows, budgets) {
  const out = [], total = rows.reduce((sum, row) => sum + row.gzip, 0);
  for (const { file, lines, gzip } of rows) {
    const budget = budgets[file];
    if (!budget) out.push(`${file}: no budget (the owner sets it)`);
    else if (lines > budget.lines || gzip > budget.gzip) out.push(`${file}: ${lines} lines and ${gzip} B gzip, over its budget of ${budget.lines} and ${budget.gzip}`);
  }
  if (rows.length && !budgets.total) out.push('total: no budget (the owner sets it)');
  else if (rows.length && total > budgets.total.gzip) out.push(`total: ${total} B gzip, over its budget of ${budgets.total.gzip}`);
  return out;
}

/** What a page that uses these files downloads: the stylesheets minified, then the scripts bundled with what they import (a module
 *  shared by two is counted once), all by esbuild, in one gzip stream. */
export function pieceSize(dir, sources, files) {
  const scripts = files.filter(file => file.endsWith('.js')).map(file => join(dir, file));
  return gzipped([...files.filter(file => file.endsWith('.css')).map(file => minified(sources[file], 'css')),
    ...(scripts.length ? buildSync({ entryPoints: scripts, bundle: true, splitting: true, format: 'esm', minify: true, write: false, outdir: join(dir, '.out'), logLevel: 'silent' }).outputFiles.map(file => file.text) : [])].join('\n'));
}

/** `pieces` is `{ dialog: { files: [...], library: bytes, source: "name version" }, … }`: the lightest library found for a piece,
 *  measured by the owner's rule. A piece, with `tokens.css` that every one needs, may not weigh more than that
 *  library (`pieceSize`). `dir` is the folder of the files and `sources` is `{ file: text }`. */
export function pieceProblems(dir, sources, pieces = {}) {
  const out = [];
  for (const [name, { files, library, source }] of Object.entries(pieces)) {
    const wanted = [...files, 'tokens.css'], missing = wanted.filter(file => !(file in sources));
    if (missing.length) { out.push(`${name}: no such file: ${missing.join(', ')}`); continue; }
    const size = pieceSize(dir, sources, wanted);
    if (size > library) out.push(`${name}: ${size} B gzip with tokens, over the lightest library found, ${source}, at ${library} B`);
  }
  return out;
}

/** Every file of the folder, measured and checked. */
export function checkDir(dir, budgets) {
  const rows = [], problems = [], css = {}, sources = {};
  for (const file of existsSync(dir) ? readdirSync(dir).sort() : []) {
    const kind = extname(file).slice(1);
    if (kind !== 'css' && kind !== 'js') continue;
    const source = readFileSync(join(dir, file), 'utf8');
    sources[file] = source;
    if (kind === 'css') css[file] = source;
    rows.push({ file, ...measure(source, kind) });
    const found = kind === 'css' ? cssViolations(source, { tokens: file === 'tokens.css' }) : jsViolations(source);
    problems.push(...found.map(problem => `${file}: ${problem}`));
  }
  return { rows, problems: [...problems, ...ringProblems(css), ...radiusProblems(css), ...tokenProblems(sources), ...budgetProblems(rows, budgets), ...pieceProblems(dir, sources, budgets.pieces)] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const budgetsFile = join(root, 'budgets.json');
  const { rows, problems } = checkDir(process.argv[2] ?? join(root, 'src'), existsSync(budgetsFile) ? JSON.parse(readFileSync(budgetsFile, 'utf8')) : {});
  for (const { file, lines, gzip } of rows) console.log(`${file.padEnd(24)} ${String(lines).padStart(4)} lines ${String(gzip).padStart(6)} B gzip`);
  for (const problem of problems) console.error(`FAIL ${problem}`);
  console.log(problems.length ? `${problems.length} problem(s)` : `${rows.length} file(s) pass`);
  process.exit(problems.length ? 1 : 0);
}
