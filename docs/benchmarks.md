# Benchmarks

How heavy and how fast the components are beside libraries that do the same job. The libraries are at the versions in
[`benchmark/package.json`](../benchmark/package.json), measured on 17 December 2026.

## Five pieces from a whole library

A button, a text field, a dialog, tabs and a menu, each taken the way the library's documentation says to take one component.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/weight-five-dark.svg">
  <img src="images/weight-five-light.svg" alt="Bars of the weight of five components from seven libraries; the figures are in the table below">
</picture>

| Library | Bytes | |
|---|---|---|
| **Studiolo** | 3,041 | |
| daisyUI 5.8.3 | 6,018 | CSS only: the keys of the tabs and the menu are left to the page |
| Basecoat 1.4.5 | 8,565 | Without one of its style packs |
| Bootstrap 5.3.9 | 23,911 | |
| Material Web 2.5.0 | 40,972 | Its styles are inside its scripts |
| Shoelace 2.20.1 | 50,129 | |
| Web Awesome 3.16.0 | 76,297 | |

daisyUI and Basecoat are built with Tailwind CSS, and their figures include its reset and variables. A page that already uses Tailwind
has paid for those.

## One job at a time

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/weight-one-dark.svg">
  <img src="images/weight-one-light.svg" alt="Bars of the weight of the dialog, the toast, the tabs, the menu and the date beside other libraries; the figures are in the tables below">
</picture>

| Job | Library | Bytes | |
|---|---|---|---|
| Dialog | **Studiolo** | 1,238 | |
| | a11y-dialog 8.1.5 | 1,711 | No CSS in it: the look is yours to write |
| | micromodal 0.7.0 | 3,098 | No CSS in it |
| | sweetalert2 11.26.26 | 26,192 | Not in the chart. It does much more than a dialog |
| Toast | **Studiolo** | 1,356 | |
| | toastify-js 1.12.0 | 2,237 | |
| | notyf 3.10.0 | 4,132 | |
| Tabs | **Studiolo** | 1,409 | |
| | @u-elements/u-tabs 2.0.0 | 2,730 | No CSS in it |
| | Shoelace 2.20.1, the tabs only | 22,308 | Not in the chart |
| Menu | **Studiolo** | 1,677 | |
| | @github/details-menu-element 1.0.13 | 1,716 | No CSS in it |
| | makeup-menu-button 0.5.0 | 5,484 | No CSS in it |

## The date

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/weight-date-dark.svg">
  <img src="images/weight-date-light.svg" alt="Bars of the weight of the date beside ten calendars; the figures are in the table below">
</picture>

| Library | Bytes | | Library | Bytes |
|---|---|---|---|---|
| **Studiolo** | 3,178 | | vanillajs-datepicker 1.3.4 | 12,340 |
| tiny-date-picker 4.0.0-beta6 | 4,727 | | litepicker 2.0.12 | 14,262 |
| @handsontable/pikaday 1.0.0 | 6,994 | | air-datepicker 3.6.0 | 17,519 |
| pikaday 1.8.2 | 7,559 | | flatpickr 4.6.13 | 17,700 |
| js-datepicker 5.18.4 | 7,826 | | vanilla-calendar-pro 3.4.3 | 23,196 |
| cally 0.10.1 | 9,917 | | | |

Ours has days, months and years, and a period when there are two fields. It leaves the typing, the checks and the person's own date
format to the browser, which is most of why it is small. It has no time of day, no single days that cannot be chosen and no calendar
that is not Gregorian; several of the others have them.

## Speed of the date

Here we are not first: fourth in Chromium and third in Firefox at turning a month, seventh and sixth at opening. On the computer used, all ten
are far under the 16 ms of a frame on the screen.

**Turning a month:**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/speed-month-dark.svg">
  <img src="images/speed-month-light.svg" alt="Bars of the time ten calendars take to turn a month, in Chromium and in Firefox; the figures are in the table below">
</picture>

**Opening the calendar:**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/speed-opening-dark.svg">
  <img src="images/speed-opening-light.svg" alt="Bars of the time ten calendars take to open, in Chromium and in Firefox; the figures are in the table below">
</picture>

