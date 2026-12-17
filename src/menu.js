// a part of the menu. It does not take `make` from data.js: the menu alone would be heavier than the lightest one found (budgets.json)
const part = (tag, name, ...children) => {
  const el = document.createElement(tag);
  el.className = 'st-menu__' + name;
  el.append(...children.flat());
  return el;
};

const entry = (item, close) => {
  if (item === 'separator') return part('hr', 'separator');
  if (item.heading) return part('p', 'heading', item.heading);
  const el = part(item.href ? 'a' : 'button', 'item', item.icon ?? [], part('span', 'label', item.label));
  el.role = item.checked == null ? 'menuitem' : 'menuitemradio';
  el.tabIndex = -1;
  if (item.href) el.href = item.href;
  else el.type = 'button';
  if (item.current) el.ariaCurrent = 'page';
  el.ariaChecked = item.checked; // undefined writes nothing
  el.onclick = () => { close(); item.onclick?.(); };
  return el;
};

// fill is shared with sheet.js and is not part of the interface. `items` is a list, or a function that gives it at each opening
export const fill = (el, items, close) => {
  el.role = 'menu';
  el.replaceChildren(...(items.call ? items() : items).map(item => entry(item, close)));
  (el.querySelector('[aria-checked=true]') ?? el.querySelector('[role^=menuitem]'))?.setAttribute('autofocus', '');
  el.onkeydown = event => {
    const all = [...el.querySelectorAll('[role^=menuitem]')], at = all.indexOf(event.target);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[event.key];
    if (next == null) return;
    event.preventDefault();
    (all.at(next) ?? all[0]).focus();
  };
  return el;
};

// menu(trigger, items, { label, align }): see menu.css. The list is in the page only while it is open, so a page with a hundred menus
// holds one at most, and a framework that owns the button never finds an element it did not write.
export const menu = (trigger, items, { label, align } = {}) => {
  const panel = document.createElement('div');
  panel.className = 'st-menu';
  if (align) panel.dataset.align = align;
  panel.popover = 'auto';
  panel.ariaLabel = label ?? trigger.ariaLabel ?? trigger.textContent;
  trigger.popoverTargetElement = panel;
  trigger.ariaHasPopup = 'menu';
  trigger.ariaExpanded = false;
  trigger.onclick = () => panel.isConnected || trigger.after(panel); // before the browser opens it, which is after the click
  panel.onbeforetoggle = event => { if (trigger.ariaExpanded = event.newState === 'open') fill(panel, items, () => panel.hidePopover()); };
  panel.ontoggle = event => event.newState === 'open' || panel.remove();
  return trigger;
};
