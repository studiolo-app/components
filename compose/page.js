// The page: it reads src/, keeps what a person chose in its own address, and shows in the preview the very files it gives to download.
import { NUMBERS, SWITCHES, compose, contrast, defaults, read, write } from './compose.js';
import { CATALOGUE, ENTRIES, READ, THEMES } from './catalogue.js';
import { toast } from '../src/toast.js';

const at = id => document.getElementById(id);
const make = (tag, props = {}, ...children) => { const el = Object.assign(document.createElement(tag), props); el.append(...children); return el; };
const SAID = { radius: 'Corners', line: 'Lines', pad: 'Room inside a card', gap: 'Space between things', case: 'Small headings in capitals', dot: 'A dot beside a state', pill: 'Round tabs and chips', motion: 'Motion',
  ground: 'Page', surface: 'Card', raised: 'Raised', ink: 'Text', muted: 'Quiet text', rule: 'Line', accent: 'Accent', 'on-accent': 'Text on the accent', attention: 'Attention', positive: 'Positive' };
const SCHEMES = { light: ['Light', 'light'], dark: ['Dark', 'dark'], system: ['As the system', 'light dark'] };

const files = ['tokens.css', 'data.js', ...ENTRIES.flatMap(({ name, script }) => [`${name}.css`, ...(script ? [`${name}.js`] : [])])];
const text = async path => { const answer = await fetch(new URL(path, import.meta.url)); if (!answer.ok) throw new Error(`${path}: ${answer.status}`); return answer.text(); };
const sources = {};
let version;
try {
  [version] = await Promise.all([text('../package.json').then(json => JSON.parse(json).version), ...files.map(async file => { sources[file] = await text(`../src/${file}`); })]);
} catch (error) { at('state').textContent = `The components could not be read (${error.message}).`; throw error; }

const base = defaults(sources['tokens.css']), names = ENTRIES.map(({ name }) => name), colours = Object.keys(base).filter(name => Array.isArray(base[name]));
const whole = theme => ({ ...base, ...theme });
let state, made;

// ---- what can be chosen; every control writes in `state` and calls change(), and reads it again in show()

const controls = []; // [element, how it takes its value from the state]
const put = (el, from) => { controls.push([el, from]); return el; };

for (const { group, list } of CATALOGUE) {
  const row = ({ name, of, what }) => {
    const box = put(make('input', { type: 'checkbox', className: 'st-check', value: name }), el => { el.checked = state.use.includes(name); });
    box.onchange = () => {
      const use = new Set(state.use);
      // a part wants its component, and a component taken away takes its parts with it
      if (box.checked) { use.add(name); if (of) use.add(of); } else for (const entry of ENTRIES) if (entry.name === name || entry.of === name) use.delete(entry.name);
      change({ use: names.filter(one => use.has(one)) });
    };
    return make('label', { className: of ? 'part' : '' }, box, make('span', {}, name, make('small', { textContent: what })));
  };
  const rows = list.filter(({ of }) => !of).map(one => make('div', {}, row(one), ...list.filter(({ of }) => of === one.name).map(row)));
  at('components').append(make('fieldset', {}, make('legend', { className: 'st-eyebrow', textContent: group }), make('div', { className: 'many' }, ...rows)));
}
at('all').onclick = () => change({ use: names });
at('none').onclick = () => change({ use: [] });

const radio = (name, label, checked, choose) => {
  const el = put(make('input', { type: 'radio', name }), input => { input.checked = checked(); });
  el.onchange = choose;
  return make('label', { className: 'st-choice' }, el, label);
};
for (const [name, theme] of Object.entries(THEMES)) at('themes').append(radio('theme', name, () => write({ ...state, theme: whole(theme) }, base) === write(state, base), () => change({ theme: whole(theme) })));
for (const [scheme, [label]] of Object.entries(SCHEMES)) at('scheme').append(radio('scheme', label, () => state.scheme === scheme, () => change({ scheme })));

