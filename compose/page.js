// The page: it reads src/, shows each component with the very sheet and script it composes, keeps what a person chose in its own address, and
// gives the two files. Everything that can be chosen writes in `state` by change(), and reads it again in show().
import { NUMBERS, SWITCHES, compose, contrast, defaults, read, write } from './compose.js';
import { CATALOGUE, ENTRIES, READ, SETS, THEMES } from './catalogue.js';

const at = id => document.getElementById(id);
const make = (tag, props = {}, ...children) => { const el = Object.assign(document.createElement(tag), props); el.append(...children); return el; };
const button = (textContent, onclick, size) => { const el = make('button', { type: 'button', className: size ? 'st-button' : 'st-button tall', textContent, onclick }); el.dataset.kind = 'outline'; return el; };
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
const entry = Object.fromEntries(ENTRIES.map(one => [one.name, one])), partsOf = name => ENTRIES.filter(({ of }) => of === name);
const called = ({ of, title }) => of ? `${entry[of].title}: ${title.toLowerCase()}` : title;
const whole = theme => ({ ...base, ...theme });
const has = name => state.use.includes(name);
// the cards are drawn with the composed script, all of it: what works here works in the file a person takes
const c = await import(URL.createObjectURL(new Blob([compose(sources, names).js], { type: 'text/javascript' })));
let state, made;
const address = () => `${location.origin}${location.pathname}#${write(state, base)}`;
const keep = () => history.replaceState(null, '', address());

const controls = []; // [element, how it takes its value from the state]
const put = (el, from) => { controls.push([el, from]); return el; };

// ---- the shelf

/** Adds a component, or takes it away: a part wants its component, and a component taken away takes its parts with it. */
const toggle = name => {
  const gone = has(name) ? [name, ...partsOf(name).map(part => part.name)] : [], more = gone.length ? [] : [name, entry[name].of];
  change({ use: names.filter(one => more.includes(one) || (has(one) && !gone.includes(one))) });
};

for (const [i, { group, list }] of CATALOGUE.entries()) {
  const head = make('h2', { id: `group-${i}`, textContent: group }), cards = list.filter(({ of }) => !of).map(({ name, title, what, sample }) => {
    const stage = put(make('div', { className: 'stage' }), el => {
      const now = partsOf(name).map(part => part.name).filter(has).join(); // drawn again only when its parts change
      if (el.dataset.parts === now) return;
      el.dataset.parts = now;
      const shown = sample(c, has);
      if (typeof shown === 'string') el.innerHTML = shown; else el.replaceChildren(...[shown].flat().filter(Boolean));
    });
    const add = put(make('button', { type: 'button', className: 'st-button tall add', value: name, onclick: () => toggle(name) }), el => {
      el.textContent = has(name) ? 'Added' : 'Add';
      el.ariaLabel = `${el.textContent}: ${title}`;
      el.dataset.kind = has(name) ? 'primary' : 'outline';
    });
    const parts = partsOf(name).map(part => put(make('button', { type: 'button', className: 'st-chip', value: part.name, textContent: part.title, title: part.what, onclick: () => toggle(part.name) }), el => { el.ariaPressed = has(part.name); }));
    return put(make('article', { className: 'piece' }, stage, make('div', { className: 'label' }, make('div', { className: 'fill' }, make('h3', { textContent: title }), make('small', { textContent: what })), add),
      ...(parts.length ? [put(make('div', { className: 'parts', role: 'group', ariaLabel: `Parts of ${title}` }, ...parts), el => { el.hidden = !has(name); })] : [])), el => { el.toggleAttribute('data-on', has(name)); });
  });
  const section = make('section', { className: 'group' }, head, make('div', { className: 'shelf' }, ...cards));
  section.setAttribute('aria-labelledby', head.id);
  at('components').append(section);
  at('jump').append(make('button', { type: 'button', className: 'st-chip tall', textContent: group, onclick: () => section.scrollIntoView() }));
}
for (const [name, use] of Object.entries(SETS)) at('sets').append(button(name, () => {
  const before = state.use;
  if (String(before) === String(names.filter(one => use.includes(one)))) return;
  change({ use: names.filter(one => use.includes(one)) });
  if (before.length) c.toast(`${name}: in place of what you had`, { duration: 6000, action: { label: 'Undo', onclick: () => change({ use: before }) } });
}));
for (const one of ENTRIES) {
  const chip = put(make('button', { type: 'button', className: 'st-chip', ariaLabel: `Take ${called(one)} away`, onclick() {
    toggle(one.name);
    // the chip is gone, and the focus goes to the next one
    (at('mine').querySelector(`[value="${one.name}"] ~ :not([hidden])`) ?? at('mine').querySelector(':scope > :not([hidden])') ?? at('open-look')).focus();
  }, value: one.name }, called(one), make('span', { ariaHidden: true, textContent: '×' })), el => { el.hidden = !has(one.name); });
  at('mine').append(chip);
}

