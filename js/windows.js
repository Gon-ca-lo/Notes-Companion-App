import { state, saveState, getActiveWindow, uuid } from './state.js';
import { renderWindowsList } from './render-windows.js';
import { renderTree } from './render-tree.js';

function refreshUI() {
  console.groupCollapsed('[REFRESH UI] refreshUI() called');
  console.time('[REFRESH UI] Duration');

  console.log('[REFRESH UI] Refreshing windows list...');
  renderWindowsList();

  console.log('[REFRESH UI] Refreshing tree...');
  renderTree();

  console.timeEnd('[REFRESH UI] Duration');
  console.log('[REFRESH UI] UI refresh completed');
  console.groupEnd();
}

export function setActiveWindow(id) {
  console.group('[SET ACTIVE WINDOW] setActiveWindow() called with id:', id);

  const oldId = state.activeWindowId;
  state.activeWindowId = id;
  console.log(`[SET ACTIVE WINDOW] Active window changed: ${oldId || 'none'} → ${id}`);

  console.log('[SET ACTIVE WINDOW] Saving state...');
  saveState();

  console.log('[SET ACTIVE WINDOW] Refreshing UI after activation change');
  refreshUI();

  console.log('[SET ACTIVE WINDOW] Completed');
  console.groupEnd();
}

export function addWindow() {
  console.group('[ADD WINDOW] addWindow() called');

  const name = prompt('Window name:', 'New window');
  console.log('[ADD WINDOW] User entered name:', name || '(cancelled/empty)');

  if (!name) {
    console.log('[ADD WINDOW] Cancelled or empty name → aborting');
    console.groupEnd();
    return;
  }

  const newId = uuid();
  console.log('[ADD WINDOW] Generated new window ID:', newId);

  const newWindow = { id: newId, name, nodes: [] };
  state.windows.push(newWindow);
  console.log(`[ADD WINDOW] Added new window "${name}" – total windows now: ${state.windows.length}`);

  const oldActive = state.activeWindowId;
  state.activeWindowId = newId;
  console.log(`[ADD WINDOW] Switched active window: ${oldActive || 'none'} → ${newId} (newly created)`);

  console.log('[ADD WINDOW] Saving state after adding window');
  saveState();

  console.log('[ADD WINDOW] Refreshing UI after adding window');
  refreshUI();

  console.log('[ADD WINDOW] Completed successfully');
  console.groupEnd();
}

export function renameWindow(id) {
  console.group('[RENAME WINDOW] renameWindow() called for id:', id);

  const win = state.windows.find(w => w.id === id);
  if (!win) {
    console.warn(`[RENAME WINDOW] Window with id ${id} not found → aborting`);
    console.groupEnd();
    return;
  }

  console.log(`[RENAME WINDOW] Found window to rename: "${win.name}" (id: ${id})`);

  const newName = prompt('Rename window:', win.name);
  console.log('[RENAME WINDOW] User entered new name:', newName || '(cancelled/empty)');

  if (!newName) {
    console.log('[RENAME WINDOW] Cancelled or empty name → aborting');
    console.groupEnd();
    return;
  }

  const oldName = win.name;
  win.name = newName;
  console.log(`[RENAME WINDOW] Name changed: "${oldName}" → "${newName}"`);

  console.log('[RENAME WINDOW] Saving state after rename');
  saveState();

  console.log('[RENAME WINDOW] Refreshing UI after rename');
  refreshUI();

  console.log('[RENAME WINDOW] Completed');
  console.groupEnd();
}

export function deleteWindow(id) {
  console.group('[DELETE WINDOW] deleteWindow() called for id:', id);

  if (state.windows.length === 1) {
    console.warn('[DELETE WINDOW] Only one window exists – deletion prevented');
    alert('You must keep at least one window.');
    console.groupEnd();
    return;
  }

  const win = state.windows.find(w => w.id === id);
  if (!win) {
    console.warn(`[DELETE WINDOW] Window with id ${id} not found → aborting`);
    console.groupEnd();
    return;
  }

  console.log(`[DELETE WINDOW] Found window to delete: "${win.name}" (id: ${id})`);

  const confirmed = confirm(`Delete window "${win.name}"?`);
  console.log('[DELETE WINDOW] User confirmation:', confirmed ? 'YES' : 'NO');

  if (!confirmed) {
    console.log('[DELETE WINDOW] Deletion cancelled by user');
    console.groupEnd();
    return;
  }

  console.log('[DELETE WINDOW] Proceeding with deletion');

  const oldCount = state.windows.length;
  state.windows = state.windows.filter(w => w.id !== id);
  console.log(`[DELETE WINDOW] Removed window – windows count: ${oldCount} → ${state.windows.length}`);

  if (state.activeWindowId === id) {
    const newActiveId = state.windows[0]?.id;
    console.log(`[DELETE WINDOW] Deleted active window → switching to first remaining: ${newActiveId}`);
    state.activeWindowId = newActiveId;
  }

  console.log('[DELETE WINDOW] Saving state after deletion');
  saveState();

  console.log('[DELETE WINDOW] Refreshing UI after deletion');
  refreshUI();

  console.log('[DELETE WINDOW] Deletion completed');
  console.groupEnd();
}