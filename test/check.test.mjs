import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { budgetProblems, checkDir, cssViolations, jsViolations, measure, pieceProblems, radiusProblems, ringProblems, tokenProblems } from '../tools/check.mjs';

const GOOD_CSS = `
/* button: <button class="st-button" data-kind="primary|outline|danger"> */
@layer st.components {
  .st-button { font: inherit; padding: .5em .75em; border: var(--st-line) solid transparent; color: var(--st-ink); }
  .st-button:hover, .st-button[data-kind=primary] { background: var(--st-accent); }
  @media (min-width: 40rem) { .st-button { gap: .5em; } }
  @keyframes st-pulse { from { opacity: .4; } to { opacity: 1; } }
}`;
const inLayer = rule => `@layer st.components { ${rule} }`;

test('a stylesheet that keeps the contract passes', () => {
  assert.deepEqual(cssViolations(GOOD_CSS), []);
});

test('each way of breaking the contract in a stylesheet is found', () => {
  const broken = {
    'a hex colour': inLayer('.st-a { color: #fff; }'),
    'a colour function': inLayer('.st-a { background: rgb(0 0 0 / .5); }'),
    'a named colour': inLayer('.st-a { border: 1em solid red; }'),
    'a px length': inLayer('.st-a { padding: 8px; }'),
    'a selector on an ancestor': inLayer('html[data-x] .st-a { color: var(--st-ink); }'),
    'a selector that is not ours': inLayer('button { color: var(--st-ink); }'),
    'line-height': inLayer('.st-a { line-height: 1.5; }'),
    'letter-spacing': inLayer('.st-a { letter-spacing: .1em; }'),
    'a font shorthand': inLayer('.st-a { font: 14px/1.4 serif; }'),
    'a font family': inLayer('.st-a { font-family: Arial; }'),
    'a nested rule': inLayer('.st-a { color: var(--st-ink); .st-b { color: var(--st-ink); } }'),
    'a rule outside the layer': '.st-a { color: var(--st-ink); }',
    'a display that hidden cannot take away': inLayer('.st-a { gap: 1em; display: flex; }'),
    'the same on one of two': inLayer('.st-a:where(:not([hidden])), .st-b { display: flex; }'),
  };
  for (const [what, css] of Object.entries(broken)) assert.notEqual(cssViolations(css).length, 0, `not found: ${what}`);
});

test('a display that hidden takes away passes, and so do an open dialog, an open popover and a part that is drawn', () => {
  for (const rule of ['.st-a:where(:not([hidden])) { display: flex; }', '.st-a[open] { display: flex; }', '.st-a:popover-open { display: flex; }', '.st-a::before { display: block; }', '.st-a { display: none; }']) assert.deepEqual(cssViolations(inLayer(rule)), [], rule);
});

test('letter-spacing is allowed only from a token, so the person can turn it off', () => {
  assert.deepEqual(cssViolations(inLayer('.st-a { letter-spacing: var(--st-tracking); }')), []);
  assert.notEqual(cssViolations(inLayer('.st-a { letter-spacing: .1em; }')).length, 0);
  assert.notEqual(cssViolations(inLayer('.st-a { word-spacing: var(--st-x); }')).length, 0);
});

test('a colour inside a token is fine, and a comment is not code', () => {
  assert.deepEqual(cssViolations(inLayer('.st-a { color: var(--st-red, var(--st-ink)); } /* #fff red 8px */')), []);
});

test('the tokens file holds literals, but only as --st- properties on the page and in a container', () => {
  assert.deepEqual(cssViolations('@layer st.tokens { :where(:root, :host) { --st-ink: #1f2a2e; --st-radius: 16px; } }', { tokens: true }), []);
  assert.notEqual(cssViolations('@layer st.tokens { :root { --st-ink: #fff; } }', { tokens: true }).length, 0);
  assert.notEqual(cssViolations('@layer st.tokens { :where(:root, :host) { color: #fff; } }', { tokens: true }).length, 0);
});

test('a script with no dependency passes, and each way of breaking the contract is found', () => {
  assert.deepEqual(jsViolations(`import { h } from './h.js';\n// el.innerHTML = x\nexport const a = () => h('a');`), []);
  for (const js of ["import x from 'lodash';", "import x from 'https://cdn.example/x.js';", 'el.innerHTML = text;',
    'el.insertAdjacentHTML("beforeend", s);', 'window.addEventListener("click", f);', 'document.addEventListener("click", f);']) {
    assert.notEqual(jsViolations(js).length, 0, `not found: ${js}`);
  }
});

