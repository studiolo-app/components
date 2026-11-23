// make and fill are shared with sheet.js and are not part of the interface.
export const make = (tag, className, ...children) => {
  const el = document.createElement(tag);
  el.className = className;
  el.append(...children.filter(Boolean));
  return el;
};

const entry = (item, close) => {
  if (item === 'separator') return make('hr', 'st-menu__separator');
  if (item.heading) return make('p', 'st-menu__heading', item.heading);
  const choice = item.checked != null;
  const el = make(item.href ? 'a' : 'button', 'st-menu__item', item.icon, make('span', 'st-menu__label', item.label));
  el.setAttribute('role', choice ? 'menuitemradio' : 'menuitem');
  el.tabIndex = -1;
  if (item.href) el.href = item.href; else el.type = 'button';
  if (item.current) el.setAttribute('aria-current', 'page');
  if (choice) el.setAttribute('aria-checked', item.checked);
  el.onclick = () => { close(); item.onclick?.(); };
  return el;
};

export const fill = (el, items, close) => {
  el.setAttribute('role', 'menu');
  el.replaceChildren(...items.map(item => entry(item, close)));
  (el.querySelector('[aria-checked=true]') ?? el.querySelector('[role^=menuitem]'))?.setAttribute('autofocus', '');
  el.onkeydown = event => {
    const all = [...el.querySelectorAll('[role^=menuitem]')], at = all.indexOf(el.getRootNode().activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    if (next == null) return;
    event.preventDefault();
    all[(next + all.length) % all.length].focus();
  };
  return el;
};

export const menu = (trigger, items, { label, align } = {}) => {
  const panel = make('div', 'st-menu');
  panel.popover = 'auto';
  if (label) panel.setAttribute('aria-label', label);
  if (align) panel.dataset.align = align;
  trigger.popoverTargetElement = panel;
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  panel.onbeforetoggle = event => { if (event.newState === 'open') fill(panel, items(), () => panel.hidePopover()); };
  panel.ontoggle = event => trigger.setAttribute('aria-expanded', event.newState === 'open');
  return make('div', 'st-menu__host', trigger, panel);
};
