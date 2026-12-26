import type { Editor } from 'grapesjs';
import { definePlugin, registerControl, assignOptions, type PluginMeta } from './contract';
import { getLabels, type AccessibilityLabels } from './i18n';
import {
  DEFAULT_SETTINGS,
  injectInto,
  normalizeSettings,
  POSITIONS,
  removeFrom,
  scriptTag,
  scriptUrl,
  TRIAL_URL,
  VENDOR_URL,
  type WidgetSettings,
} from './widget';

export * from './widget';
export type { AccessibilityLabels } from './i18n';
export { locales } from './i18n';

export const VERSION = '0.1.0';
/** Opens the settings dialog. */
export const CMD_OPEN = 'accessibility:open';
/** Editor event after the settings changed: `{ settings }`. */
export const EVENT_CHANGE = 'accessibility:change';

/** Where the settings live. Without one they are kept in localStorage (`storageKey`). */
export interface SettingsStore {
  load(): Promise<Partial<WidgetSettings> | null | undefined> | Partial<WidgetSettings> | null | undefined;
  save(settings: WidgetSettings): Promise<void> | void;
}

export interface AccessibilityOptions {
  /** The settings a site starts with (the widget is on by default). */
  defaults?: Partial<WidgetSettings>;
  /** Where the settings are kept (Luna: the site's values). */
  store?: SettingsStore | null;
  /** localStorage key of the default store; `false`: memory only. Default `'gjs-accessibility'`. */
  storageKey?: string | false;
  /** The widget in the canvas, as visitors get it. Default `true`. */
  canvas?: boolean;
  /**
   * The widget's script at the end of `editor.getHtml()`, so an export of
   * the HTML (grapesjs-plugin-export…) carries it. Default `true`; off where
   * the host adds it when it publishes (Luna).
   */
  exportScript?: boolean;
  /** The settings button: in this panel (`null`: none). Default `'options'`. */
  panel?: string | null;
  labels?: Partial<AccessibilityLabels>;
}

/** `editor.Accessibility`. */
export interface AccessibilityApi {
  getSettings(): WidgetSettings;
  /** Merges a patch (invalid values are ignored), saves it, updates the canvas. */
  setSettings(patch: Partial<WidgetSettings>): Promise<WidgetSettings>;
  /** Reads the settings from the store again (after the site changed elsewhere). */
  reload(): Promise<WidgetSettings>;
  /** What a published page gets: `<script id="aioa-adawidget" …>`, or '' when off. */
  scriptTag(): string;
  scriptUrl(): string;
  /** The settings dialog. */
  open(): void;
}

export const META: PluginMeta = {
  id: 'grapesjs-accessibility',
  version: VERSION,
  title: 'Accessibility',
  description: 'All in One Accessibility® widget on every page of the site: settings, canvas preview, the script for publishing.',
  options: [
    { key: 'canvas', type: 'boolean', default: true, title: 'Widget in the canvas', live: true },
    { key: 'exportScript', type: 'boolean', default: true, title: 'Script in getHtml()', live: true },
    { key: 'panel', type: 'string', default: 'options', title: 'Panel of the settings button', advanced: true },
    { key: 'storageKey', type: 'string', default: 'gjs-accessibility', title: 'localStorage key (no store given)', advanced: true },
    {
      key: 'defaults',
      type: 'object',
      title: 'Defaults of a new site',
      fields: [
        { key: 'enabled', type: 'boolean', default: true },
        { key: 'region', type: 'select', default: 'us', choices: [{ value: 'us' }, { value: 'eu' }] },
        { key: 'color', type: 'string', default: '#420083' },
        { key: 'position', type: 'select', default: 'bottom_right', choices: POSITIONS.map((value) => ({ value })) },
        { key: 'token', type: 'string', default: '', secret: true },
      ],
    },
  ],
};

