import { make } from './data.js';
// tabs(items, current, choose, { label }): see tabs.css. An item with a `panel`, an element of the page, shows it when it is chosen and
// hides the others; `current` is the first item when it is not given, and `choose` may be left out when the panels are all there is.
export const tabs = (items, current = items[0].id, choose, { label, ...data } = {}) => {
  const list = make('div', 'st-tabs', items.map(item => make('button', 'st-tab', [item.label, item.count != null && make('b', 'st-tab__count', item.count)])), data);
  list.role = 'tablist';
  list.ariaLabel = label;
  const show = (id, focus) => items.forEach((item, i) => {
    const on = item.id === id, tab = list.children[i];
    tab.ariaSelected = on;
    tab.tabIndex = on ? 0 : -1;
    if (item.panel) item.panel.hidden = !on;
    if (on && focus) tab.focus();
  });
  const pick = (item, focus) => { show(item.id, focus); choose?.(item.id); };
  items.forEach((item, i) => {
    const tab = list.children[i];
    tab.role = 'tab';
    tab.onclick = () => pick(item);
    if (!item.panel) return;
    item.panel.role = 'tabpanel';
    item.panel.ariaLabelledByElements = [tab];
    tab.ariaControlsElements = [item.panel];
  });
  list.onkeydown = event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key] * (getComputedStyle(list).direction === 'rtl' ? -1 : 1);
    if (!step) return;
    event.preventDefault();
    pick(items[([...list.children].indexOf(event.target) + step + items.length) % items.length], true);
  };
  show(current);
  return list;
};