test('lines count code only, and the weight is the gzip size of the code with its comments out', () => {
  const css = '/* a\n   comment */\n\n.st-a { color: var(--st-ink); }\n';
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
  const ring = 'outline: var(--st-focus-width) solid var(--st-focus-color, var(--st-accent)); box-shadow: 0 0 0 var(--st-focus-halo) var(--st-ground);';
  const spread = ring.replace('; ', ';\n    ');
  const same = { 'a.css': inLayer(`.st-a:focus-visible { ${ring} }`), 'b.css': inLayer(`.st-b:focus-visible, .st-c:focus-visible { ${spread} }`), 'c.css': inLayer('.st-d { color: var(--st-ink); }') };
  assert.deepEqual(ringProblems(same), []);
  const problems = ringProblems({ ...same, 'd.css': inLayer('.st-e:focus-visible { outline: 1em solid var(--st-ink); }') });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^d\.css: the focus ring of \.st-e:focus-visible/);
  assert.deepEqual(ringProblems({}), []);
});

test('every control rounds its corner by the same factor, and the one that differs is found', () => {
  const same = { 'a.css': inLayer('.st-a { border-radius: calc(var(--st-radius) * .6); }'), 'b.css': inLayer('.st-b { padding: 0; border-radius: calc( var(--st-radius)  *  .6 ); }'), 'c.css': inLayer('.st-c { border-radius: var(--st-radius); }') };
  assert.deepEqual(radiusProblems(same), []);
  const problems = radiusProblems({ ...same, 'd.css': inLayer('.st-d { border-radius: calc(var(--st-radius) * .5); }') });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^d\.css: the corner of \.st-d is the radius times \.5, not \.6/);
  assert.deepEqual(radiusProblems({}), []);
});

test('a token read with no fallback must be defined, and the one that is not is found', () => {
  const sources = { 'tokens.css': '@layer st.tokens { :where(:root, :host) { --st-ink: #000; --st-line: 1px; } }', 'a.css': inLayer('.st-a { color: var(--st-ink); border: var(--st-line) solid var(--st-edge, var(--st-ink)); animation: x var(--st-time); }'), 'a.js': "el.style.setProperty('--st-time', '1s');" };
  assert.deepEqual(tokenProblems(sources), []);
  const problems = tokenProblems({ ...sources, 'b.css': inLayer('.st-b { color: var(--st-missing); background: var(--st-missing); outline: var(--st-edge, 0); }') });
  assert.deepEqual(problems, ['b.css: var(--st-missing) is read with no fallback and nothing defines it']);
  assert.deepEqual(tokenProblems({}), []);
});

test('a piece may not weigh more than the lightest library found for it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'st-piece-'));
  const sources = { 'p.css': inLayer('.st-p { cursor: pointer; }'), 'p.js': 'import { a } from "./d.js"; export const p = () => a("p");\n', 'd.js': 'export const a = x => document.createElement(x);\n',
    'tokens.css': inLayer('.st-p { padding: 0; }') };
  for (const [file, text] of Object.entries(sources)) writeFileSync(join(dir, file), text);
  const piece = (library, files = ['p.css', 'p.js', 'd.js']) => ({ p: { files, library, source: 'lib 1.0' } });
  assert.deepEqual(pieceProblems(dir, sources, piece(10000)), []);
  assert.match(pieceProblems(dir, sources, piece(10))[0], /p: \d+ B gzip with tokens, over the lightest library found, lib 1\.0, at 10 B/);
  assert.match(pieceProblems(dir, sources, piece(1, ['x.css']))[0], /no such file: x\.css/);
  assert.deepEqual(pieceProblems(dir, sources), []);
});

test('a folder is checked file by file, and a broken one makes the run fail', () => {
  const dir = mkdtempSync(join(tmpdir(), 'st-check-'));
  writeFileSync(join(dir, 'a.css'), GOOD_CSS);
  writeFileSync(join(dir, 'a.js'), 'export const a = () => document.createElement("a");\n');
  writeFileSync(join(dir, 'tokens.css'), '@layer st.tokens { :where(:root, :host) { --st-ink: #000; --st-line: 1px; --st-accent: #f00; } }\n');
  const budgets = { 'a.css': { lines: 20, gzip: 400 }, 'a.js': { lines: 3, gzip: 100 }, 'tokens.css': { lines: 5, gzip: 200 }, total: { gzip: 800 } };
  assert.deepEqual(checkDir(dir, budgets).problems, []);
  writeFileSync(join(dir, 'b.css'), inLayer('.st-b { color: #000; }'));
  const { problems } = checkDir(dir, budgets);
  assert.ok(problems.some(p => p.startsWith('b.css: colour')) && problems.some(p => p.startsWith('b.css: no budget')));
  assert.deepEqual(checkDir(join(dir, 'missing'), {}).problems, []);
});
