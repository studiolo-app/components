import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { budgetProblems, checkDir, cssViolations, jsViolations, measure, repeated } from '../tools/check.mjs';

const GOOD_CSS = `
/* button: <button class="ws-button" data-kind="primary|outline|danger"> */
@layer ws.components {
  .ws-button { font: inherit; padding: .5em .75em; border: var(--ws-line) solid transparent; color: var(--ws-ink); }
  .ws-button:hover, .ws-button[data-kind=primary] { background: var(--ws-accent); }
  @media (min-width: 40rem) { .ws-button { gap: .5em; } }
  @keyframes ws-pulse { from { opacity: .4; } to { opacity: 1; } }
}`;
const inLayer = rule => `@layer ws.components { ${rule} }`;

test('a stylesheet that keeps the contract passes', () => {
  assert.deepEqual(cssViolations(GOOD_CSS), []);
});

test('each way of breaking the contract in a stylesheet is found', () => {
  const broken = {
    'a hex colour': inLayer('.ws-a { color: #fff; }'),
    'a colour function': inLayer('.ws-a { background: rgb(0 0 0 / .5); }'),
    'a named colour': inLayer('.ws-a { border: 1em solid red; }'),
    'a px length': inLayer('.ws-a { padding: 8px; }'),
    'a selector on an ancestor': inLayer('html[data-x] .ws-a { color: var(--ws-ink); }'),
    'a selector that is not ours': inLayer('button { color: var(--ws-ink); }'),
    'line-height': inLayer('.ws-a { line-height: 1.5; }'),
    'letter-spacing': inLayer('.ws-a { letter-spacing: .1em; }'),
    'a font shorthand': inLayer('.ws-a { font: 14px/1.4 serif; }'),
    'a font family': inLayer('.ws-a { font-family: Arial; }'),
    'a nested rule': inLayer('.ws-a { color: var(--ws-ink); .ws-b { color: var(--ws-ink); } }'),
    'a rule outside the layer': '.ws-a { color: var(--ws-ink); }',
  };
  for (const [what, css] of Object.entries(broken)) assert.notEqual(cssViolations(css).length, 0, `not found: ${what}`);
});

test('letter-spacing is allowed only from a token, so the person can turn it off', () => {
  assert.deepEqual(cssViolations(inLayer('.ws-a { letter-spacing: var(--ws-tracking); }')), []);
  assert.notEqual(cssViolations(inLayer('.ws-a { letter-spacing: .1em; }')).length, 0);
  assert.notEqual(cssViolations(inLayer('.ws-a { word-spacing: var(--ws-x); }')).length, 0);
});

test('a colour inside a token is fine, and a comment is not code', () => {
  assert.deepEqual(cssViolations(inLayer('.ws-a { color: var(--ws-red, var(--ws-ink)); } /* #fff red 8px */')), []);
});

test('the tokens file holds literals, but only as --ws- properties on the page and in a container', () => {
  assert.deepEqual(cssViolations('@layer ws.tokens { :where(:root, :host) { --ws-ink: #1f2a2e; --ws-radius: 16px; } }', { tokens: true }), []);
  assert.notEqual(cssViolations('@layer ws.tokens { :root { --ws-ink: #fff; } }', { tokens: true }).length, 0);
  assert.notEqual(cssViolations('@layer ws.tokens { :where(:root, :host) { color: #fff; } }', { tokens: true }).length, 0);
});

test('a script with no dependency passes, and each way of breaking the contract is found', () => {
  assert.deepEqual(jsViolations(`import { h } from './h.js';\n// el.innerHTML = x\nexport const a = () => h('a');`), []);
  for (const js of ["import x from 'lodash';", "import x from 'https://cdn.example/x.js';", 'el.innerHTML = text;',
    'el.insertAdjacentHTML("beforeend", s);', 'window.addEventListener("click", f);', 'document.addEventListener("click", f);']) {
    assert.notEqual(jsViolations(js).length, 0, `not found: ${js}`);
  }
});

test('lines count code only, and the weight is the size of the file as it is shipped', () => {
  const css = '/* a\n   comment */\n\n.ws-a { color: var(--ws-ink); }\n';
  assert.equal(measure(css, 'css').lines, 1);
  assert.equal(measure('// x\n\nexport const a = 1;\n/* y */\n', 'js').lines, 1);
  assert.ok(measure(css, 'css').gzip > 0);
});

test('a file with no budget, a file over its budget and a total over its budget fail', () => {
  const rows = [{ file: 'a.css', lines: 10, gzip: 100 }, { file: 'a.js', lines: 5, gzip: 50 }];
  const budgets = { 'a.css': { lines: 12, gzip: 120 }, 'a.js': { lines: 5, gzip: 50 }, total: { gzip: 150 } };
  assert.deepEqual(budgetProblems(rows, budgets), []);
  assert.equal(budgetProblems(rows, {}).length, 3);
  assert.equal(budgetProblems(rows, { ...budgets, 'a.css': { lines: 9, gzip: 120 } }).length, 1);
  assert.equal(budgetProblems(rows, { ...budgets, total: { gzip: 149 } }).length, 1);
  assert.deepEqual(budgetProblems([], {}), []);
});

test('a declaration in several files is found, counted by files and not by rules, and base.css and tokens.css are not counted', () => {
  const rule = (name, body) => inLayer(`.ws-${name} { ${body} } .ws-${name}:hover { ${body} }`);
  const sources = { 'a.css': rule('a', 'cursor: pointer;'), 'b.css': rule('b', 'cursor: pointer;'), 'c.css': rule('c', 'cursor: pointer; margin: 0;'),
    'base.css': rule('d', 'margin: 0;'), 'tokens.css': ':where(:root) { --ws-x: 1; }' };
  assert.deepEqual(repeated(sources, 3).map(r => r.pair), ['cursor: pointer']);
  assert.deepEqual(repeated(sources, 4), []);
  assert.deepEqual(repeated({ 'a.css': rule('a', 'margin: 0;'), 'base.css': rule('b', 'margin: 0;') }, 2), []);
});

test('with a limit in the budgets a repeated declaration fails the run, with none it does not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ws-dup-'));
  for (const name of ['a', 'b', 'c']) writeFileSync(join(dir, `${name}.css`), inLayer(`.ws-${name} { cursor: pointer; }`));
  const budgets = Object.fromEntries(['a', 'b', 'c'].map(n => [`${n}.css`, { lines: 1, gzip: 200 }]));
  budgets.total = { gzip: 600 };
  assert.deepEqual(checkDir(dir, budgets).problems, []);
  assert.deepEqual(checkDir(dir, { ...budgets, duplicates: { files: 4 } }).problems, []);
  const { problems } = checkDir(dir, { ...budgets, duplicates: { files: 3 } });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /cursor: pointer is in 3 files/);
});

test('a folder is checked file by file, and a broken one makes the run fail', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ws-check-'));
  writeFileSync(join(dir, 'a.css'), GOOD_CSS);
  writeFileSync(join(dir, 'a.js'), 'export const a = () => document.createElement("a");\n');
  const budgets = { 'a.css': { lines: 20, gzip: 400 }, 'a.js': { lines: 3, gzip: 100 }, total: { gzip: 500 } };
  assert.deepEqual(checkDir(dir, budgets).problems, []);
  writeFileSync(join(dir, 'b.css'), inLayer('.ws-b { color: #000; }'));
  const { problems } = checkDir(dir, budgets);
  assert.ok(problems.some(p => p.startsWith('b.css: colour')) && problems.some(p => p.startsWith('b.css: no budget')));
  assert.deepEqual(checkDir(join(dir, 'missing'), {}).problems, []);
});
