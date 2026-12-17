import { make } from './data.js';
// date(host, { previous, next, first }): see date.css. Days are UTC midnights, so no day is 23 or 25 hours long, and are compared
// as text (2026-12-14): the first 10, 7 or 4 letters are a day, a month or a year. No listener outlives the host, and a second call
// on one host replaces the first.
const text = day => day.toISOString().slice(0, 10);
const move = (day, view, count) => {
  const to = new Date(day);
  if (!view) to.setUTCDate(to.getUTCDate() + count);
  else if (to.setUTCMonth(to.getUTCMonth() + (view > 1 ? 12 : 1) * count), to.getUTCDate() !== day.getUTCDate()) to.setUTCDate(0);
  return to;
};

// a formatter is the dearest thing here to make: one is made at its first use and kept, for every date of the page in that language
const styles = { title: { month: 'long', year: 'numeric' }, day: { dateStyle: 'full' }, name: { weekday: 'narrow' }, month: { month: 'short' }, year: { year: 'numeric' } }, made = {};
const speak = (lang, style) => made[[lang, style]] ??= style ? new Intl.DateTimeFormat(lang, { timeZone: 'UTC', calendar: 'gregory', ...styles[style] }) : new Intl.NumberFormat(lang);

// fills the panel and gives the function that shows it at the day of the fields
const calendar = (host, panel, fields, { previous, next, first }) => {
  const back = make('button', '', '‹'), title = make('button', 'st-date__title'), on = make('button', '', '›');
  const names = Array.from({ length: 7 }, () => make('span')), cells = Array.from({ length: 42 }, () => Object.assign(make('button', '', ''), { tabIndex: -1 }));
  const grid = make('div', 'st-date__grid', [names, cells]);
  let view, at, start, low, high, today, lang, week, stop = cells[0];
  const format = style => speak(lang, style);

  const draw = focus => {
    const size = [10, 7, 4][view], year = at.getUTCFullYear(), now = text(at).slice(0, size), month = now.slice(0, 7);
    const [least, most, current] = [low, high, today].map(value => value.slice(0, size)), cellFormat = format(view > 1 ? 'year' : view ? 'month' : 'day'), number = format();
    const [from, to = from] = (start ? [start] : fields.map(field => field.value)).map(value => value.slice(0, size));
    let day = new Date(text(at).slice(0, view ? 4 : 7));
    if (!view) day = move(day, 0, -((day.getUTCDay() + 7 - week) % 7));
    if (view > 1) day = move(day, 2, -(year % 12));
    title.textContent = view > 1 ? format('year').formatRange(day, move(day, 2, 11)) : format(view ? 'year' : 'title').format(at);
    grid.toggleAttribute('data-days', !view);
    names.forEach((name, i) => { name.hidden = view; if (!view) name.textContent = format('name').format(move(day, 0, i)); });
    cells.forEach((cell, i) => {
      if (cell.hidden = view && i > 11) return;
      const value = text(day), key = value.slice(0, size), name = cellFormat.format(day);
      cell.value = value;
      cell.firstChild.data = view ? name : number.format(day.getUTCDate()); // the same text, written again: a new one costs more
      cell.ariaLabel = view ? null : name;
      cell.disabled = key < least || key > most;
      cell.ariaPressed = key === from || key === to || !!from && key > from && key < to;
      cell.ariaCurrent = key === current ? 'date' : null;
      cell.toggleAttribute('data-out', !view && !value.startsWith(month));
      cell.toggleAttribute('data-end', key === from || key === to);
      cell.toggleAttribute('data-open', !view && !!start && key > from);
      day = move(day, view, 1);
    });
    // last, and only on the two that change: a tabindex written on the cell with the focus makes Chrome lay the page out at once
    const old = stop;
    stop = cells.find(cell => !cell.hidden && cell.value.slice(0, size) === now);
    stop.tabIndex = 0;
    if (focus) stop.focus();
    if (old !== stop) old.tabIndex = -1;
  };
  const go = (day, focus) => {
    const value = text(day);
    at = value < low ? new Date(low) : value > high ? new Date(high) : day;
    draw(focus);
  };
  const turn = (count, focus, year = view) => go(view > 1 ? move(at, 2, 12 * count) : move(at, year ? 2 : 1, count), focus);
  const choose = value => {
    if (view) { view--; return go(new Date(value), true); }
    if (fields[1] && !start) { start = value; return go(new Date(value), true); }
    const picked = fields[1] ? [start, value].sort() : [value];
    fields.forEach((field, i) => { field.valueAsDate = new Date(picked[i]); });
    for (const field of fields) for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true }));
    panel.hidePopover();
  };

  back.ariaLabel = previous;
  on.ariaLabel = next;
  title.ariaLive = 'polite';
  back.onclick = () => turn(-1);
  on.onclick = () => turn(1);
  title.onclick = () => { view = (view + 1) % 3; draw(); };
  grid.onclick = event => event.target.value && choose(event.target.value);
  grid.onkeydown = event => {
    const row = view ? 3 : 7, column = cells.indexOf(event.target) % row, way = grid.matches(':dir(rtl)') ? -1 : 1;
    const step = { ArrowRight: way, ArrowLeft: -way, ArrowDown: row, ArrowUp: -row, Home: -column, End: row - 1 - column }[event.key];
    const page = { PageDown: 1, PageUp: -1 }[event.key];
    if (page) turn(page, true, event.shiftKey || view);
    else if (step != null) go(move(at, view, step), true);
    else return;
    event.preventDefault();
  };
  panel.append(make('div', 'st-date__head', [back, title, on]), grid);
  return () => {
    const now = new Date();
    lang = host.closest('[lang]')?.lang || navigator.language;
    week = first ?? new Intl.Locale(lang).getWeekInfo().firstDay;
    today = text(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
    low = fields[0].min || '0001-01-01';
    high = fields.at(-1).max || '9999-12-31';
    view = 0;
    start = '';
    stop.autofocus = false;
    go(new Date(fields.find(field => field.value)?.value ?? today));
    stop.autofocus = true;
  };
};

export const date = (host, words = {}) => {
  host.querySelector('.st-date__panel')?.remove();
  const trigger = host.querySelector('button'), panel = Object.assign(make('div', 'st-date__panel'), { popover: 'auto', role: 'dialog' });
  let show; // made when the pointer or the focus reaches the button, not with the page: the click finds it ready
  const ready = () => show ??= calendar(host, panel, [...host.querySelectorAll('input')], words);
  panel.ariaLabel = trigger.ariaLabel ?? trigger.textContent;
  panel.onbeforetoggle = event => { if (event.newState === 'open') ready()(); };
  trigger.onfocus = trigger.onpointerenter = () => show || ready()();
  trigger.popoverTargetElement = panel;
  host.append(panel);
  return host;
};