const pair = name => [make('span', { textContent: SAID[name] ?? name }), ...['light', 'dark'].map((mode, i) => {
  const el = put(make('input', { type: 'color', ariaLabel: `${SAID[name] ?? name}, ${mode}` }), input => { input.value = state.theme[name][i]; });
  el.oninput = () => {
    const theme = { ...state.theme, [name]: state.theme[name].with(i, el.value) };
    // a new accent takes the text that reads best on it; it can still be changed after
    if (name === 'accent') theme['on-accent'] = theme['on-accent'].with(i, contrast(el.value, '#ffffff') >= contrast(el.value, '#111111') ? '#ffffff' : '#111111');
    change({ theme });
  };
  return el;
})];
const heads = () => ['', 'Light', 'Dark'].map(textContent => make('small', { textContent }));
at('accent').append(...heads(), ...pair('accent'));
at('colours').append(...heads(), ...colours.filter(name => name !== 'accent').flatMap(pair));
for (const [name, { unit, min, max, step }] of Object.entries(NUMBERS)) {
  const value = put(make('output', {}), el => { el.textContent = `${state.theme[name]} ${unit}`; });
  const slider = put(make('input', { type: 'range', min, max, step }), el => { el.value = state.theme[name]; });
  slider.oninput = () => change({ theme: { ...state.theme, [name]: Number(slider.value) } });
  at('numbers').append(make('label', {}, SAID[name], value, slider));
}
for (const name of Object.keys(SWITCHES)) {
  const box = put(make('input', { type: 'checkbox', className: 'st-check' }), el => { el.checked = state.theme[name]; });
  box.onchange = () => change({ theme: { ...state.theme, [name]: box.checked } });
  at('switches').append(make('label', { className: 'tick' }, box, SAID[name]));
}

// ---- what comes out

