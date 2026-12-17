// What the scripts share, and not part of the interface: an element with its class, its children (a node, a text or a list of them;
// null, undefined and false are skipped) and its data- attributes (those with a value).
export const make = (tag, className, children, data) => {
  const el = document.createElement(tag);
  if (tag === 'button') el.type = 'button';
  if (className) el.className = className;
  el.append(...[children].flat(2).filter(child => (child ?? false) !== false));
  for (const key in data) if (data[key] != null) el.dataset[key] = data[key];
  return el;
};