/** The universal-access figure (currentColor). */
export const ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M23 12C23 18.0751 18.0751 23 12 23C5.92487 23 1 18.0751 1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12ZM17.8316 8.65559C18.0218 9.11481 17.8037 9.64128 17.3445 9.83147L14.0157 11.2101C13.9556 11.6215 13.8512 12.0313 13.7606 12.3875L13.7601 12.3893L13.737 12.48C13.6079 12.9885 13.5056 13.4149 13.4741 13.7872L15.6717 17.5457C15.9226 17.9748 15.7782 18.526 15.3491 18.7769C14.92 19.0278 14.3688 18.8833 14.1179 18.4543L12.0477 14.9138H11.8858L9.88863 18.4432C9.64384 18.8758 9.09471 19.028 8.66211 18.7833C8.22951 18.5385 8.07727 17.9893 8.32206 17.5567L10.4515 13.7936C10.4189 13.4046 10.3053 12.9932 10.1595 12.4993L10.1314 12.4044C10.0264 12.0508 9.90316 11.6353 9.83545 11.2023L6.6438 9.82644C6.18735 9.62967 5.97684 9.10013 6.17361 8.64368C6.37038 8.18723 6.89992 7.97672 7.35637 8.17349L10.87 9.6882H12.9863L16.6557 8.16846C17.1149 7.97826 17.6414 8.19636 17.8316 8.65559ZM12.0714 8.85714C12.8604 8.85714 13.5 8.21755 13.5 7.42857C13.5 6.63959 12.8604 6 12.0714 6C11.2825 6 10.6429 6.63959 10.6429 7.42857C10.6429 8.21755 11.2825 8.85714 12.0714 8.85714Z"/></svg>';

const STYLES = `
.gjs-aioa-form{display:flex;flex-direction:column;gap:12px;font:inherit;max-width:520px}
.gjs-aioa-form p{margin:0;line-height:1.45}
.gjs-aioa-form .gjs-aioa-note{font-size:12px;opacity:.75}
.gjs-aioa-form label.gjs-aioa-field{display:flex;flex-direction:column;gap:4px;font-size:12px}
.gjs-aioa-form label.gjs-aioa-check{display:flex;align-items:flex-start;gap:8px;cursor:pointer}
.gjs-aioa-form input[type=text],.gjs-aioa-form select{font:inherit;padding:6px 8px;border-radius:4px;border:1px solid rgba(127,127,127,.5);background:transparent;color:inherit}
.gjs-aioa-form select option{color:#222;background:#fff}
.gjs-aioa-form input[type=color]{width:56px;height:32px;padding:0;border:1px solid rgba(127,127,127,.5);border-radius:4px;background:none}
.gjs-aioa-row{display:flex;gap:12px;flex-wrap:wrap}.gjs-aioa-row>*{flex:1 1 180px}
.gjs-aioa-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}
.gjs-aioa-actions button{font:inherit;padding:6px 14px;border-radius:4px;border:1px solid rgba(127,127,127,.5);background:transparent;color:inherit;cursor:pointer}
.gjs-aioa-actions button.gjs-aioa-primary{background:#1976d2;border-color:#1976d2;color:#fff}
.gjs-aioa-form a{color:inherit}
.gjs-aioa-form fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:12px}
.gjs-aioa-form fieldset:disabled{opacity:.55}
`;

