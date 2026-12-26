# grapesjs-accessibility

A [GrapesJS](https://grapesjs.com) plugin that puts the **All in One Accessibility®** widget by
[Skynet Technologies](https://www.skynettechnologies.com/all-in-one-accessibility) on every page of a site:
text size and spacing, contrast and colours, readable fonts, a reading guide, stopped animations,
a screen reader and more, chosen by each visitor. The free widget has 23 features; a licence key of
a paid subscription unlocks the rest.

A fork of [grapesjs-all-in-one-accessibility](https://github.com/skynettechnologies/grapesjs-all-in-one-accessibility)
(MIT) that:

- never looks up the visitor: the original asked `ipapi.co` for the visitor's country on every load to
  pick the EU servers — here the **region is a setting of the site**;
- has **settings** (on/off, region, button colour and position, licence key) in a dialog and in an API,
  kept where the host says (`store`), and a **script for published pages** (`scriptTag()`), so the
  widget is on the site, not only in the editor's canvas;
- keeps the family's plugin contract (grapesjs-plugins-manager), TypeScript types, tests.

## Use

```js
import grapesjs from 'grapesjs';
import accessibility from 'grapesjs-accessibility';

const editor = grapesjs.init({
  container: '#gjs',
  plugins: [accessibility],
  pluginsOpts: {
    'grapesjs-accessibility': {
      defaults: { color: '#1976d2', position: 'bottom_left', region: 'eu' },
    },
  },
});

editor.Accessibility.scriptTag(); // <script id="aioa-adawidget" src="…" defer></script> for the published page
```

From a CDN: `https://cdn.jsdelivr.net/npm/grapesjs-accessibility/dist/grapesjs-accessibility.umd.js`
(registers itself as `grapesjs-accessibility`).

## Options

| Option | Default | |
|---|---|---|
| `defaults` | on, `us`, `#420083`, `bottom_right`, no key | The settings a site starts with. |
| `store` | localStorage (`storageKey`) | `{ load(), save(settings) }`: where the settings live (e.g. the site's values on a server). |
| `storageKey` | `'gjs-accessibility'` | localStorage key of the default store; `false`: memory only. |
| `canvas` | `true` | The widget in the canvas, as visitors see it. |
| `exportScript` | `true` | The script at the end of `editor.getHtml()` (so HTML exports carry it). Turn off where the host adds it on publish. |
| `panel` | `'options'` | The panel of the settings button; `null`: no button. |
| `labels` | English, Russian, Ukrainian by the editor's locale | Texts of the dialog. |

## Settings

```ts
interface WidgetSettings {
  enabled: boolean;          // on the site's pages (default true)
  region: 'us' | 'eu';       // the vendor's servers
  color: string;             // #rrggbb
  position: 'bottom_right' | 'bottom_left' | 'bottom_center' | 'middle_right' | 'middle_left' | 'top_right' | 'top_left' | 'top_center';
  token: string;             // licence key; '' — the free widget
}
```

Kept in a site's values as `a11y.enabled`, `a11y.region`, `a11y.color`, `a11y.position`, `a11y.token`
(`fromValues` / `toValues`); a site without them has the widget on.

## API (`editor.Accessibility`)

`getSettings()`, `setSettings(patch)`, `reload()`, `scriptTag()`, `scriptUrl()`, `open()` (the dialog).
Command `accessibility:open`; event `accessibility:change` (`{ settings }`). Without an editor:
`normalizeSettings`, `fromValues`, `toValues`, `scriptUrl`, `scriptTag`, `injectInto(document, settings)`,
`removeFrom(document)`.

## Develop

```sh
npm install
npm run dev        # the demo (index.html)
npm test
npm run build
```

## License

MIT. All in One Accessibility® is a trademark of Skynet Technologies USA LLC; the widget itself is
their service and their terms apply to it.
