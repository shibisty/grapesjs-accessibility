import { describe, expect, it, vi } from 'vitest';
import { createEditor } from './helpers/editor';
import { CMD_OPEN, EVENT_CHANGE, META } from '../src/index';
import { getControls } from '../src/contract';

const frameScript = (editor: any) => editor.Canvas.getDocument().getElementById('aioa-adawidget') as HTMLScriptElement | null;

describe('grapesjs-accessibility', () => {
  it('shows the widget in the canvas without looking up the visitor', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch' as any).mockImplementation(() => Promise.reject(new Error('no network')));
    const editor = await createEditor();
    expect(frameScript(editor)?.src).toContain('www.skynettechnologies.com');
    expect(fetch).not.toHaveBeenCalled();
    expect(editor.Accessibility!.getSettings().enabled).toBe(true);
    editor.destroy();
  });

  it('keeps the settings in the store it is given and updates the canvas', async () => {
    const saved: any[] = [];
    const store = { load: () => ({ region: 'eu' as const }), save: (s: any) => void saved.push(s) };
    const editor = await createEditor({ store });
    expect(frameScript(editor)?.src).toContain('eu.skynettechnologies.com');
    const changed = vi.fn();
    editor.on(EVENT_CHANGE, changed);
    await editor.Accessibility!.setSettings({ color: '#ff0000', position: 'top_left' });
    expect(saved[saved.length - 1]).toMatchObject({ region: 'eu', color: '#ff0000', position: 'top_left', enabled: true });
    expect(frameScript(editor)?.src).toContain('colorcode=#ff0000');
    expect(changed).toHaveBeenCalledTimes(1);
    await editor.Accessibility!.setSettings({ enabled: false });
    expect(frameScript(editor)).toBeNull();
    // An element of the page whose id starts with "aioa" stays.
    expect(editor.Canvas.getDocument().getElementById('aioa-of-the-site')).not.toBeNull();
    editor.destroy();
  });

  it('adds the script to getHtml() unless told not to', async () => {
    let editor = await createEditor();
    expect(editor.getHtml()).toMatch(/<script id="aioa-adawidget" src="[^"]+" defer><\/script>$/);
    editor.destroy();
    editor = await createEditor({ exportScript: false });
    expect(editor.getHtml()).not.toContain('aioa-adawidget');
    editor.destroy();
  });

  it('has a settings dialog that saves', async () => {
    const editor = await createEditor({ canvas: false });
    expect(editor.Panels.getButton('options', 'gjs-accessibility')).toBeTruthy();
    editor.runCommand(CMD_OPEN);
    const form = document.querySelector('.gjs-aioa-form') as HTMLFormElement;
    expect(form).toBeTruthy();
    (form.querySelector('[name=enabled]') as HTMLInputElement).checked = false;
    (form.querySelector('[name=region]') as HTMLSelectElement).value = 'eu';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, 0));
    expect(editor.Accessibility!.getSettings()).toMatchObject({ enabled: false, region: 'eu' });
    expect(frameScript(editor)).toBeNull();
    editor.destroy();
  });

  it('is in the family contract (plugins-manager)', async () => {
    const editor = await createEditor();
    const c = getControls(editor).get(META.id)!;
    expect(c.getOptions()).toMatchObject({ canvas: true, exportScript: true });
    expect(c.setOptions({ canvas: false }).applied).toEqual(['canvas']);
    expect(frameScript(editor)).toBeNull();
    editor.destroy();
  });
});
