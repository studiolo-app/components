import { dialog } from './dialog.js';
import { fill } from './menu.js';
import { make } from './data.js';

// sheet(items, { label, close }): the items of a menu in a dialog at the bottom of the screen (see menu.css and dialog.css).
// A click above it closes it: said here, because `closedby`, which would say it, is not in every browser.
export const sheet = (items, { label, close } = {}) => {
  const box = dialog([fill(make('div', 'st-menu__list'), items, () => box.close()), close && make('footer', 'st-dialog__actions', close)], { label, close, edge: 'bottom' });
  box.onclick = e => { if (e.target === box && e.offsetY < 0) box.close(); };
  return box;
};
