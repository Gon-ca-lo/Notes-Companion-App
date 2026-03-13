export const STORAGE_KEY = 'indent_windows_v1';

export let state = {
  windows: [],
  activeWindowId: null
};

export let searchState = {
  matches: [],
  index: 0
};

export function uuid() {
  const id = 'xxxx-4xxx-yxxx-xxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
  console.log(`[UUID] Generated new ID: ${id}`);
  return id;
}

export function saveState() {
  console.groupCollapsed('[SAVE STATE] saveState() called');
  
  try {
    const json = JSON.stringify(state);
    console.log(`[SAVE STATE] Serialized state – size: ${json.length} characters`);
    
    localStorage.setItem(STORAGE_KEY, json);
    console.log(`[SAVE STATE] Successfully wrote to localStorage under key: ${STORAGE_KEY}`);
    
    const statusEl = document.getElementById('status');
    if (statusEl) {
      statusEl.textContent = 'Saved';
      console.log('[SAVE STATE] Status element updated to "Saved"');
    } else {
      console.warn('[SAVE STATE] #status element not found in DOM');
    }
  } catch (e) {
    console.error('[SAVE STATE] Failed to save to localStorage:', e.message);
    
    const statusEl = document.getElementById('status');
    if (statusEl) {
      statusEl.textContent = 'Storage error';
      console.log('[SAVE STATE] Status element updated to "Storage error"');
    }
  }
  
  console.groupEnd();
}

export function loadState() {
  console.group('[LOAD STATE] loadState() called');

  const raw = localStorage.getItem(STORAGE_KEY);
  console.log(`[LOAD STATE] Read raw value from localStorage (length: ${raw?.length || 0})`);

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      console.log(`[LOAD STATE] Successfully parsed JSON – windows count: ${parsed.windows?.length || 'missing'}, activeId: ${parsed.activeWindowId || 'missing'}`);
      state = parsed;
    } catch (e) {
      console.error('[LOAD STATE] JSON parse failed:', e.message);
      console.warn('[LOAD STATE] Using fallback empty state');
    }
  } else {
    console.log('[LOAD STATE] No saved data found in localStorage');
  }

  // Validation & default state creation
  const isInvalid = 
    !state ||
    !Array.isArray(state.windows) ||
    state.windows.length === 0;

  if (isInvalid) {
    console.warn('[LOAD STATE] State is invalid or empty → creating default state');
    
    const defaultId = uuid();
    state = {
      activeWindowId: defaultId,
      windows: [{
        id: defaultId,
        name: 'Window 1',
        nodes: []
      }]
    };
    
    console.log('[LOAD STATE] Default state created – active window:', defaultId);
    
    saveState();
    console.log('[LOAD STATE] Default state saved to localStorage');
  } else {
    console.log('[LOAD STATE] Loaded state is valid – proceeding');
  }

  console.log('[LOAD STATE] Final state after load:');
  console.log('  → windows count:', state.windows.length);
  console.log('  → activeWindowId:', state.activeWindowId);
  
  console.groupEnd();
}

export function getActiveWindow() {
  console.groupCollapsed('[GET ACTIVE WINDOW] getActiveWindow() called');
  
  const active = state.windows.find(w => w.id === state.activeWindowId);
  
  if (active) {
    console.log(`[GET ACTIVE WINDOW] Found active window: "${active.name}" (id: ${active.id})`);
  } else if (state.windows.length > 0) {
    console.warn('[GET ACTIVE WINDOW] Active ID not found → returning first window');
    console.log(`[GET ACTIVE WINDOW] Returning fallback: "${state.windows[0].name}" (id: ${state.windows[0].id})`);
  } else {
    console.error('[GET ACTIVE WINDOW] No windows exist at all');
  }
  
  const result = active || state.windows[0];
  console.groupEnd();
  return result;
}