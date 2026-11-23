// The checks of docs/contract.md that need no browser: what a component's files may hold, and what they weigh.
// node tools/check.mjs [dir]   (default: src). Exit code 1 when anything is wrong. No dependency: node's own modules only.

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

/** What is wrong in a stylesheet. `tokens` is the file of defaults: only `--ws-` properties, where literals belong. */
export function cssViolations(source, { tokens = false } = {}) {
  const out = [];
  walk(withoutComments(source, 'css'), ({ prelude, body, top }) => {
    if (top && !/^@layer ws(?:[.,\s]|$)/.test(prelude)) out.push(`outside @layer ws: ${prelude.slice(0, 40)}`);
    if (prelude.startsWith('@') || body === undefined) return;
    for (const selector of prelude.split(/,(?![^(]*\))/).map(s => s.trim())) {
      const fine = tokens ? selector === ':where(:root, :host)'
        : (/^\.ws-/.test(selector) && !/:host-context|\bhtml\b|\bbody\b|:root/.test(selector)) || KEYFRAME.test(selector);
      if (!fine) out.push(`selector is not on a ws- class: ${selector}`);
    }
    if (body.includes('{')) out.push(`nested rule in ${prelude}`);
    for (const declaration of body.split(';')) {
      const at = declaration.indexOf(':');
      if (at < 0) continue;
      const property = declaration.slice(0, at).trim(), value = declaration.slice(at + 1).trim();
      if (tokens) {
        if (!property.startsWith('--ws-')) out.push(`the tokens file holds only --ws- properties: ${property}`);
        continue;
      }
      const bare = value.replace(/var\([^)]*\)/g, '');
      if (COLOUR.test(bare)) out.push(`colour that is not a token, in ${property}: ${value}`);
      if (/[\d.]px\b/.test(bare)) out.push(`px does not follow the person's text size, in ${property}: ${value}`);
      if (OWN_PROPERTY.test(property) && !(property === 'letter-spacing' && /^var\(--ws-/.test(value))) out.push(`${property} is the person's to set (letter-spacing only from a token)`);
      if (property === 'font' && value !== 'inherit') out.push(`font shorthand resets line-height: ${value}`);
      if (property === 'font-family' && !/^var\(--ws-|^inherit$/.test(value)) out.push(`font-family is a token: ${value}`);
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

/** The declarations (`property: value`) that `sources` ({ file: css }) repeat in `minFiles` files or more, outside base.css and
 *  tokens.css: what several components share is said once, in base.css. Counts files, not rules. */
export function repeated(sources, minFiles) {
  const where = new Map();
  for (const [file, source] of Object.entries(sources)) {
    if (file === 'base.css' || file === 'tokens.css') continue;
    walk(withoutComments(source, 'css'), ({ prelude, body }) => {
      if (prelude.startsWith('@') || body === undefined) return;
      for (const declaration of body.split(';')) {
        const at = declaration.indexOf(':');
        if (at >= 0) {
          const pair = `${declaration.slice(0, at).trim()}: ${declaration.slice(at + 1).trim()}`;
          where.set(pair, (where.get(pair) ?? new Set()).add(file));
        }
      }
    });
  }
  return [...where].filter(([, files]) => files.size >= minFiles).map(([pair, files]) => ({ pair, files: [...files] }))
    .sort((a, b) => b.files.length - a.files.length);
}

/** Lines of code (no blank line, no comment) and the gzip size of the file as it is shipped. */
export function measure(source, kind) {
  const lines = withoutComments(source, kind).split(/\r?\n/).filter(line => line.trim()).length;
  return { lines, gzip: gzipSync(source, { level: 9 }).length };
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

/** Every file of the folder, measured and checked. `budgets.duplicates.files`, when the owner has set it, is the number of files
 *  a declaration may be in before it must move to base.css; with none set, repetition is not a problem (`--duplicates` lists it). */
export function checkDir(dir, budgets) {
  const rows = [], problems = [], css = {};
  for (const file of existsSync(dir) ? readdirSync(dir).sort() : []) {
    const kind = extname(file).slice(1);
    if (kind !== 'css' && kind !== 'js') continue;
    const source = readFileSync(join(dir, file), 'utf8');
    if (kind === 'css') css[file] = source;
    rows.push({ file, ...measure(source, kind) });
    const found = kind === 'css' ? cssViolations(source, { tokens: file === 'tokens.css' }) : jsViolations(source);
    problems.push(...found.map(problem => `${file}: ${problem}`));
  }
  const limit = budgets.duplicates?.files;
  if (limit) for (const { pair, files } of repeated(css, limit)) problems.push(`${pair} is in ${files.length} files (${files.join(', ')}): say it once in base.css`);
  return { rows, problems: [...problems, ...budgetProblems(rows, budgets)], css };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const budgetsFile = join(root, 'budgets.json');
  const args = process.argv.slice(2), list = args.includes('--duplicates');
  const { rows, problems, css } = checkDir(args.find(arg => !arg.startsWith('--')) ?? join(root, 'src'), existsSync(budgetsFile) ? JSON.parse(readFileSync(budgetsFile, 'utf8')) : {});
  if (list) for (const { pair, files } of repeated(css, 2)) console.log(`${String(files.length).padStart(2)} files  ${pair}`);
  else for (const { file, lines, gzip } of rows) console.log(`${file.padEnd(24)} ${String(lines).padStart(4)} lines ${String(gzip).padStart(6)} B gzip`);
  for (const problem of problems) console.error(`FAIL ${problem}`);
  console.log(problems.length ? `${problems.length} problem(s)` : `${rows.length} file(s) pass`);
  process.exit(problems.length ? 1 : 0);
}
