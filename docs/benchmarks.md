# Benchmarks

How heavy and how fast the components are beside libraries that do the same job. The libraries are at the versions in
[`benchmark/package.json`](../benchmark/package.json), measured on 12 December 2026.

## Five pieces from a whole library

A button, a text field, a dialog, tabs and a menu, each taken the way the library's documentation says to take one component.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/weight-five-dark.svg">
  <img src="images/weight-five-light.svg" alt="Bars of the weight of five components from seven libraries; the figures are in the table below">
</picture>

| Library | Bytes | |
|---|---|---|
| **Studiolo** | 2,831 | |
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
| Dialog | **Studiolo** | 1,069 | |
| | a11y-dialog 8.1.5 | 1,711 | No CSS in it: the look is yours to write |
| | micromodal 0.7.0 | 3,098 | No CSS in it |
| | sweetalert2 11.26.26 | 26,192 | Not in the chart. It does much more than a dialog |
| Toast | **Studiolo** | 1,331 | |
| | toastify-js 1.12.0 | 2,237 | |
| | notyf 3.10.0 | 4,132 | |
| Tabs | **Studiolo** | 1,299 | |
| | @u-elements/u-tabs 2.0.0 | 2,730 | No CSS in it |
| | Shoelace 2.20.1, the tabs only | 22,308 | Not in the chart |
| Menu | **Studiolo** | 1,655 | |
| | @github/details-menu-element 1.0.13 | 1,716 | No CSS in it |
| | makeup-menu-button 0.5.0 | 5,484 | No CSS in it |

## The date

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/weight-date-dark.svg">
  <img src="images/weight-date-light.svg" alt="Bars of the weight of the date beside ten calendars; the figures are in the table below">
</picture>

| Library | Bytes | | Library | Bytes |
|---|---|---|---|---|
| **Studiolo** | 2,989 | | vanillajs-datepicker 1.3.4 | 12,340 |
| tiny-date-picker 4.0.0-beta6 | 4,727 | | litepicker 2.0.12 | 14,262 |
| @handsontable/pikaday 1.0.0 | 6,994 | | air-datepicker 3.6.0 | 17,519 |
| pikaday 1.8.2 | 7,559 | | flatpickr 4.6.13 | 17,700 |
| js-datepicker 5.18.4 | 7,826 | | vanilla-calendar-pro 3.4.3 | 23,196 |
| cally 0.10.1 | 9,917 | | | |

Ours has days, months and years, and a period when there are two fields. It leaves the typing, the checks and the person's own date
format to the browser, which is most of why it is small. It has no time of day, no single days that cannot be chosen and no calendar
that is not Gregorian; several of the others have them.

## Speed of the date

Here we are not first: fourth in Chromium and third in Firefox at turning a month, seventh and eighth at opening. On the computer used, all ten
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

| Milliseconds | Month, Chromium | Month, Firefox | Opening, Chromium | Opening, Firefox |
|---|---|---|---|---|
| **Studiolo** | 0.39 | 0.22 | 0.90 | 0.88 |
| vanillajs-datepicker | 0.23 | 0.15 | 0.71 | 0.70 |
| flatpickr | 0.23 | 0.19 | 0.62 | 0.68 |
| js-datepicker | 0.34 | 0.38 | 0.40 | 0.46 |
| tiny-date-picker | 0.40 | 0.36 | 0.57 | 0.62 |
| air-datepicker | 0.47 | 0.49 | 0.83 | 1.14 |
| @handsontable/pikaday | 0.60 | 0.49 | 0.88 | 0.68 |
| pikaday | 0.60 | 0.48 | 0.90 | 0.64 |
| vanilla-calendar-pro | 0.71 | 1.00 | 1.01 | 1.24 |
| litepicker | 0.77 | 0.49 | 0.95 | 0.66 |

cally is missing because it is always on the page and does not open over a field.

## How it was measured

- **Weight.** The stylesheets, then the scripts with everything they import, minified by esbuild and compressed together with
  `gzip -9`, as in a page built for production. A library gets only the files the job needs, and its lightest form when it has several.
- **Speed.** One page for each library and the same loop in all: the time of the call and of the layout it causes. Five rounds, each
  in a different order, and the middle one is kept. One computer with Windows 11, Brave 159 (the engine is
  Chromium, as in Chrome) and Firefox 160.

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
