/**
 * The All in One Accessibility® widget (Skynet Technologies): its settings
 * and the `<script>` that puts it on a page. No editor here: the published
 * site, luna-pages (Go, the same rules), the exports and the canvas all use
 * these functions.
 *
 * The free widget needs no account (23 features); a licence key (`token`)
 * of a paid subscription unlocks the rest. `region` chooses the vendor's
 * servers: `eu` for sites whose visitors are in the European Union, `us`
 * for the others. It is a setting of the site — the visitor's country is
 * never looked up.
 */

export type Region = 'us' | 'eu';
export type Position = 'top_left' | 'top_center' | 'top_right' | 'middle_left' | 'middle_right' | 'bottom_left' | 'bottom_center' | 'bottom_right';

export interface WidgetSettings {
  /** The widget on the site's pages. */
  enabled: boolean;
  region: Region;
  /** The button's colour, `#rrggbb`. */
  color: string;
  position: Position;
  /** A paid subscription's licence key; empty for the free widget. */
  token: string;
}

export const POSITIONS: Position[] = ['bottom_right', 'bottom_left', 'bottom_center', 'middle_right', 'middle_left', 'top_right', 'top_left', 'top_center'];
export const REGIONS: Region[] = ['us', 'eu'];

export const DEFAULT_SETTINGS: Readonly<WidgetSettings> = Object.freeze({
  enabled: true,
  region: 'us',
  color: '#420083',
  position: 'bottom_right',
  token: '',
});

/** The vendor's servers by region. */
export const HOSTS: Record<Region, string> = {
  us: 'https://www.skynettechnologies.com',
  eu: 'https://eu.skynettechnologies.com',
};
export const SCRIPT_PATH = '/accessibility/js/all-in-one-accessibility-js-widget-minify.js';
/** The id the vendor's snippet gives the script (its code looks for it). */
export const SCRIPT_ID = 'aioa-adawidget';
/** Where a licence (paid features) is bought, and the free trial. */
export const VENDOR_URL = 'https://www.skynettechnologies.com/all-in-one-accessibility';
export const TRIAL_URL = 'https://ada.skynettechnologies.us/trial-subscription';

/** The keys of the settings in a site's values (Luna: the site record, `PagesManager.seo.site()`). */
export const VALUE_KEYS: Record<keyof WidgetSettings, string> = {
  enabled: 'a11y.enabled',
  region: 'a11y.region',
  color: 'a11y.color',
  position: 'a11y.position',
  token: 'a11y.token',
};

const HEX = /^#[0-9a-f]{6}$/i;
const SHORT_HEX = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
const TOKEN = /^[\w.-]{0,128}$/;

const bool = (v: unknown): boolean | undefined => {
  if (typeof v === 'boolean') return v;
  if (v === 'true' || v === '1' || v === 1) return true;
  if (v === 'false' || v === '0' || v === 0) return false;
  return undefined;
};

/** Valid settings from anything: what is not valid keeps `base`'s value. */
export function normalizeSettings(input: unknown, base: WidgetSettings = DEFAULT_SETTINGS): WidgetSettings {
  const s: WidgetSettings = { ...base };
  if (!input || typeof input !== 'object') return s;
  const i = input as Record<string, unknown>;
  const enabled = bool(i.enabled);
  if (enabled !== undefined) s.enabled = enabled;
  if (REGIONS.includes(i.region as Region)) s.region = i.region as Region;
  if (typeof i.color === 'string') {
    const c = i.color.trim();
    const short = SHORT_HEX.exec(c);
    if (HEX.test(c)) s.color = c.toLowerCase();
    else if (short) s.color = `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  }
  if (POSITIONS.includes(i.position as Position)) s.position = i.position as Position;
  if (typeof i.token === 'string' && TOKEN.test(i.token.trim())) s.token = i.token.trim();
  return s;
}

/** The settings kept in a site's values (`a11y.*`). A site without them has the widget on. */
export function fromValues(values: Record<string, unknown> | null | undefined, base: WidgetSettings = DEFAULT_SETTINGS): WidgetSettings {
  const v = values || {};
  const raw: Record<string, unknown> = {};
  (Object.keys(VALUE_KEYS) as Array<keyof WidgetSettings>).forEach((k) => {
    if (v[VALUE_KEYS[k]] !== undefined && v[VALUE_KEYS[k]] !== null) raw[k] = v[VALUE_KEYS[k]];
  });
  return normalizeSettings(raw, base);
}

/** The values to store (only what differs from the defaults; `null` removes a key). */
export function toValues(s: WidgetSettings): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  (Object.keys(VALUE_KEYS) as Array<keyof WidgetSettings>).forEach((k) => {
    out[VALUE_KEYS[k]] = s[k] === DEFAULT_SETTINGS[k] ? null : s[k];
  });
  return out;
}

/**
 * The widget's script address, in the vendor's own format: the colour with
 * its `#` as is (their script reads its own `src` that way).
 */
export function scriptUrl(settings: Partial<WidgetSettings> = {}): string {
  const s = normalizeSettings(settings);
  return `${HOSTS[s.region]}${SCRIPT_PATH}?colorcode=${s.color}&token=${encodeURIComponent(s.token)}&position=${s.position}`;
}

const attr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** `<script id="aioa-adawidget" src=… defer>`, or '' when the widget is off. */
export function scriptTag(settings: Partial<WidgetSettings> = {}): string {
  const s = normalizeSettings(settings);
  return s.enabled ? `<script id="${SCRIPT_ID}" src="${attr(scriptUrl(s))}" defer></script>` : '';
}

/**
 * Puts the widget into a document (the canvas): the script, once. Anything
 * of an earlier widget is taken out first, so new settings show.
 */
export function injectInto(doc: Document | null | undefined, settings: Partial<WidgetSettings> = {}): HTMLScriptElement | null {
  if (!doc?.head) return null;
  removeFrom(doc);
  const s = normalizeSettings(settings);
  if (!s.enabled) return null;
  const el = doc.createElement('script');
  el.id = SCRIPT_ID;
  el.src = scriptUrl(s);
  el.defer = true;
  doc.head.appendChild(el);
  return el;
}

/**
 * Takes the widget out of a document: its script and what it drew
 * (elements of its own `aioa` ids and classes). In the canvas, elements of
 * the page itself (GrapesJS keeps its view on them) are left alone.
 */
export function removeFrom(doc: Document | null | undefined): void {
  if (!doc) return;
  doc.querySelectorAll(`#${SCRIPT_ID}, [id^="aioa"], [class^="aioa"], [class*=" aioa"]`).forEach((n) => {
    if (!(n as { __gjsv?: unknown }).__gjsv) n.remove();
  });
}
