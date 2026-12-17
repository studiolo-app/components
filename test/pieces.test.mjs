import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pieces } from '../tools/pieces.mjs';

test('a piece is its files, what its script imports, what its stylesheet says it needs, and the same of those', () => {
  const found = pieces({
    'tokens.css': '/* the defaults */', 'data.js': '', 'a.css': '/* a: Needs tokens.css. */', 'a.js': "import { mark } from './data.js';",
    'a-part.css': '/* a part. Needs a.css. Not b.css. */', 'b.css': '/* b. Needs a.css and tokens.css. */', 'b.js': "import { a } from './a.js';\n// import { c } from './c.js';",
  });
  assert.deepEqual(found, {
    a: ['a.css', 'a.js', 'data.js', 'tokens.css'],
    'a-part': ['a-part.css', 'a.css', 'a.js', 'data.js', 'tokens.css'],
    b: ['a.css', 'a.js', 'b.css', 'b.js', 'data.js', 'tokens.css'],
  });
});

test('a file that is not there is said, not left out', () => {
  assert.throws(() => pieces({ 'a.css': '/* Needs b.css. */' }), /no such file: b\.css/);
});

const src = new URL('../src/', import.meta.url);
const sources = Object.fromEntries(readdirSync(src).map(file => [file, readFileSync(new URL(file, src), 'utf8')]));

test('every component of the library carries the tokens it reads', () => {
  const list = pieces(sources);
  assert.ok(Object.keys(list).length > 20);
  for (const [name, files] of Object.entries(list)) assert.ok(files.includes('tokens.css'), name);
});

test('the toast alone is four files', () => {
  assert.deepEqual(pieces(sources).toast, ['data.js', 'toast.css', 'toast.js', 'tokens.css']);
});

test('each script has its types, and they name what it exports', () => {
  const shared = { 'data.js': null, 'menu.js': ['menu'] }; // data.js is not part of the interface, nor what menu.js gives to sheet.js
  for (const file of Object.keys(sources).filter(file => file.endsWith('.js'))) {
    const types = sources[file.replace(/js$/, 'd.ts')];
    assert.ok(types, `${file} has no types`);
    const exported = text => [...text.matchAll(/^export (?:const|function) (\w+)/gm)].map(([, name]) => name);
    if (shared[file] !== null) assert.deepEqual(exported(types), shared[file] ?? exported(sources[file]), file);
  }
});
