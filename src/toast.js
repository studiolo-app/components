import { mark } from './data.js';
export const toast = (text, { tone, action, duration = tone === 'error' ? 0 : 3500, ...data } = {}) => {
  document.querySelector('.ws-toast')?.remove();
  const el = document.createElement('div');
  el.className = 'ws-toast';
  el.popover = 'manual';
  el.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  mark(el, data);
  if (tone) el.dataset.tone = tone;
  el.append(text);
  if (action) {
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'ws-toast__action';
    label.append(action.label);
    label.onclick = () => { el.remove(); action.onclick(); };
    el.append(label);
  }
  document.body.append(el);
  el.showPopover();
  if (duration) setTimeout(() => el.remove(), duration);
  return el;
};
