import { mark } from './data.js';
// button(content, onclick, { kind, size, shape, label }): a .ws-button. `content` is a text or a node (an icon). The options
// kind, size and shape become data- attributes, as src/button.css lists them; `label` is the accessible name of a button
// with no text. An option that is not given is not written.
export const button = (content, onclick, { label, ...data } = {}) => {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'ws-button';
  mark(el, data);
  if (label) el.setAttribute('aria-label', label);
  el.append(content);
  if (onclick) el.addEventListener('click', onclick);
  return el;
};
