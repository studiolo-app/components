import type { Content } from './data.js';

export interface ButtonOptions {
  /** Without it the button is the quiet one. */
  kind?: 'primary' | 'outline' | 'danger';
  size?: 'small';
  shape?: 'pill' | 'icon';
  /** The accessible name of a button that shows no text. */
  label?: string;
}
/** A button to put in the page: `button('Save', save, { kind: 'primary' })`, `button([icon, 'Save'], save)`. */
export function button(content: Content, onclick?: ((event: MouseEvent) => void) | null, options?: ButtonOptions): HTMLButtonElement;
