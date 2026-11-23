import { mark } from './data.js';
export const dialog = (children, { label, onclose, close, ...data } = {}) => {
  const el = document.createElement('dialog');
  el.className = 'ws-dialog';
  mark(el, data);
  if (label) el.setAttribute('aria-label', label);
  el.append(...[children].flat().filter(Boolean));
  el.onclose = () => { el.remove(); onclose?.(); };
  close?.addEventListener('click', () => el.close());
  document.body.append(el);
  el.showModal();
  return el;
};
