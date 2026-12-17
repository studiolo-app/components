export interface DateOptions {
  /** The names of the two arrows, in the language of the page. */
  previous: string;
  next: string;
  /** The first day of the week, 1 for Monday to 7 for Sunday; the one of the page's language when it is not given. */
  first?: number;
}
/**
 * Gives a calendar to the date fields of an element of the page, and returns the element:
 * `<span class="st-date"><input type="date"><button type="button" aria-label="Choose a day">▾</button></span>`. Two fields are a period.
 */
export function date<Host extends HTMLElement>(host: Host, options: DateOptions): Host;
