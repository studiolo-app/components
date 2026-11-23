import { mark } from './data.js';
import { dialog } from './dialog.js';

const make = (tag, className, ...children) => {
  const el = document.createElement(tag);
  el.className = className;
  el.append(...children.filter(Boolean));
  return el;
};

const entry = (item, close) => {
  if (item === 'separator') return make('hr', 'ws-menu__separator');
  if (item.heading) return make('p', 'ws-menu__heading', item.heading);
  const choice = item.checked != null;
  const el = make(item.href ? 'a' : 'button', 'ws-menu__item', item.icon, make('span', 'ws-menu__label', item.label));
  el.setAttribute('role', choice ? 'menuitemradio' : 'menuitem');
  el.tabIndex = -1;
  if (item.href) el.href = item.href; else el.type = 'button';
  if (item.current) el.setAttribute('aria-current', 'page');
  if (choice) el.setAttribute('aria-checked', item.checked);
  el.onclick = () => { close(); item.onclick?.(); };
  return el;
};

const fill = (el, items, close) => {
  el.setAttribute('role', 'menu');
  el.replaceChildren(...items.map(item => entry(item, close)));
  el.onkeydown = event => {
    const all = [...el.querySelectorAll('[role^=menuitem]')], at = all.indexOf(document.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    if (next == null) return;
    event.preventDefault();
    all[(next + all.length) % all.length].focus();
  };
  return el;
};

export const menu = (trigger, items, { label, align, ...data } = {}) => {
  const panel = make('div', 'ws-menu'), name = `--ws-${Math.random().toString(36).slice(2)}`;
  panel.popover = 'auto';
  if (label) panel.setAttribute('aria-label', label);
  mark(panel, { align, ...data });
  trigger.style.anchorName = name;
  panel.style.positionAnchor = name;
  trigger.popoverTargetElement = panel;
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  panel.onbeforetoggle = event => { if (event.newState === 'open') fill(panel, items(), () => panel.hidePopover()); };
  panel.ontoggle = event => {
    trigger.setAttribute('aria-expanded', event.newState === 'open');
    if (event.newState === 'open') (panel.querySelector('[aria-checked=true]') ?? panel.querySelector('[role^=menuitem]'))?.focus();
  };
  return make('div', 'ws-menu__host', trigger, panel);
};

export const sheet = (items, { label, close } = {}) => {
  const box = dialog([fill(make('div', 'ws-menu__list'), items, () => box.close()), close && make('footer', 'ws-dialog__actions', close)], { label, close, edge: 'bottom' });
  box.setAttribute('closedby', 'any');
  return box;
};
