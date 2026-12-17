/** A part of a toast that a person can dismiss: `toast(text, { parts: [close(button)] })`. The button is yours, with its name. */
export function close(button: HTMLButtonElement): (toast: HTMLElement) => void;
