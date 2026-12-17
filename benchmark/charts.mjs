// Draws the charts of docs/benchmarks.md from weight.mjs (measured now) and speed.json (what speed.mjs printed), each in a light and a
// dark file: node charts.mjs. One bar a library, all from one zero on one scale; ours in the accent, the others in grey.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { results } from './weight.mjs';

const MODES = { light: { ink: '#1f2328', muted: '#59636e', line: '#d1d9e0', ours: '#a0512c', other: '#8a8f94' }, dark: { ink: '#f0f6fc', muted: '#9198a1', line: '#3d444d', ours: '#e5a37b', other: '#6e7681' } };
const WIDTH = 760, NAMES = 218, VALUE = 74, ROW = 26, BAR = 14, HEAD = 34;
const safe = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const out = new URL('../docs/images/', import.meta.url);

/** `groups`: `[{ name, rows: [{ name, value }] }]`, every group on the same scale. */
function draw(file, { title, label, groups }) {
  const top = Math.max(...groups.flatMap(group => group.rows.map(row => row.value))), headed = groups.length > 1;
  const height = groups.reduce((sum, group) => sum + (headed ? HEAD : 0) + group.rows.length * ROW, 0) + 8;
  for (const [mode, color] of Object.entries(MODES)) {
    let y = 4, body = '';
    for (const group of groups) {
      if (headed) { body += `<text x="0" y="${y + 21}" font-weight="600" fill="${color.ink}">${safe(group.name)}</text>`; y += HEAD; }
      const from = y;
      for (const { name, value } of group.rows) {
        const mine = name === 'ours', length = Math.max(4, value / top * (WIDTH - NAMES - VALUE)), middle = y + ROW / 2, up = middle - BAR / 2;
        body += `<text x="${NAMES - 12}" y="${middle + 4.5}" text-anchor="end" fill="${mine ? color.ink : color.muted}"${mine ? ' font-weight="600"' : ''}>${mine ? 'Studiolo' : safe(name)}</text>`
          + `<path d="M${NAMES} ${up}h${(length - 4).toFixed(1)}a4 4 0 0 1 4 4v${BAR - 8}a4 4 0 0 1-4 4h-${(length - 4).toFixed(1)}z" fill="${mine ? color.ours : color.other}"/>`
          + `<text x="${(NAMES + length + 8).toFixed(1)}" y="${middle + 4.5}" fill="${mine ? color.ink : color.muted}"${mine ? ' font-weight="600"' : ''}>${label(value)}</text>`;
        y += ROW;
      }
      body += `<path d="M${NAMES - .5} ${from}V${y}" stroke="${color.line}"/>`;
    }
    writeFileSync(new URL(`${file}-${mode}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" font-family="system-ui,-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="13"><title>${safe(title)}</title>${body}</svg>\n`);
  }
}

mkdirSync(out, { recursive: true });
const weight = results(), kB = value => `${(value / 1000).toFixed(1)} kB`, rows = list => list.map(({ name, bytes }) => ({ name, value: bytes }));
const short = { '@awesome.me/webawesome': 'Web Awesome', '@material/web': 'Material Web', shoelace: 'Shoelace', bootstrap: 'Bootstrap', 'basecoat-css': 'Basecoat', daisyui: 'daisyUI (CSS only)' };
draw('weight-five', { title: 'A button, a text field, a dialog, tabs and a menu, taken one by one from each library', label: kB, groups: [{ rows: rows(weight.five).map(row => ({ ...row, name: short[row.name] ?? row.name })) }] });
const known = ['ours', 'a11y-dialog', 'micromodal', 'toastify-js', 'notyf', '@u-elements/u-tabs', '@github/details-menu-element', 'makeup-menu-button', 'tiny-date-picker', 'pikaday', 'flatpickr'];
draw('weight-one', { title: 'One component beside the libraries that do only that job', label: kB, groups: ['dialog', 'toast', 'tabs', 'menu', 'date'].map(job => ({ name: job[0].toUpperCase() + job.slice(1), rows: rows(weight[job]).filter(row => known.includes(row.name)) })) });
draw('weight-date', { title: 'The date beside ten calendars', label: kB, groups: [{ rows: rows(weight.date) }] });
const speed = JSON.parse(readFileSync(new URL('speed.json', import.meta.url), 'utf8'));
for (const what of ['month', 'opening']) draw(`speed-${what}`, { title: what === 'month' ? 'Turning a month, in milliseconds' : 'Opening the calendar, in milliseconds', label: value => `${value.toFixed(2)} ms`,
  groups: Object.entries(speed.date).map(([name, list]) => ({ name, rows: Object.entries(list).map(([library, times]) => ({ name: library, value: times[what] })).sort((a, b) => a.value - b.value) })) });

// the tables of the page, ready to paste
for (const [job, list] of Object.entries(weight)) console.log(`\n${job}\n| Library | Bytes | |\n|---|---|---|\n${list.map(({ name, version, bytes, note = '' }) => `| ${name === 'ours' ? '**Studiolo**' : `${name} ${version}`} | ${bytes.toLocaleString('en')} | ${note} |`).join('\n')}`);
