// close(button) is a part of toast(), for a toast a person can dismiss: toast(text, { parts: [close(button)] }). The button is the
// caller's (the library holds no text, so its name is theirs; toast-close.css draws it); a click on it and Escape from inside the
// toast both remove the toast.
export const close = button => el => {
  button.classList.add('ws-toast__close');
  button.addEventListener('click', () => el.remove());
  el.addEventListener('keydown', event => event.key === 'Escape' && el.remove());
  el.append(button);
};
