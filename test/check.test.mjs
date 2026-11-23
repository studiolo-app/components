import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { budgetProblems, checkDir, cssViolations, jsViolations, measure, pieceProblems, radiusProblems, ringProblems, tokenProblems } from '../tools/check.mjs';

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

test('lines count code only, and the weight is the gzip size of the code with its comments out', () => {
  const css = '/* a\n   comment */\n\n.ws-a { color: var(--ws-ink); }\n';
  assert.equal(measure(css, 'css').lines, 1);
  assert.equal(measure('// x\n\nexport const a = 1;\n/* y */\n', 'js').lines, 1);
  assert.ok(measure(css, 'css').gzip > 0);
  assert.equal(measure(css, 'css').gzip, measure(`/* ${'a longer comment '.repeat(40)} */\n${css}`, 'css').gzip);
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

test('every focus ring is written the same way, and the one that differs is found', () => {
  const ring = 'outline: var(--ws-focus-width) solid var(--ws-focus-color, var(--ws-accent)); box-shadow: 0 0 0 var(--ws-focus-halo) var(--ws-ground);';
  const spread = ring.replace('; ', ';\n    ');
  const same = { 'a.css': inLayer(`.ws-a:focus-visible { ${ring} }`), 'b.css': inLayer(`.ws-b:focus-visible, .ws-c:focus-visible { ${spread} }`), 'c.css': inLayer('.ws-d { color: var(--ws-ink); }') };
  assert.deepEqual(ringProblems(same), []);
  const problems = ringProblems({ ...same, 'd.css': inLayer('.ws-e:focus-visible { outline: 1em solid var(--ws-ink); }') });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^d\.css: the focus ring of \.ws-e:focus-visible/);
  assert.deepEqual(ringProblems({}), []);
});

test('every control rounds its corner by the same factor, and the one that differs is found', () => {
  const same = { 'a.css': inLayer('.ws-a { border-radius: calc(var(--ws-radius) * .6); }'), 'b.css': inLayer('.ws-b { padding: 0; border-radius: calc( var(--ws-radius)  *  .6 ); }'), 'c.css': inLayer('.ws-c { border-radius: var(--ws-radius); }') };
  assert.deepEqual(radiusProblems(same), []);
  const problems = radiusProblems({ ...same, 'd.css': inLayer('.ws-d { border-radius: calc(var(--ws-radius) * .5); }') });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^d\.css: the corner of \.ws-d is the radius times \.5, not \.6/);
  assert.deepEqual(radiusProblems({}), []);
});

test('a token read with no fallback must be defined, and the one that is not is found', () => {
  const sources = { 'tokens.css': '@layer ws.tokens { :where(:root, :host) { --ws-ink: #000; --ws-line: 1px; } }', 'a.css': inLayer('.ws-a { color: var(--ws-ink); border: var(--ws-line) solid var(--ws-edge, var(--ws-ink)); animation: x var(--ws-time); }'), 'a.js': "el.style.setProperty('--ws-time', '1s');" };
  assert.deepEqual(tokenProblems(sources), []);
  const problems = tokenProblems({ ...sources, 'b.css': inLayer('.ws-b { color: var(--ws-missing); background: var(--ws-missing); outline: var(--ws-edge, 0); }') });
  assert.deepEqual(problems, ['b.css: var(--ws-missing) is read with no fallback and nothing defines it']);
  assert.deepEqual(tokenProblems({}), []);
});

test('a piece may not weigh more than the lightest library found for it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ws-piece-'));
  const sources = { 'p.css': inLayer('.ws-p { cursor: pointer; }'), 'p.js': 'import { a } from "./d.js"; export const p = () => a("p");\n', 'd.js': 'export const a = x => document.createElement(x);\n',
    'tokens.css': inLayer('.ws-p { padding: 0; }') };
  for (const [file, text] of Object.entries(sources)) writeFileSync(join(dir, file), text);
  const piece = (library, files = ['p.css', 'p.js', 'd.js']) => ({ p: { files, library, source: 'lib 1.0' } });
  assert.deepEqual(pieceProblems(dir, sources, piece(10000)), []);
  assert.match(pieceProblems(dir, sources, piece(10))[0], /p: \d+ B gzip with tokens, over the lightest library found, lib 1\.0, at 10 B/);
  assert.match(pieceProblems(dir, sources, piece(1, ['x.css']))[0], /no such file: x\.css/);
  assert.deepEqual(pieceProblems(dir, sources), []);
});

test('a folder is checked file by file, and a broken one makes the run fail', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ws-check-'));
  writeFileSync(join(dir, 'a.css'), GOOD_CSS);
  writeFileSync(join(dir, 'a.js'), 'export const a = () => document.createElement("a");\n');
  writeFileSync(join(dir, 'tokens.css'), '@layer ws.tokens { :where(:root, :host) { --ws-ink: #000; --ws-line: 1px; --ws-accent: #f00; } }\n');
  const budgets = { 'a.css': { lines: 20, gzip: 400 }, 'a.js': { lines: 3, gzip: 100 }, 'tokens.css': { lines: 5, gzip: 200 }, total: { gzip: 800 } };
  assert.deepEqual(checkDir(dir, budgets).problems, []);
  writeFileSync(join(dir, 'b.css'), inLayer('.ws-b { color: #000; }'));
  const { problems } = checkDir(dir, budgets);
  assert.ok(problems.some(p => p.startsWith('b.css: colour')) && problems.some(p => p.startsWith('b.css: no budget')));
  assert.deepEqual(checkDir(join(dir, 'missing'), {}).problems, []);
});
