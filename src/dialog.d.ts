import type { Content } from './data.js';

export interface DialogOptions {
  /** The heading, which names the dialog too. */
  title?: Content;
  /** The buttons at the foot. Each closes the dialog after its own click, unless that calls `event.preventDefault()`. */
  actions?: Content;
  /** A button of yours that closes the dialog, put beside the title. */
  close?: HTMLButtonElement | null;
  /** The accessible name, when there is no title or the title is not enough. */
  label?: string;
  /** Called once the dialog is closed, however that happened. */
  onclose?: () => void;
  size?: 'wide';
}
/**
 * Opens a modal dialog over the page and returns it; `close()` closes it, and it leaves the page by itself.
 * `dialog('It has four people in it.', { title: 'Delete the class?', actions: [button('Cancel'), button('Delete', remove, { kind: 'danger' })] })`
 */
export function dialog(content: Content, options?: DialogOptions): HTMLDialogElement;
