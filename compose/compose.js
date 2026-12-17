// The chosen components as one stylesheet and one script, with the chosen theme in the place of the defaults. Text in, text out: the page,
// the tests and tools/pieces.mjs use it, and it reads no file. `sources` is `{ 'toast.css': text, … }`, the files of src/.
const SHARED = ['tokens.css', 'data.js'];

/** The files a file says it needs: what a script imports, what the head of a stylesheet says ("Needs tokens.css."). */
const needs = (sources, file) => file.endsWith('.js')
  ? [...sources[file].matchAll(/^import\b[^'"]*['"]\.\/([^'"]+)['"]/gm)].map(([, name]) => name)
  : [...(/\bNeeds ([^*]*?\.css)\.(?=\s)/.exec(sources[file])?.[1] ?? '').matchAll(/[\w-]+\.css/g)].map(([name]) => name);

/** The files of one component, each after those it needs: its own, and the same of each. */
function collect(sources, file, found = new Set()) {
  if (found.has(file)) return found;
  if (!(file in sources)) throw new Error(`no such file: ${file}`);
  const twin = file.endsWith('.js') ? file.replace(/js$/, 'css') : file.replace(/css$/, 'js');
  for (const other of needs(sources, file)) collect(sources, other, found);
  found.add(file);
  if (twin in sources) collect(sources, twin, found);
  return found;
}
const entry = (sources, name) => `${name}.css` in sources ? `${name}.css` : `${name}.js`;

/** `{ toast: ['data.js', 'toast.css', 'toast.js', 'tokens.css'], … }`: what each component needs. */
export function pieces(sources) {
  const names = [...new Set(Object.keys(sources).filter(file => /^[\w-]+\.(js|css)$/.test(file) && !SHARED.includes(file)).map(file => file.replace(/\.(js|css)$/, '')))];
  return Object.fromEntries(names.sort().map(name => [name, [...collect(sources, entry(sources, name))].sort()]));
}

// ---- the theme

/** The tokens a person may set with a number, and where they stop. */
export const NUMBERS = { radius: { unit: 'px', min: 0, max: 32, step: 1 }, line: { unit: 'px', min: 0, max: 4, step: .5 }, pad: { unit: 'rem', min: .5, max: 2.5, step: .05 }, gap: { unit: 'rem', min: .25, max: 2, step: .05 } };
/** And with a yes or a no: the value of each. */
export const SWITCHES = { case: ['none', 'uppercase'], dot: ['0', '1'], pill: ['0', '1'], motion: ['0', '1'] };
const HEX = /^#[0-9a-f]{6}$/;

/** What `tokens.css` says: `{ accent: ['#a0512c', '#e5a37b'], radius: 16, dot: true, … }`, colours as a light and a dark one. */
export function defaults(tokens) {
  const found = {};
  for (const [, name, value] of tokens.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--st-([a-z-]+): ([^;]+);/g)) {
    const pair = /^light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\)$/.exec(value);
    if (pair) found[name] = [pair[1], pair[2]];
    else if (name in NUMBERS) found[name] = parseFloat(value);
    else if (name in SWITCHES) found[name] = value === SWITCHES[name][1];
  }
  return found;
}

/** A value as CSS, or nothing when it is not one a person could have chosen: a theme may come from the address of the page. */
function written(name, value) {
  if (Array.isArray(value)) return value.length === 2 && value.every(color => HEX.test(color)) ? `light-dark(${value.join(', ')})` : undefined;
  if (name in NUMBERS) { const { unit, min, max } = NUMBERS[name]; return Number.isFinite(value) ? `${Math.min(max, Math.max(min, value))}${unit}` : undefined; }
  return name in SWITCHES ? SWITCHES[name][+!!value] : undefined;
}

/** How far two colours are apart, as WCAG measures it: 4.5 is the least for text. */
export function contrast(one, two) {
  const light = color => [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16) / 255).map(part => part <= .04045 ? part / 12.92 : ((part + .055) / 1.055) ** 2.4)
    .reduce((sum, part, i) => sum + part * [.2126, .7152, .0722][i], 0);
  const [a, b] = [light(one), light(two)];
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

