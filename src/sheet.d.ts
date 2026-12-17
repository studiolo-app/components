import type { MenuItems } from './menu.js';

export interface SheetOptions {
  /** The accessible name. */
  label?: string;
  /** A button of yours that closes the sheet, at its foot: for who cannot press outside it. */
  close?: HTMLButtonElement | null;
}
/** Opens the items of a menu at the bottom of the screen, the way of a phone, and returns the dialog that holds them. */
export function sheet(items: MenuItems, options?: SheetOptions): HTMLDialogElement;
