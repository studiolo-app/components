// What one component needs: its own files, those its script imports, those the head of its stylesheet says it needs ("Needs tokens.css."),
// and the same of each of them. A person who wants one component takes these files and no other.
// node tools/pieces.mjs                      the list, with the weight of each
// node tools/pieces.mjs --zip <dir> <tag>    the archives of a release, from the files of the tag (`git archive`), each with the
//                                            licence: components-<tag>.zip has them all, and there is one for each component,
//                                            which unpacks into components/, so two of them share the files they have in common.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pieceSize } from './check.mjs';

const SHARED = ['tokens.css', 'data.js'];

/** `{ toast: ['data.js', 'toast.css', 'toast.js', 'tokens.css'], … }` for the files `{ name: text }` of a folder. */
export function pieces(sources) {
  const needs = file => [
    ...(file.endsWith('.js') ? [...sources[file].matchAll(/^import\b[^'"]*['"]\.\/([^'"]+)['"]/gm)].map(([, name]) => name) : []),
    ...(file.endsWith('.css') ? [...(/\bNeeds ([^*]*?\.css)\.(?=\s)/.exec(sources[file])?.[1] ?? '').matchAll(/[\w-]+\.css/g)].map(([name]) => name) : []),
  ];
  const add = (file, found) => {
    if (found.has(file)) return found;
    if (!(file in sources)) throw new Error(`no such file: ${file}`);
    found.add(file);
    const twin = file.replace(/\.(js|css)$/, (_, kind) => (kind === 'js' ? '.css' : '.js'));
    for (const other of [...needs(file), ...(twin in sources ? [twin] : [])]) add(other, found);
    return found;
  };
  const names = [...new Set(Object.keys(sources).filter(file => !SHARED.includes(file)).map(file => file.replace(/\.(js|css)$/, '')))];
  return Object.fromEntries(names.sort().map(name => [name, [...add(`${name}.css` in sources ? `${name}.css` : `${name}.js`, new Set())].sort()]));
}

const read = dir => Object.fromEntries(readdirSync(dir).filter(file => /\.(js|css)$/.test(file)).map(file => [file, readFileSync(join(dir, file), 'utf8')]));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url)), src = join(root, 'src'), [option, out, tag] = process.argv.slice(2);
  if (option === '--zip') {
    mkdirSync(out, { recursive: true });
    // the files as they are in git: without the option a checkout on Windows would put its own line ends in the archive
    const git = (...args) => execFileSync('git', ['-C', root, '-c', 'core.autocrlf=false', ...args], { encoding: 'utf8' });
    const files = git('ls-tree', '--name-only', `${tag}:src`).trim().split('\n');
    const sources = Object.fromEntries(files.map(file => [file, git('show', `${tag}:src/${file}`)]));
    const licence = git('show', `${tag}:LICENSE`);
    const zip = (name, folder, list) => {
      git('archive', '--format=zip', `--prefix=${folder}/`, `--add-virtual-file=${folder}/LICENSE:${licence}`, '-o', resolve(out, `${name}.zip`), `${tag}:src`, ...list);
      console.log(`${name}.zip`.padEnd(24), list.length ? list.join(' ') : 'every file');
    };
    zip(`components-${tag}`, `components-${tag}`, []);
    for (const [name, list] of Object.entries(pieces(sources))) zip(name, 'components', list);
  } else if (option) {
    console.error(`unknown option: ${option} (${basename(process.argv[1])} [--zip <dir> <tag>])`);
    process.exit(1);
  } else {
    const sources = read(src);
    for (const [name, list] of Object.entries(pieces(sources))) console.log(name.padEnd(16), String(pieceSize(src, sources, list)).padStart(6), 'B gzip  ', list.join(' '));
  }
}
