import type { Content } from './data.js';

export type MenuItem = 'separator' | { heading: Content } | {
  label: Content;
  /** An element drawn before the label. */
  icon?: Node | null;
  /** An address makes the item a link. */
  href?: string;
  onclick?: () => void;
  /** The place the person is in. */
  current?: boolean;
  /** Given on every item, `true` on one, it makes the menu a choice (menu-check.css draws the tick). */
  checked?: boolean;
};
/** A list, or a function that gives it at each opening, for a menu that shows the state of that moment. */
export type MenuItems = MenuItem[] | (() => MenuItem[]);

export interface MenuOptions {
  /** The accessible name; the button's own when it is not given. */
  label?: string;
  /** The edge of the button the menu lines up with: its end when it is not given. */
  align?: 'start';
}
/**
 * A menu under a button. A button that is in the page already stays where it is: `menu(document.querySelector('#more'), items)`.
 * For one just made, put in the page what is returned: `bar.append(menu(button('More'), items))`. It takes the button's `onclick` property.
 */
export function menu(trigger: HTMLButtonElement, items: MenuItems, options?: MenuOptions): HTMLElement;