function injectStyles(): void {
  if (typeof document === 'undefined' || document.getElementById('gjs-aioa-styles')) return;
  const st = document.createElement('style');
  st.id = 'gjs-aioa-styles';
  st.textContent = STYLES;
  document.head.appendChild(st);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function localStore(key: string | false): SettingsStore {
  let memory: Partial<WidgetSettings> | null = null;
  return {
    load() {
      if (!key) return memory;
      try {
        return JSON.parse(localStorage.getItem(key) || 'null');
      } catch {
        return null;
      }
    },
    save(s) {
      if (!key) return void (memory = s);
      try {
        localStorage.setItem(key, JSON.stringify(s));
      } catch {
        memory = s;
      }
    },
  };
}

function grapesjsAccessibility(editor: Editor, options: AccessibilityOptions = {}): void {
  const opts: Required<Omit<AccessibilityOptions, 'store' | 'labels' | 'defaults'>> & AccessibilityOptions = {
    canvas: true,
    exportScript: true,
    panel: 'options',
    storageKey: 'gjs-accessibility',
    ...options,
  };
  const base = () => normalizeSettings(opts.defaults, DEFAULT_SETTINGS);
  const store = opts.store || localStore(opts.storageKey ?? false);
  let settings: WidgetSettings = base();
  const labels = () => getLabels(editor, opts.labels);

  registerControl(
    editor,
    META,
    () => ({ canvas: opts.canvas, exportScript: opts.exportScript, panel: opts.panel, storageKey: opts.storageKey, defaults: base() }),
    (patch) => {
      assignOptions(opts as unknown as Record<string, unknown>, patch);
      showInCanvas();
    }
  );

  /* ---- the canvas: the widget as visitors get it ---- */
  const frameDoc = (): Document | null => {
    try {
      return editor.Canvas.getDocument() || null;
    } catch {
      return null;
    }
  };
  const showInCanvas = () => {
    const doc = frameDoc();
    if (!doc) return;
    if (opts.canvas) injectInto(doc, settings);
    else removeFrom(doc);
  };
  editor.on('canvas:frame:load', ({ window: win }: { window?: Window }) => {
    if (opts.canvas && win?.document) injectInto(win.document, settings);
  });

  /* ---- the script with the exported HTML ---- */
  const getHtml = editor.getHtml.bind(editor);
  (editor as unknown as { getHtml: typeof editor.getHtml }).getHtml = ((...args: Parameters<typeof editor.getHtml>) => {
    const html = getHtml(...args);
    return opts.exportScript && settings.enabled ? html + scriptTag(settings) : html;
  }) as typeof editor.getHtml;

  /* ---- settings ---- */
  const load = async (): Promise<WidgetSettings> => {
    try {
      settings = normalizeSettings(await store.load(), base());
    } catch {
      settings = base();
    }
    showInCanvas();
    return settings;
  };
  const set = async (patch: Partial<WidgetSettings>): Promise<WidgetSettings> => {
    settings = normalizeSettings({ ...settings, ...patch }, settings);
    await store.save(settings);
    showInCanvas();
    editor.trigger(EVENT_CHANGE, { settings });
    return settings;
  };

  const open = () => {
    injectStyles();
    const l = labels();
    const s = settings;
    const form = document.createElement('form');
    form.className = 'gjs-aioa-form';
    form.innerHTML = `
      <p>${esc(l.intro)}</p>
      <label class="gjs-aioa-check"><input type="checkbox" name="enabled"${s.enabled ? ' checked' : ''}><span><b>${esc(l.enabled)}</b><br><span class="gjs-aioa-note">${esc(l.enabledHint)}</span></span></label>
      <fieldset${s.enabled ? '' : ' disabled'}>
        <div class="gjs-aioa-row">
          <label class="gjs-aioa-field">${esc(l.position)}<select name="position">${POSITIONS.map((p) => `<option value="${p}"${p === s.position ? ' selected' : ''}>${esc(l.positions[p] || p)}</option>`).join('')}</select></label>
          <label class="gjs-aioa-field">${esc(l.color)}<input type="color" name="color" value="${esc(s.color)}"></label>
        </div>
        <label class="gjs-aioa-field">${esc(l.region)}<select name="region"><option value="us"${s.region === 'us' ? ' selected' : ''}>${esc(l.regionUs)}</option><option value="eu"${s.region === 'eu' ? ' selected' : ''}>${esc(l.regionEu)}</option></select><span class="gjs-aioa-note">${esc(l.regionHint)}</span></label>
        <label class="gjs-aioa-field">${esc(l.token)}<input type="text" name="token" value="${esc(s.token)}" autocomplete="off" spellcheck="false"><span class="gjs-aioa-note">${esc(l.tokenHint)} <a href="${VENDOR_URL}" target="_blank" rel="noopener">${esc(l.free)}</a> · <a href="${TRIAL_URL}" target="_blank" rel="noopener">Trial</a></span></label>
      </fieldset>
      <div class="gjs-aioa-actions"><button type="button" data-cancel>${esc(l.cancel)}</button><button type="submit" class="gjs-aioa-primary">${esc(l.save)}</button></div>`;
    const fieldset = form.querySelector('fieldset')!;
    const enabled = form.querySelector<HTMLInputElement>('[name=enabled]')!;
    enabled.addEventListener('change', () => (fieldset.disabled = !enabled.checked));
    form.querySelector('[data-cancel]')!.addEventListener('click', () => editor.Modal.close());
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement).value;
      await set({ enabled: enabled.checked, position: v('position') as WidgetSettings['position'], color: v('color'), region: v('region') as WidgetSettings['region'], token: v('token') });
      editor.Modal.close();
    });
    // In a box: a <form> has a `length` (its controls), and the modal's DOM helper takes it for a list.
    const box = document.createElement('div');
    box.append(form);
    editor.Modal.open({ title: l.title, content: box });
  };
  editor.Commands.add(CMD_OPEN, { run: () => open() });

  if (opts.panel) {
    try {
      editor.Panels.addButton(opts.panel, { id: 'gjs-accessibility', label: ICON, command: CMD_OPEN, togglable: false, attributes: { title: labels().button } } as never);
    } catch {
      /* no such panel */
    }
  }

  const api: AccessibilityApi = {
    getSettings: () => ({ ...settings }),
    setSettings: set,
    reload: load,
    scriptTag: () => scriptTag(settings),
    scriptUrl: () => scriptUrl(settings),
    open,
  };
  (editor as unknown as { Accessibility: AccessibilityApi }).Accessibility = api;
  editor.onReady(() => void load());
}

const plugin = definePlugin(grapesjsAccessibility, META);
export default plugin;
