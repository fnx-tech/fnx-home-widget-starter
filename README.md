# My first widget

A small working widget for [fnx.tools](https://fnx.tools). It shows "Hello" and a name you type in its Settings, in English or Arabic. It is the starting point for your own widget: copy it, change it, add it to the widget store.

Step by step, with every step done on the GitHub website and nothing installed: [fnx.tools/learn/first-widget/](https://fnx.tools/learn/first-widget/).

## What it contacts and why

Nothing. It makes no request to any outside address, so `outside` in `widget.json` is empty. The name you type is kept only through the page's "save my settings" message.

## Try it

1. Press "Use this template" on GitHub to make your own copy of this repo.
2. Open a draft pull request in `fnx-tech/fnx-home-widgets` that adds your pointer file. The checks build your widget and comment a preview link on the pull request. The guide above has every click.

On your own machine with Node 22 or newer you can also build and check it: `npm run build` writes `dist/widget.js`, and `npm test` checks that the committed `dist/widget.js` is current and runs the store's checks (see "Checking it" below).

## What to edit

1. `widget.json`: change `id` (lowercase letters, digits and hyphens, at most 40), `name` in both languages, `author`, and `version`. Raise `version` every time you publish a change. If your widget contacts an outside address, list it under `outside` with the reason in both languages.
2. `words/en.json` and `words/ar.json`: every text the widget shows. Every key in the English file must also be in the Arabic file, with text that is not empty.
3. `src/widget.js`: the code. The parts marked `EDIT HERE` are the screen, the setting and the look. The homepage's frame allows scripts only: save from a button's click and Enter in the field, never a form submit, and use no `alert`, `confirm`, `prompt`, `window.open`, download link, storage or cookie. The store's checker says so if you do.
4. `icon.svg`: your icon, a plain picture with no script.
5. `README.md`: say what your widget does and what it contacts and why.
6. `LICENSE`: keep the MIT text; put your name after the year.

Keep these files: `widget.json`, `words/`, `icon.svg`, `README.md`, `LICENSE`, and `build.mjs` with `package.json` (the store runs `npm run build` on your commit). `tests/` and `dist/widget.js` may stay too: see "Build" below. If you install npm packages, commit their lock file (`package-lock.json`).

## Using React

React is optional. Add `"react": true` to `widget.json` and the page puts React 19.3 and React DOM into your widget's frame before your code, so your code finds `React` and `ReactDOM` as globals. Do not bundle React and do not try to download it. The shared file does not count in the 500,000-byte size limit; a widget without the field gets no React.

```json
"react": true
```

```js
// src/widget.js
const root = ReactDOM.createRoot(document.getElementById('root'));
const App = () => React.createElement('p', null, 'Hello');
root.render(React.createElement(App));
```

The `root` element is already in the frame's page. The starter itself does not use React.

## Add it to the store

Open a pull request in [fnx-tech/fnx-home-widgets](https://github.com/fnx-tech/fnx-home-widgets) that adds one file, `widgets/<your-id>.json`, holding `repo` (`owner/name`, the owner must be you), `commit` (the full 40-character commit id, never a branch or a tag) and, only if the widget is not at the top of the repo, `folder`. The store README describes the checks and what happens next.

## Checking it

`npm test` needs the store's checker, which is not in this repo. Clone `fnx-tech/fnx-home-widgets` beside this folder, run `npm install` in it, then run `npm test` here. If you cloned it somewhere else, set `FNX_WIDGETS_DIR` to its folder. The same checks run on every pull request to the store.

## Build

`npm run build` writes `dist/widget.js` from `src/widget.js`, `words/` and `widget.json`. The built file is committed so you can read exactly what the store will run; the store still builds your commit itself and replaces it. `npm test` fails when the committed `dist/widget.js` differs from a fresh build, so run `npm run build` after changing `src/`, `words/` or `widget.json` and commit the result. If you edit only on the GitHub website you cannot build; leave `dist/widget.js` as it is, because the store builds it again. There are no packages, so there is no lock file.

## Licence

MIT, see `LICENSE`.
