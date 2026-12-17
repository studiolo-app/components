import { make } from './data.js';
let last;
export const toast = (text, { tone, action, duration = tone === 'error' ? 0 : 3500, parts = [], ...data } = {}) => {
  last?.remove();
  const el = last = make('div', 'st-toast', text, data);
  el.popover = 'manual';
  el.role = tone === 'error' ? 'alert' : 'status';
  if (tone) el.dataset.tone = tone;
  if (action) {
    const label = make('button', 'st-toast__action', action.label);
    label.onclick = () => { el.remove(); action.onclick(); };
    el.append(label);
  }
  if (duration) el.style.setProperty('--st-toast-time', duration + 'ms');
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