// ---- the look

const radio = (name, label, checked, choose) => {
  const el = put(make('input', { type: 'radio', name }), input => { input.checked = checked(); });
  el.onchange = choose;
  return make('label', { className: 'st-choice' }, el, label);
};
for (const place of ['looks', 'looks-here']) for (const [name, theme] of Object.entries(THEMES))
  at(place).append(radio(place, name, () => write({ ...state, theme: whole(theme) }, base) === write(state, base), () => change({ theme: whole(theme) })));
for (const [scheme, [label]] of Object.entries(SCHEMES)) at('scheme').append(radio('scheme', label, () => state.scheme === scheme, () => change({ scheme })));
const dark = () => state.scheme === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : state.scheme === 'dark';
put(at('flip'), el => { el.textContent = dark() ? 'See it light' : 'See it dark'; }).onclick = () => change({ scheme: dark() ? 'light' : 'dark' });

const pair = name => [make('span', { textContent: SAID[name] ?? name }), ...['light', 'dark'].map((mode, i) => {
  const el = put(make('input', { type: 'color', ariaLabel: `${SAID[name] ?? name}, ${mode}` }), input => { input.value = state.theme[name][i]; });
  el.oninput = () => {
    const theme = { ...state.theme, [name]: state.theme[name].with(i, el.value) };
    // a new accent takes the text that reads best on it; it can still be changed after
    if (name === 'accent') theme['on-accent'] = theme['on-accent'].with(i, contrast(el.value, '#ffffff') >= contrast(el.value, '#111111') ? '#ffffff' : '#111111');
    change({ theme }, true);
  };
  el.onchange = keep;
  return el;
})];
const heads = () => ['', 'Light', 'Dark'].map(textContent => make('small', { textContent }));
at('accent').append(...heads(), ...pair('accent'));
at('colours').append(...heads(), ...colours.filter(name => name !== 'accent').flatMap(pair));
for (const [name, { unit, min, max, step }] of Object.entries(NUMBERS)) {
  const value = put(make('output'), el => { el.textContent = `${state.theme[name]} ${unit}`; });
  const slider = put(make('input', { type: 'range', min, max, step }), el => { el.value = state.theme[name]; });
  slider.oninput = () => change({ theme: { ...state.theme, [name]: Number(slider.value) } }, true);
  slider.onchange = keep;
  at('numbers').append(make('label', {}, SAID[name], value, slider));
}
for (const name of Object.keys(SWITCHES)) {
  const box = put(make('input', { type: 'checkbox', className: 'st-check' }), el => { el.checked = state.theme[name]; });
  box.onchange = () => change({ theme: { ...state.theme, [name]: box.checked } });
  const row = make('label', { className: 'st-row' }, box, SAID[name]);
  row.dataset.gap = 'tight';
  at('switches').append(row);
}
at('open-look').onclick = () => at('look').open ? at('look').close() : at('look').show();
at('close-look').onclick = () => at('look').close();
at('look').onclose = () => at('open-look').focus();

// ---- the files

