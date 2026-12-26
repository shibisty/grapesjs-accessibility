import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, fromValues, injectInto, normalizeSettings, removeFrom, scriptTag, scriptUrl, toValues } from '../src/widget';

describe('widget settings', () => {
  it('is on by default, bottom right, the vendor colour, US servers, free', () => {
    expect(DEFAULT_SETTINGS).toEqual({ enabled: true, region: 'us', color: '#420083', position: 'bottom_right', token: '' });
  });

  it('keeps only valid values', () => {
    const s = normalizeSettings({ enabled: 'false', region: 'mars', color: '#ABC', position: 'nowhere', token: 'bad token<' });
    expect(s).toEqual({ ...DEFAULT_SETTINGS, enabled: false, color: '#aabbcc' });
    expect(normalizeSettings({ region: 'eu', position: 'top_left', token: ' k-1.2 ' })).toMatchObject({ region: 'eu', position: 'top_left', token: 'k-1.2' });
  });

  it('reads and writes the site values (a11y.*), storing only what differs', () => {
    expect(fromValues({})).toEqual(DEFAULT_SETTINGS);
    expect(fromValues({ 'a11y.enabled': false, 'a11y.color': '#00ff00' })).toMatchObject({ enabled: false, color: '#00ff00' });
    expect(toValues({ ...DEFAULT_SETTINGS, region: 'eu' })).toEqual({
      'a11y.enabled': null,
      'a11y.region': 'eu',
      'a11y.color': null,
      'a11y.position': null,
      'a11y.token': null,
    });
  });
});

describe('the script', () => {
  it('is the vendor snippet, with the region’s server', () => {
    expect(scriptUrl()).toBe('https://www.skynettechnologies.com/accessibility/js/all-in-one-accessibility-js-widget-minify.js?colorcode=#420083&token=&position=bottom_right');
    expect(scriptUrl({ region: 'eu', color: '#112233', position: 'middle_left', token: 'abc' })).toBe(
      'https://eu.skynettechnologies.com/accessibility/js/all-in-one-accessibility-js-widget-minify.js?colorcode=#112233&token=abc&position=middle_left'
    );
    expect(scriptTag()).toBe(
      '<script id="aioa-adawidget" src="https://www.skynettechnologies.com/accessibility/js/all-in-one-accessibility-js-widget-minify.js?colorcode=#420083&amp;token=&amp;position=bottom_right" defer></script>'
    );
    expect(scriptTag({ enabled: false })).toBe('');
  });

  it('goes into a document once, and out again with what the widget drew', () => {
    injectInto(document, {});
    injectInto(document, { color: '#000000' });
    const scripts = document.querySelectorAll('#aioa-adawidget');
    expect(scripts).toHaveLength(1);
    expect((scripts[0] as HTMLScriptElement).src).toContain('colorcode=#000000');
    const drawn = document.createElement('div');
    drawn.className = 'aioa-widget-button';
    document.body.append(drawn);
    removeFrom(document);
    expect(document.querySelector('#aioa-adawidget, .aioa-widget-button')).toBeNull();
    expect(injectInto(document, { enabled: false })).toBeNull();
    expect(document.querySelector('#aioa-adawidget')).toBeNull();
  });
});
