import { mark } from './data.js';
export const tabs = (items, current, choose, { label, ...data } = {}) => {
  const list = document.createElement('div');
  list.className = 'st-tabs';
  list.setAttribute('role', 'tablist');
  if (label) list.setAttribute('aria-label', label);
  mark(list, data);
  const show = (id, focus) => items.forEach((item, i) => {
    const on = item.id === id, tab = list.children[i];
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
    if (on && focus) tab.focus();
  });
  for (const item of items) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'st-tab';
    tab.setAttribute('role', 'tab');
    tab.append(item.label);
    if (item.count != null) {
      const count = document.createElement('b');
      count.className = 'st-tab__count';
      count.append(item.count);
      tab.append(count);
    }
    tab.onclick = () => { show(item.id); choose(item.id); };
    list.append(tab);
  }
  list.onkeydown = event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key] * (getComputedStyle(list).direction === 'rtl' ? -1 : 1);
    if (!step) return;
    event.preventDefault();
    const next = items[([...list.children].indexOf(event.target) + step + items.length) % items.length];
    show(next.id, true);
    choose(next.id);
  };
  show(current);
  return list;
};