const compressed = async content => (await new Response(new Blob([content]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;
const kB = bytes => `${(bytes / 1000).toFixed(1)} kB`;

async function weigh() {
  const now = made, [css, js] = await Promise.all([now.css && compressed(now.css), now.js && compressed(now.js)]);
  if (now !== made) return; // something else was chosen in the meantime
  at('weight').textContent = css ? `${kB(css + js)} in your page` : 'Nothing chosen yet';
  at('split').textContent = `${kB(css)} of CSS${js ? ` and ${kB(js)} of JavaScript` : ', and no JavaScript is needed'}, compressed as a server sends them.`;
}

for (const { name, html, js } of ENTRIES) {
  const spec = /^\/\*\s*([\s\S]*?)\s*\*\//.exec(sources[`${name}.css`])[1].replace(/\n {3}/g, '\n');
  at('said').append(put(make('section', { className: 'write' }, make('strong', { textContent: called(entry[name]) }), make('pre', { tabIndex: 0, textContent: [html, js].filter(Boolean).join('\n\n') }),
    make('details', {}, make('summary', { className: 'quiet small', textContent: 'Everything it takes' }), make('pre', { tabIndex: 0, textContent: spec }))), el => { el.hidden = !has(name); }));
}
at('open-files').onclick = () => at('files').showModal();
at('close-files').onclick = () => at('files').close();
at('files').onclick = event => { if (event.target === at('files')) at('files').close(); }; // beside the panel

// a file is let go when the next one is saved: let go at once, a browser may not have read it yet
let kept;
const save = (name, type, content) => { if (kept) URL.revokeObjectURL(kept); kept = URL.createObjectURL(new Blob([content], { type })); make('a', { href: kept, download: name }).click(); };
at('css').onclick = () => save('components.css', 'text/css', made.css);
at('js').onclick = () => save('components.js', 'text/javascript', made.js);
const copy = async content => { try { await navigator.clipboard.writeText(content); c.toast('Copied'); } catch { c.toast('The browser did not allow the copy: select the text instead', { tone: 'error', duration: 5000 }); } };
at('copy').onclick = () => copy(at('snippet').textContent);
at('link').onclick = () => copy(address());

// ---- what is chosen, shown

/** The page wears the sheet it composes, of every component: a look is seen on all of them, chosen or not. */
function dress() {
  at('made').textContent = compose(sources, names, { theme: state.theme }).css;
  document.documentElement.style.colorScheme = SCHEMES[state.scheme][1];
}

function show(look, moving) {
  for (const [el, from] of controls) from(el);
  if (!moving) keep(); // a browser counts the writes, and refuses them when a slider makes a hundred: it is kept when the hand leaves it
  if (look) dress();
  const note = `Studiolo components ${version}: ${state.use.join(', ')}. MIT licence, Copyright (c) 2026 Studiolo, https://github.com/studiolo-app/components/blob/main/LICENSE\n   To change it: ${address()}`;
  made = compose(sources, state.use, { theme: state.theme, note });
  at('count').textContent = state.use.length === 1 ? '1 piece' : `${state.use.length} pieces`;
  at('open-files').disabled = at('css').disabled = !state.use.length;
  at('js').disabled = !made.js;
  weigh();
  at('snippet').textContent = ['<link rel="stylesheet" href="components.css">', ...(state.scheme === 'light' ? [] : [`<style>:root { color-scheme: ${SCHEMES[state.scheme][1]}; }</style>`]),
    ...(made.js ? ['<script type="module">', `  import { ${made.names.join(', ')} } from './components.js';`, '</script>'] : [])].join('\n');
  const hard = READ.flatMap(([ink, ground]) => ['light', 'dark'].map((mode, i) => [ink, ground, mode, contrast(state.theme[ink][i], state.theme[ground][i])])).filter(([, , , ratio]) => ratio < 4.5);
  at('warnings').textContent = hard.length ? `Hard to read, under the 4.5 to 1 that text needs: ${hard.map(([ink, ground, mode, ratio]) => `“${SAID[ink]}” on “${SAID[ground]}”, ${mode} (${ratio.toFixed(1)})`).join('; ')}.` : '';
}
function change(part, moving) { state = { ...state, ...part }; show(!('use' in part), moving); }

const fromAddress = () => {
  state = read(location.hash.slice(1), base, names);
  const use = location.hash ? state.use.flatMap(name => [name, entry[name].of]) : Object.values(SETS)[0];
  state.use = names.filter(name => use.includes(name));
  show(true);
};
// a link in a card goes nowhere: the address holds what was chosen
document.addEventListener('click', event => { if (event.target.closest('a[href="#"]')) event.preventDefault(); });
addEventListener('hashchange', fromAddress);
at('own').textContent = sources['tokens.css'].replace(':where(:root, :host)', '#look');
fromAddress();
for (const sheet of document.querySelectorAll('link[rel=stylesheet]')) sheet.remove(); // the composed one has their rules
at('state').remove();
for (const part of document.querySelectorAll('body > [hidden], main > [hidden]')) part.hidden = false;
document.documentElement.dataset.ready = '';
