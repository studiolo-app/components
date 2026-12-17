import { make } from './data.js';
// button(content, onclick, { kind, size, shape, label }): a .st-button. `content` is a text, a node (an icon) or a list of them. The
// options kind, size and shape become data- attributes, as src/button.css lists them; `label` is the accessible name of a button
// with no text. An option that is not given is not written.
export const button = (content, onclick, { label, ...data } = {}) => {
  const el = make('button', 'st-button', content, data);
  el.ariaLabel = label; // undefined writes nothing
  if (onclick) el.addEventListener('click', onclick);
  return el;
};
