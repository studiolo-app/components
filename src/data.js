export const mark = (el, data) => {
  for (const key in data) if (data[key] != null) el.dataset[key] = data[key];
  return el;
};
