# Use one component, in any framework

A component is one stylesheet and, when it does something, one script: plain CSS and a plain ES module. Nothing here knows a
framework and nothing has to be built, so the same two files serve a page written by hand, React, Vue or Svelte.

## Take only what you use

`node tools/pieces.mjs` lists what each component needs and what it weighs. The toast, for example, is four files, 1.3 kB
gzip once minified: `toast.js`, `toast.css`, `data.js` and `tokens.css` (the colours and sizes a theme changes).

- **Copy the files**, by hand or from an archive of that component alone: `node tools/pieces.mjs --zip <dir> <tag>` makes one
  for each, with the licence. Two archives unpacked in the same place share the files they have in common. From 0.2.0 each
  release carries them; 0.1.1 has one archive with everything.
- **Several, as one stylesheet and one script**, in your colours and with no bundler: the page in [`compose/`](../compose/), served with the
  rest of this folder.
- **With a bundler.** `npm install github:studiolo-app/components#<tag>` installs the repository at a tag (it is not on the npm
  registry); only what is imported reaches the page. The short paths below need 0.2.0; at 0.1.1 they are `components/src/…`.

```js
import 'components/tokens.css';
import 'components/toast.css';
import { toast } from 'components/toast.js';

toast('Saved');
```

### With Vite

Keep the colours as they are written, in `vite.config.js`:

```js
export default {
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },  // the first that know light-dark()
};
```

The colours are pairs, `light-dark(light, dark)`. Vite's production build, for older browsers, rewrites them in a form that needs
`color-scheme` written in the page's CSS. **[measured]** with Vite 8.4, in Firefox 160: without this setting and without `color-scheme`
the components have no colours at all; with `color-scheme` alone the colours are back, but a part of the page marked `color-scheme: dark`
stays light; with this setting everything is as written. The development server does not show it. esbuild and webpack leave the colours alone.
The versions in the setting are those of MDN's compatibility table.

### More than one component

`tokens.css` and `data.js` are the only files that components share. Import them as often as you like. **[measured]** with esbuild, Vite and
webpack, a page with six components, five of them importing `tokens.css` again: the page gets it once, and `data.js` once.

## Three ways a component meets a framework

1. **A class.** Button, card, chip, field, link and the others with no script: write `class="st-card"` in any template.
2. **A call.** `toast(…)`, `dialog(…)` and `sheet(…)` are called from an event handler and put themselves on the page.
3. **An element.** `menu(…)`, `tabs(…)` and `button(…)` return an element, to put in an empty one the framework does not fill;
   `date(host, …)` completes an element the framework has written, so the field stays the framework's own.

The date field, its value kept by each framework (the menu goes the same way, in an empty `<span>`):

```jsx
// React. The two functions are outside the component: a function written in the JSX is a new one at each render, and React
// would make the calendar and the menu again each time, closing the one that is open.
const calendar = host => { if (host) date(host, { previous: 'Back', next: 'Forward' }); };
const more = host => { if (host) host.replaceChildren(menu(button('More'), () => [{ label: 'Rename', onclick: rename }], { label: 'More' })); };

<span className="st-date" ref={calendar}>
  <input type="date" value={day} onChange={event => setDay(event.target.value)} />
  <button type="button" aria-label="Choose a day">▾</button>
</span>

<span ref={more} />
```

```html
<!-- Vue: directives: { date: { mounted: (host, { value }) => { date(host, value); } } } -->
<span class="st-date" v-date="{ previous: 'Back', next: 'Forward' }">
  <input type="date" v-model="day"><button type="button" aria-label="Choose a day">▾</button>
</span>

<!-- Svelte: the function is already an action -->
<span class="st-date" use:date={{ previous: 'Back', next: 'Forward' }}>
  <input type="date" bind:value={day}><button type="button" aria-label="Choose a day">▾</button>
</span>
```

**[measured]** in Firefox with React 19.3 (in its strict mode, which mounts twice), Vue 3.5 and Svelte 5.60: a day chosen in the
calendar reaches the framework's state, a new render keeps the calendar, taking the field away takes it away, putting it back
makes one again, and the toast opens; no error and no warning. The menu was tried in React only: it opens, stays open through a render and its
item answers. The other components, and rendering on a server, were not tried.
