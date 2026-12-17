import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { NUMBERS, SWITCHES, compose, contrast, defaults, pieces, read, write } from '../compose/compose.js';
import { ENTRIES, READ, SETS, THEMES } from '../compose/catalogue.js';

const src = new URL('../src/', import.meta.url);
const sources = Object.fromEntries(readdirSync(src).map(file => [file, readFileSync(new URL(file, src), 'utf8')]));
const list = pieces(sources), names = ENTRIES.map(({ name }) => name), base = defaults(sources['tokens.css']);
const count = (text, part) => text.split(part).length - 1;
const load = js => import(`data:text/javascript,${encodeURIComponent(js)}`);

test('the page knows every component, its script and the component a part belongs to', () => {
  assert.deepEqual([...names].sort(), Object.keys(list));
  for (const { name, script, of } of ENTRIES) {
    assert.equal(!!script, `${name}.js` in sources, name);
    if (of) assert.ok(list[name].includes(`${of}.css`), `${name} is said to be a part of ${of}`);
  }
});

test('each has a name, a line about it, something to show and what to write, which its own files understand', () => {
  for (const { name, of, title, what, html, js, sample } of ENTRIES) {
    assert.ok(title && what && (html || js) && (of || sample), name);
    const made = compose(sources, [name]);
    for (const [word] of (html ?? '').matchAll(/\bst-[\w-]+/g)) assert.ok(made.css.includes(`.${word}`), `${name}: ${word}`);
    for (const [, data] of (html ?? '').matchAll(/ (data-[\w-]+)=/g)) assert.ok(made.css.includes(`[${data}`), `${name}: ${data}`);
    if (!js) continue;
    new Function(js); // it can be read
    assert.ok(made.names.some(call => new RegExp(`\\b${call}\\(`).test(js)), `${name}: calls nothing of its own`);
    for (const [, call] of js.matchAll(/^(\w+)\(/gm)) assert.ok(made.names.includes(call), `${name}: ${call}`);
  }
  assert.equal(new Set(ENTRIES.map(({ of, title }) => `${of}: ${title}`)).size, ENTRIES.length);
});

test('a ready set holds only components there are, each once, and a part with its component', () => {
  assert.deepEqual(SETS.Everything, names);
  for (const [set, use] of Object.entries(SETS)) {
    assert.equal(new Set(use).size, use.length, set);
    for (const name of use) { assert.ok(names.includes(name), `${set}: ${name}`); const { of } = ENTRIES.find(one => one.name === name); if (of) assert.ok(use.includes(of), `${set}: ${name}`); }
  }
  assert.ok(Object.values(SETS)[0].length);
});

test('each component alone gives its rules and its functions, and the script can be loaded', async () => {
  for (const name of names) {
    const made = compose(sources, [name]);
    assert.equal(count(made.css, '@layer st.tokens, st.layout, st.components;'), 1, name);
    assert.equal(made.js !== '', list[name].some(file => file.endsWith('.js')), name);
    if (made.js) assert.deepEqual(Object.keys(await load(made.js)).sort(), [...made.names].sort(), name);
  }
});

test('all together, what they share is there once', async () => {
  const { css, js, names: functions } = compose(sources, names);
  assert.equal(count(css, '--st-ground:'), 1);
  assert.equal(count(js, 'const { make } ='), 1);
  assert.deepEqual([...functions].sort(), ['button', 'close', 'date', 'dialog', 'menu', 'sheet', 'tabs', 'toast']);
  assert.deepEqual(Object.keys(await load(js)).sort(), [...functions].sort());
});

test('no rule is lost: the braces and the selectors are those of the files', () => {
  const { css } = compose(sources, names), bare = Object.entries(sources).filter(([file]) => file.endsWith('.css')).map(([, text]) => text.replace(/\/\*[\s\S]*?\*\//g, '')).join('');
  for (const part of ['{', '}', ';']) assert.equal(count(css, part), count(bare, part), part);
});

test('a file comes after those it needs', () => {
  const { css } = compose(sources, ['toast-place', 'card-treatment', 'sheet']);
  for (const [before, after] of [['--st-ground:', '.st-toast {'], ['.st-toast {', '.st-toast[data-y'], ['.st-card {', '.st-card[data-treatment'], ['.st-dialog {', '.st-menu__list']]) {
    assert.ok(css.includes(before) && css.includes(after), `${before} and ${after}`);
    assert.ok(css.indexOf(before) < css.indexOf(after), `${before} before ${after}`);
  }
});

test('a theme takes the place of the defaults and is written once', () => {
  const { css } = compose(sources, ['card'], { theme: { radius: 0, accent: ['#112233', '#aabbcc'], case: false, pad: 1.6 } });
  for (const said of ['--st-radius: 0px;', '--st-accent: light-dark(#112233, #aabbcc);', '--st-case: none;', '--st-tracking: 0;', '--st-pad: 1.6rem;']) assert.equal(count(css, said), 1, said);
  assert.equal(count(css, '--st-radius:'), 1);
  assert.equal(count(compose(sources, ['card'], { theme: { line: 99 } }).css, `--st-line: ${NUMBERS.line.max}px;`), 1);
  assert.equal(compose(sources, ['card'], { theme: base }).css, compose(sources, ['card']).css);
});

test('a theme is only values, so nothing written in an address gets into a file', () => {
  for (const value of ['red', ['#112233'], ['#112233', 'red;} body{'], ['#112233', '#12']]) assert.throws(() => compose(sources, ['card'], { theme: { accent: value } }), /not a value/);
  assert.throws(() => compose(sources, ['card'], { theme: { radius: '1px;} body{' } }), /not a value/);
  assert.throws(() => compose(sources, ['card'], { theme: { '(.*)': 1 } }), /not a value/);
  const state = read('use=card,evil,card,constructor&accent=112233,red;}&radius=1px;}&line=99&scheme=x&__proto__=1&note=*/', base, names);
  assert.deepEqual(state, { use: ['card'], theme: { ...base, line: NUMBERS.line.max }, scheme: 'light' });
  assert.equal(count(compose(sources, ['card'], { note: 'a */ body {} /*' }).css, '*/'), 1);
});

test('what a person chose comes back from the address as it was', () => {
  for (const theme of Object.values(THEMES)) for (const scheme of ['light', 'dark', 'system']) {
    const state = { use: ['date', 'toast'], theme: { ...base, ...theme, motion: false }, scheme };
    assert.deepEqual(read(write(state, base), base, names), state);
  }
  assert.equal(write({ use: ['toast'], theme: base, scheme: 'light' }, base), 'use=toast');
});

test('the defaults are read from tokens.css, all the ones that can be chosen', () => {
  for (const name of [...Object.keys(NUMBERS), ...Object.keys(SWITCHES), ...READ.flat()]) assert.ok(name in base, name);
  assert.deepEqual(base.accent, ['#a0512c', '#e5a37b']);
});

test('the themes to start from can be read, in the light and in the dark', () => {
  assert.equal(contrast('#ffffff', '#000000'), 21);
  for (const [name, theme] of Object.entries(THEMES)) {
    const all = { ...base, ...theme };
    for (const part in theme) assert.ok(part in base, `${name}: ${part}`);
    for (const [ink, ground] of READ) for (const i of [0, 1]) assert.ok(contrast(all[ink][i], all[ground][i]) >= 4.5, `${name}: ${ink} on ${ground}, ${['light', 'dark'][i]}: ${contrast(all[ink][i], all[ground][i]).toFixed(2)}`);
  }
});

test('a script it cannot join is refused, not given broken', () => {
  assert.throws(() => compose({ 'tokens.css': '', 'data.js': '', 'x.css': '/* Needs tokens.css. */', 'x.js': 'export default 1;\n' }, ['x']), /does not know how to join/);
});
