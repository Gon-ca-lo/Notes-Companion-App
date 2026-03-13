import { addWindow } from './windows.js';
import { addRootNode } from './nodes.js';
import { performSearch, gotoNextMatch } from './search.js';
import { expandCollapseAll } from './nodes.js';

export function initUIEvents() {
  console.group('[UI EVENTS] initUIEvents() called – wiring all UI listeners');

  console.log('[UI EVENTS] Searching for interactive DOM elements...');

  // ─── Add Window Button ───────────────────────────────────────
  const addWindowBtn = document.getElementById('add-window-btn');
  if (addWindowBtn) {
    console.log('[UI EVENTS] Found #add-window-btn – attaching click listener');
    addWindowBtn.addEventListener('click', e => {
      console.log('[CLICK] Add Window button pressed');
      addWindow(e);
    });
  } else {
    console.warn('[UI EVENTS] #add-window-btn NOT FOUND – "New window" button will not work');
  }

  // ─── Add Root Item Button ────────────────────────────────────
  const addRootBtn = document.getElementById('add-root');
  if (addRootBtn) {
    console.log('[UI EVENTS] Found #add-root – attaching click listener');
    addRootBtn.addEventListener('click', e => {
      console.log('[CLICK] + Root item button pressed');
      addRootNode(e);
    });
  } else {
    console.warn('[UI EVENTS] #add-root NOT FOUND – "+ Root item" button will not work');
  }

  // ─── Expand All ──────────────────────────────────────────────
  const expandAllBtn = document.getElementById('expand-all');
  if (expandAllBtn) {
    console.log('[UI EVENTS] Found #expand-all – attaching click listener');
    expandAllBtn.addEventListener('click', () => {
      console.log('[CLICK] Expand All (▾) pressed');
      expandCollapseAll(true);
    });
  } else {
    console.warn('[UI EVENTS] #expand-all NOT FOUND – Expand All button will not work');
  }

  // ─── Collapse All ────────────────────────────────────────────
  const collapseAllBtn = document.getElementById('collapse-all');
  if (collapseAllBtn) {
    console.log('[UI EVENTS] Found #collapse-all – attaching click listener');
    collapseAllBtn.addEventListener('click', () => {
      console.log('[CLICK] Collapse All (▸) pressed');
      expandCollapseAll(false);
    });
  } else {
    console.warn('[UI EVENTS] #collapse-all NOT FOUND – Collapse All button will not work');
  }

  // ─── Search Input ────────────────────────────────────────────
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    console.log('[UI EVENTS] Found #search-input – attaching input listener');
    searchInput.addEventListener('input', e => {
      const term = e.target.value.trim();
      console.log(`[INPUT] Search field changed – current term: "${term}" (length: ${term.length})`);
      performSearch();
    });
  } else {
    console.warn('[UI EVENTS] #search-input NOT FOUND – search will not respond to typing');
  }

  // ─── Search Previous ─────────────────────────────────────────
  const searchPrev = document.getElementById('search-prev');
  if (searchPrev) {
    console.log('[UI EVENTS] Found #search-prev – attaching click listener');
    searchPrev.addEventListener('click', () => {
      console.log('[CLICK] Search Previous (◀) pressed');
      gotoNextMatch(-1);
    });
  } else {
    console.warn('[UI EVENTS] #search-prev NOT FOUND – Previous match navigation disabled');
  }

  // ─── Search Next ─────────────────────────────────────────────
  const searchNext = document.getElementById('search-next');
  if (searchNext) {
    console.log('[UI EVENTS] Found #search-next – attaching click listener');
    searchNext.addEventListener('click', () => {
      console.log('[CLICK] Search Next (▶) pressed');
      gotoNextMatch(1);
    });
  } else {
    console.warn('[UI EVENTS] #search-next NOT FOUND – Next match navigation disabled');
  }

  console.log('[UI EVENTS] Event listeners wiring completed');
  console.groupEnd();
}