| Milliseconds | Month, Chromium | Month, Firefox | Opening, Chromium | Opening, Firefox | Making, Chromium | Making, Firefox |
|---|---|---|---|---|---|---|
| **Studiolo** | 0.86 | 0.65 | 1.48 | 1.63 | 0.12 | 0.10 |
| vanillajs-datepicker | 0.49 | 0.48 | 1.41 | 1.84 | 0.60 | 0.82 |
| flatpickr | 0.54 | 0.54 | 1.23 | 1.57 | 0.71 | 0.98 |
| js-datepicker | 0.74 | 1.02 | 0.83 | 1.18 | 0.33 | 0.40 |
| tiny-date-picker | 0.92 | 1.06 | 1.22 | 1.47 | 0.47 | 0.43 |
| air-datepicker | 1.02 | 1.05 | 1.72 | 2.08 | 0.11 | 0.16 |
| @handsontable/pikaday | 1.09 | 1.17 | 1.28 | 1.64 | 0.11 | 0.14 |
| pikaday | 1.17 | 1.34 | 1.42 | 1.60 | 0.12 | 0.15 |
| vanilla-calendar-pro | 1.48 | 2.20 | 2.23 | 2.62 | 0.09 | 0.11 |
| litepicker | 1.55 | 1.41 | 1.94 | 1.37 | 1.50 | 0.84 |

Making is giving the calendar to a field the page has already. Ours is built when the pointer or the focus first reaches its button, so a
page with many dates pays for none of them while it loads, and the click finds it ready. The table does not count that: it opens every
calendar by script, with no pointer near. With the pointer there first, the first click of a page takes 0.9 to 1.5 ms in Chromium and 1.3 to
1.5 in Firefox; in 0.2.0 it took 2.0 to 2.1 and 2.5 to 3.0 (three runs, 2026-12-17; the pointer was an event sent by script).

cally is missing because it is always on the page and does not open over a field.

## Speed of the others

The time to show one, in milliseconds:

| Job | Library | Chromium | Firefox |
|---|---|---|---|
| Dialog | **Studiolo** | 0.46 | 0.85 |
| | a11y-dialog | 0.27 | 0.45 |
| | micromodal | 0.36 | 0.46 |
| Toast | **Studiolo** | 0.25 | 0.51 |
| | toastify-js | 0.23 | 0.46 |
| | notyf | 0.41 | 0.35 |
| Tabs, made with their three panels | **Studiolo** | 0.22 | 0.45 |
| | @u-elements/u-tabs | 0.61 | 0.79 |
| Menu of five items | **Studiolo** | 0.93 | 0.92 |
| | @github/details-menu-element | 0.26 | 0.30 |
| | makeup-menu-button | 0.38 | 0.34 |

Ours is the slowest at the menu, and the dialog. Two reasons. Ours makes its elements in that time, while the others find them written in the
page. And it uses the browser's own layer over the page, which nothing can cover or cut and which places the menu where there is room: the
same markup without that layer takes about half the time. The others are drawn where they are written.

## How it was measured

- **Weight.** The stylesheets, then the scripts with everything they import, minified by esbuild and compressed together with
  `gzip -9`, as in a page built for production. A library gets only the files the job needs, and its lightest form when it has several.
- **Speed.** One page for each library and the same loop in all: the time of the call and of the layout it causes. Five rounds, each
  in a different order, and the middle one is kept; the figures are the mean of two such runs, and between the two a figure moves by a tenth
  or two of a millisecond, so smaller differences say nothing. One computer with Windows 11, Brave 159 (the engine is
  Chromium, as in Chrome) and Firefox 160, without a window. The same computer gave half these times, or less, to all ten calendars on 12 December: compare
  a library with the others in the table, not with another day.

## What the numbers do not say

- The libraries do not all do the same things. A heavier one may have what you need and we lack.
- Where a library ships no CSS, its figure is the script alone, which favours it.
- We chose the jobs and looked for the rivals, with `npm search` and by name. A lighter one may exist: [tell us](https://github.com/studiolo-app/components/issues)
  and it goes in the table.
- Not measured: phones, slow computers, Safari, and the memory used.

## Repeat it

```bash
npm install
cd benchmark
npm ci --ignore-scripts
node weight.mjs           # the weights
node speed.mjs            # the speed, in Firefox
node speed.mjs --serve    # an address to open in another browser
node charts.mjs           # draws the charts again
```
