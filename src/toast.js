import { mark } from './data.js';
let last;
export const toast = (text, { tone, action, duration = tone === 'error' ? 0 : 3500, parts = [], ...data } = {}) => {
  last?.remove();
  const el = last = document.createElement('div');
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
  if (duration) el.style.setProperty('--ws-toast-time', duration + 'ms');
  parts.forEach(part => part(el));
  document.body.append(el);
  el.showPopover();
  if (duration) {
    const clock = el.animate([], duration);
    clock.onfinish = () => el.remove();
    for (const type of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) el.addEventListener(type, () => el.matches(':hover, :focus-within') ? clock.pause() : clock.play());
  }
  return el;
};
