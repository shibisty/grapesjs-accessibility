import grapesjs, { type Editor } from 'grapesjs';
import plugin, { type AccessibilityOptions } from '../../src/index';

/** A real editor with the default panels. */
export async function createEditor(opts: AccessibilityOptions = {}, init: Record<string, unknown> = {}): Promise<Editor> {
  const container = document.createElement('div');
  container.id = 'gjs';
  document.body.append(container);
  const editor = grapesjs.init({
    container,
    height: '600px',
    storageManager: false,
    telemetry: false,
    components: '<h1 id="t">Hello</h1><div id="aioa-of-the-site">part of the page</div>',
    plugins: [(ed: Editor) => plugin(ed, { storageKey: false, ...opts })],
    ...init,
  } as Parameters<typeof grapesjs.init>[0]);
  await new Promise<void>((resolve) => editor.onReady(() => resolve()));
  await new Promise((r) => setTimeout(r, 0));
  return editor;
}