// ---- what a person chose, in the address of the page

/** `{ use: ['date', 'toast'], theme: { radius: 0 }, scheme: 'dark' }` as `use=date,toast&radius=0&scheme=dark`; what is as in `base` is left out. */
export function write({ use, theme, scheme }, base) {
  const parts = [`use=${use.join(',')}`];
  for (const name in base) if (String(theme[name]) !== String(base[name])) parts.push(`${name}=${Array.isArray(theme[name]) ? theme[name].map(color => color.slice(1)).join(',') : +theme[name]}`);
  if (scheme !== 'light') parts.push(`scheme=${scheme}`);
  return parts.join('&');
}
/** The other way. What is not a component, a token or a value it may have is ignored. */
export function read(text, base, names) {
  const said = new URLSearchParams(text), theme = { ...base };
  for (const name in base) {
    const value = said.get(name);
    if (value == null || value === '') continue;
    const wanted = Array.isArray(base[name]) ? value.split(',').map(color => `#${color}`) : typeof base[name] === 'number' ? Number(value) : value === '1';
    if (written(name, wanted) !== undefined) theme[name] = typeof wanted === 'number' ? Math.min(NUMBERS[name].max, Math.max(NUMBERS[name].min, wanted)) : wanted;
  }
  return { use: (said.get('use') ?? '').split(',').filter((name, i, all) => names.includes(name) && all.indexOf(name) === i), theme, scheme: ['light', 'dark', 'system'].includes(said.get('scheme')) ? said.get('scheme') : 'light' };
}

// ---- the two files

const bare = css => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\n/gm, '').trim();

/** A module as one value: what it exports, with the rest of it out of sight, so two files may use the same name inside. */
function wrapped(sources, file) {
  const names = [], body = sources[file].replace(/^import .*\n/gm, '').replace(/^\s*\/\/.*\n/gm, '').replace(/^export const (\w+)/gm, (_, name) => { names.push(name); return `const ${name}`; }).trim();
  if (/^\s*(import|export)\b/m.test(body)) throw new Error(`${file}: an import or an export that compose.js does not know how to join`);
  return { names, text: `const { ${names.join(', ')} } = (() => {\n${body}\nreturn { ${names.join(', ')} };\n})();` };
}

/** `{ css, js, names }` for the components `use`: every shared file once, the theme written in the tokens, `note` at the head of both.
 *  `names` are the functions the script exports; `js` is empty when no component has a script. */
export function compose(sources, use, { theme = {}, note = '' } = {}) {
  const files = [...use.reduce((found, name) => collect(sources, entry(sources, name), found), new Set())];
  const tokens = Object.entries(theme).reduce((css, [name, value]) => {
    const said = written(name, value);
    if (said === undefined) throw new Error(`${name}: not a value for it`);
    return css.replace(new RegExp(`(--st-${name}: )[^;]+`), `$1${said}`);
  }, bare(sources['tokens.css'])).replace(theme.case === false ? /(--st-tracking: )[^;]+/ : /^$/, '$10'); // only capitals are spaced
  const css = files.filter(file => file.endsWith('.css')).map(file => file === 'tokens.css' ? tokens : bare(sources[file]));
  const scripts = files.filter(file => file.endsWith('.js')).map(file => ({ file, ...wrapped(sources, file) }));
  // what a file exports only for another one is not part of the interface: a function with the name of its file is, else all it has
  const names = scripts.filter(({ file }) => file !== 'data.js').flatMap(({ file, names }) => names.includes(file.slice(0, -3)) ? [file.slice(0, -3)] : names);
  const head = note && `/*! ${note.replaceAll('*/', '')} */`, join = (...parts) => parts.filter(Boolean).join('\n') + '\n';
  return { css: css.length ? join(head, ...css) : '', js: names.length ? join(head, ...scripts.map(({ text }) => text), `export { ${names.join(', ')} };`) : '', names };
}
