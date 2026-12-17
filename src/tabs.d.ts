import type { Content } from './data.js';

export interface Tab<Id = string> {
  id: Id;
  label: Content;
  /** A number after the label. */
  count?: number | string | null;
  /** The element of the page this tab shows; those of the other tabs are hidden. */
  panel?: HTMLElement;
}
/**
 * A row of tabs to put in the page. With a `panel` in each item nothing else is needed:
 * `tabs([{ id: 'a', label: 'Details', panel: details }, { id: 'b', label: 'People', panel: people }])`.
 * `current` is the first item when it is not given; `choose` is told the id of each choice.
 */
export function tabs<Id = string>(items: Tab<Id>[], current?: Id, choose?: ((id: Id) => void) | null, options?: { /** The accessible name of the row. */ label?: string }): HTMLDivElement;
