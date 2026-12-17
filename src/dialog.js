import { make } from './data.js';
// dialog(content, { title, actions, close, label, onclose, size }): opens a modal dialog and returns it. With a title or actions the
// parts of dialog.css are made around the content; without, the content is all there is and the caller writes them. `close` is a
// button of the caller's, put beside the title. An action closes the dialog after its own click, unless that calls preventDefault().
export const dialog = (content, { title, actions, close, label, onclose, ...data } = {}) => {
  const foot = actions && make('footer', 'st-dialog__actions', actions), heading = title && make('h2', 'st-dialog__title', title);
  const el = make('dialog', 'st-dialog', title || actions ? [(title || close) && make('header', 'st-dialog__header', [heading, close]), make('div', 'st-dialog__body', content), foot] : content, data);
  el.ariaLabel = label ?? heading?.textContent;
  el.onclose = () => { el.remove(); onclose?.(); };
  close?.addEventListener('click', () => el.close());
  if (foot) foot.onclick = event => { if (event.target.closest('button') && !event.defaultPrevented) el.close(); };
  document.body.append(el);
  el.showModal();
  return el;
};