const address = () => `${location.origin}${location.pathname}#${write(state, base)}`;
const compressed = async content => (await new Response(new Blob([content]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;
const kB = bytes => `${(bytes / 1000).toFixed(1)} kB`;

async function weigh() {
  const now = made, [css, js] = await Promise.all([compressed(now.css), now.js ? compressed(now.js) : 0]);
  if (now !== made) return; // something else was chosen in the meantime
  at('weight').textContent = `${state.use.length === 1 ? 'One component' : `${state.use.length} components`}: ${kB(css)} of CSS${js ? ` and ${kB(js)} of JavaScript` : ' and no JavaScript'}, compressed as a server sends them.`;
}

/** The page of the preview: the stylesheet and the script as they will be downloaded, and a sample of each component. */
let script;
function draw() {
  if (script) URL.revokeObjectURL(script);
  script = made.js && URL.createObjectURL(new Blob([made.js], { type: 'text/javascript' }));
  at('frame').srcdoc = `<!doctype html><html lang="en"><meta charset="utf-8"><style id="made"></style><style>
    body { margin: 0; padding: 1.25rem; display: grid; gap: 1.25rem; font: 1rem/1.4 system-ui, sans-serif; background: var(--st-ground); color: var(--st-ink); }
    section > h2 { margin: 0 0 .5rem; font-size: .75rem; font-weight: 400; color: var(--st-muted); } section :is(h3, p) { margin: 0; }
    .line { display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; } label:not([class]) { display: grid; gap: .25rem; } .row { display: flex; gap: .4rem; align-items: center; }
    .st-skeleton, .st-empty, .st-grid { flex: 1; } i { padding: .5rem; border: 1px dashed var(--st-rule); } .plain:not(.st-button) { font: inherit; padding: .4em .8em; color: inherit; background: var(--st-raised); border: 1px solid var(--st-rule); border-radius: .4em; }
  </style><body><script type="module">
    import { ENTRIES } from '${new URL('catalogue.js', import.meta.url)}';
    const c = ${script ? `await import('${script}')` : '{}'};
    for (const { name, sample } of ENTRIES) if (${JSON.stringify(state.use)}.includes(name)) {
      const part = document.createElement('section'), place = document.createElement('div'), shown = sample(c);
      place.className = 'line';
      if (typeof shown === 'string') place.innerHTML = shown; else place.append(shown);
      part.innerHTML = '<h2>' + name + '</h2>'; part.append(place); document.body.append(part);
      if (${state.use.includes('button')}) for (const el of part.querySelectorAll('.plain')) { el.classList.add('st-button'); el.dataset.kind = 'outline'; }
    }
    document.addEventListener('click', event => { if (event.target.closest('a[href="#"]')) event.preventDefault(); });
    document.documentElement.dataset.ready = '';
  <\/script>`;
}
/** The theme changes without drawing the samples again, so an open calendar stays open while a colour is chosen. */
function dress() {
  const page = at('frame').contentDocument, style = page?.getElementById('made');
  if (!style) return;
  style.textContent = made.css;
  page.documentElement.style.colorScheme = SCHEMES[state.scheme][1];
}
at('frame').onload = dress;

function show(drawn) {
  for (const [el, from] of controls) from(el);
  history.replaceState(null, '', `#${write(state, base)}`);
  const note = `Studiolo components ${version}: ${state.use.join(', ')}. MIT licence, Copyright (c) 2026 Studiolo, https://github.com/studiolo-app/components/blob/main/LICENSE\n   To change it: ${address()}`;
  made = compose(sources, state.use, { theme: state.theme, note });
  const empty = !state.use.length;
  at('css').disabled = empty;
  at('js').disabled = !made.js;
  if (empty) at('weight').textContent = 'Nothing chosen yet.'; else weigh();
  at('snippet').textContent = empty ? '' : ['<link rel="stylesheet" href="components.css">', ...(state.scheme === 'light' ? [] : [`<style>:root { color-scheme: ${SCHEMES[state.scheme][1]}; }</style>`]),
    ...(made.js ? ['<script type="module">', `  import { ${made.names.join(', ')} } from './components.js';`, '</script>'] : [])].join('\n');
  at('said').textContent = state.use.map(name => /^\/\*\s*([\s\S]*?)\s*\*\//.exec(sources[`${name}.css`])[1].replace(/\n {3}/g, '\n')).join('\n\n');
  const hard = READ.flatMap(([ink, ground]) => ['light', 'dark'].map((mode, i) => [ink, ground, mode, contrast(state.theme[ink][i], state.theme[ground][i])])).filter(([, , , ratio]) => ratio < 4.5);
  at('warnings').textContent = hard.length ? `Hard to read, under the 4.5 to 1 that text needs: ${hard.map(([ink, ground, mode, ratio]) => `“${SAID[ink]}” on “${SAID[ground]}”, ${mode} (${ratio.toFixed(1)})`).join('; ')}.` : '';
  if (drawn) draw(); else dress();
}
function change(part) { state = { ...state, ...part }; show('use' in part); }

// a file is let go when the next one is saved: let go at once, a browser may not have read it yet
let kept;
const save = (name, type, content) => { if (kept) URL.revokeObjectURL(kept); kept = URL.createObjectURL(new Blob([content], { type })); make('a', { href: kept, download: name }).click(); };
at('css').onclick = () => save('components.css', 'text/css', made.css);
at('js').onclick = () => save('components.js', 'text/javascript', made.js);
const copy = async content => { try { await navigator.clipboard.writeText(content); toast('Copied'); } catch { toast('The browser did not allow the copy: select the text instead', { tone: 'error', duration: 5000 }); } };
at('copy').onclick = () => copy(at('snippet').textContent);
at('link').onclick = () => copy(address());

const fromAddress = () => { state = read(location.hash.slice(1), base, names); if (!location.hash) state.use = ['button', 'field', 'date', 'toast']; show(true); };
addEventListener('hashchange', fromAddress);
fromAddress();
at('state').remove();
for (const part of document.querySelectorAll('main > [hidden]')) part.hidden = false;
