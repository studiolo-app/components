import type { Content } from './data.js';

export interface ToastOptions {
  /** An error is read out at once, and stays until the next toast unless a duration is given. */
  tone?: 'error';
  /** A button in the message, as Undo. */
  action?: { label: Content; onclick: () => void };
  /** Milliseconds, 3500 when it is not given; 0 stays. */
  duration?: number;
  /** What else goes in the toast: `close(button)` of toast-close.js. */
  parts?: ((toast: HTMLElement) => void)[];
  /** Where it is, with toast-place.css: the bottom and the middle when they are not given. */
  y?: 'top' | 'middle';
  x?: 'start' | 'end';
  /** A bar for the time that is left, with toast-bar.css. */
  bar?: boolean;
}
/** Shows a short message over the page, in the place of the one before, and returns it: `toast('Saved', { action: { label: 'Undo', onclick: undo } })`. */
export function toast(text: Content, options?: ToastOptions): HTMLDivElement;
