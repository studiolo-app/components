import { dialog } from './dialog.js';
import { fill, make } from './menu.js';

// sheet(items, { label, close }): the items of a menu in a dialog at the bottom of the screen (see menu.css and dialog.css).
export const sheet = (items, { label, close } = {}) => {
  const box = dialog([fill(make('div', 'ws-menu__list'), items, () => box.close()), close && make('footer', 'ws-dialog__actions', close)], { label, close, edge: 'bottom' });
  box.setAttribute('closedby', 'any');
  return box;
};
