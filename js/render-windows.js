import { state, saveState } from './state.js';
import { setActiveWindow, renameWindow, deleteWindow } from './windows.js';

export function renderWindowsList() {
  console.group('[RENDER WINDOWS LIST] Starting');

  const windowsListEl = document.getElementById('windows-list');
  if (!windowsListEl) {
    console.error('[RENDER WINDOWS LIST] Critical: #windows-list element not found in DOM');
    console.groupEnd();
    return;
  }

  console.log(`[RENDER WINDOWS LIST] Found #windows-list. Current active window ID: ${state.activeWindowId}`);
  console.log(`[RENDER WINDOWS LIST] Number of windows to render: ${state.windows.length}`);

  windowsListEl.innerHTML = '';
  console.log('[RENDER WINDOWS LIST] Cleared previous content');

  state.windows.forEach((w, index) => {
    console.log(`[WINDOW #${index+1}] Rendering window – id: ${w.id}, name: "${w.name}", is active: ${w.id === state.activeWindowId}`);

    const item = document.createElement('div');
    item.className = 'window-item' + (w.id === state.activeWindowId ? ' active' : '');
    item.dataset.id = w.id;
    console.log(`[WINDOW #${index+1}] Created item with classes: ${item.className}`);

    const nameSpan = document.createElement('div');
    nameSpan.className = 'window-name';
    nameSpan.textContent = w.name;
    item.appendChild(nameSpan);
    console.log(`[WINDOW #${index+1}] Added name span: "${w.name}"`);

    const actions = document.createElement('div');
    actions.className = 'window-actions';

    // Rename button
    const renameBtn = document.createElement('button');
    renameBtn.className = 'icon-btn';
    renameBtn.textContent = '✎';
    renameBtn.title = 'Rename';
    renameBtn.addEventListener('click', e => {
      e.stopPropagation();
      console.log(`[RENAME CLICK] Window ${w.id} ("${w.name}")`);
      renameWindow(w.id);
    });
    actions.appendChild(renameBtn);
    console.log(`[WINDOW #${index+1}] Added rename button`);

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn danger';
    delBtn.textContent = '✕';
    delBtn.title = 'Delete';
    delBtn.addEventListener('click', e => {
      e.stopPropagation();
      console.log(`[DELETE CLICK] Window ${w.id} ("${w.name}")`);
      deleteWindow(w.id);
    });
    actions.appendChild(delBtn);
    console.log(`[WINDOW #${index+1}] Added delete button`);

    item.appendChild(actions);

    // Whole item click → set active
    item.addEventListener('click', () => {
      console.log(`[WINDOW ITEM CLICK] Selecting window ${w.id} ("${w.name}") as active`);
      setActiveWindow(w.id);
    });
    console.log(`[WINDOW #${index+1}] Added click handler for activation`);

    windowsListEl.appendChild(item);
    console.log(`[WINDOW #${index+1}] Appended to #windows-list`);
  });

  console.log(`[RENDER WINDOWS LIST] Finished rendering ${state.windows.length} windows`);
  console.groupEnd();
}