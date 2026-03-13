import { loadState } from './state.js';
import { renderWindowsList } from './render-windows.js';
import { renderTree } from './render-tree.js';
import { initUIEvents } from './ui-events.js';
import './pwa.js';
import "./jsonModal.js";

console.log('[MAIN] main.js module loaded and starting execution');

export function render() {
  console.group('[RENDER] Starting full UI render');
  console.time('[RENDER] Duration');

  console.log('[RENDER] Rendering windows list...');
  renderWindowsList();

  console.log('[RENDER] Rendering tree...');
  renderTree();

  console.timeEnd('[RENDER] Duration');
  console.groupEnd('[RENDER] Starting full UI render');
  console.log('[RENDER] Render completed');
}

console.log('[MAIN] Before initialization sequence');

try {
  console.log('[MAIN] Loading state from localStorage...');
  loadState();
  console.log('[MAIN] State loaded successfully');

  console.log('[MAIN] Performing initial render...');
  render();
  console.log('[MAIN] Initial render finished');

  console.log('[MAIN] Initializing UI event listeners...');
  initUIEvents();
  console.log('[MAIN] UI events successfully wired');
}
catch (err) {
  console.error('[MAIN] Initialization failed with error:');
  console.error(err);
  console.error('[MAIN] Error stack:', err.stack);

  // Show error on page (already present, but with more context)
  document.body.innerHTML += `
    <pre style="color:red; padding:1rem; background:#1a0000; border:2px solid red; margin:1rem; font-family:monospace;">
Initialization failed!

Message: ${err.message}
Stack:
${err.stack || 'No stack available'}

Check browser console for more detailed logs.
    </pre>`;
}

console.log('[MAIN] main.js execution finished');