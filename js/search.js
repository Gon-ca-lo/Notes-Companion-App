import { searchState } from './state.js';
import { renderTree } from './render-tree.js';

const treeRootEl = document.getElementById('tree-root');
const searchCountEl = document.getElementById('search-count');

export function clearSearchHighlights() {
  console.group('[SEARCH] clearSearchHighlights() called');

  if (!treeRootEl) {
    console.warn('[SEARCH] treeRootEl not found — cannot clear highlights');
    console.groupEnd();
    return;
  }

  const highlighted = treeRootEl.querySelectorAll('.highlight-match');
  console.log(`[SEARCH] Found ${highlighted.length} existing highlight spans to remove`);

  highlighted.forEach((span, i) => {
    const parent = span.parentNode;
    if (parent) {
      parent.replaceChild(document.createTextNode(span.textContent), span);
      console.log(`[SEARCH] Removed highlight #${i+1} ("${span.textContent}")`);
    }
  });

  // Normalize text nodes where needed
  if (highlighted.length > 0) {
    treeRootEl.normalize();
    console.log('[SEARCH] Tree normalized after highlight removal');
  }

  searchState.matches = [];
  searchState.index = 0;
  if (searchCountEl) {
    searchCountEl.textContent = '0/0';
    console.log('[SEARCH] Reset search count display to 0/0');
  }

  console.log('[SEARCH] Highlights cleared. Current matches:', searchState.matches.length);
  console.groupEnd();
}

export function performSearch() {
  console.group('[SEARCH] performSearch() triggered');

  clearSearchHighlights();

  const searchInput = document.getElementById('search-input');
  if (!searchInput) {
    console.warn('[SEARCH] search-input element not found');
    console.groupEnd();
    return;
  }

  const term = searchInput.value.trim();
  console.log(`[SEARCH] Search term: "${term}" (length: ${term.length})`);

  if (!term) {
    console.log('[SEARCH] Empty search term — exiting');
    console.groupEnd();
    return;
  }

  const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  console.log('[SEARCH] Regex created:', regex);

  const labels = treeRootEl.querySelectorAll('.label');
  console.log(`[SEARCH] Found ${labels.length} .label elements to search in`);

  const matches = [];

  labels.forEach((label, labelIndex) => {
    console.log(`[SEARCH] Processing label #${labelIndex + 1} – text length: ${label.textContent.length}`);

    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }
    console.log(`[SEARCH] Label has ${textNodes.length} text nodes`);

    textNodes.forEach((node, nodeIndex) => {
      const frag = document.createDocumentFragment();
      let lastIndex = 0;
      const text = node.textContent || '';
      regex.lastIndex = 0;
      let m;
      let hasMatch = false;

      while ((m = regex.exec(text)) !== null) {
        hasMatch = true;
        const before = text.slice(lastIndex, m.index);
        if (before) frag.appendChild(document.createTextNode(before));

        const span = document.createElement('span');
        span.className = 'highlight-match';
        span.textContent = m[0];
        frag.appendChild(span);
        matches.push(span);

        console.log(`[SEARCH MATCH] Found "${m[0]}" at position ${m.index} in text node #${nodeIndex + 1}`);

        lastIndex = m.index + m[0].length;
      }

      if (hasMatch) {
        const after = text.slice(lastIndex);
        if (after) frag.appendChild(document.createTextNode(after));
        node.parentNode.replaceChild(frag, node);
        console.log(`[SEARCH] Replaced text node #${nodeIndex + 1} with fragment containing ${matches.length} match(es) so far`);
      }
    });
  });

  searchState.matches = matches;
  searchState.index = matches.length ? 0 : 0;

  console.log(`[SEARCH] Total matches found: ${matches.length}`);
  console.log(`[SEARCH] Current match index set to: ${searchState.index}`);

  updateSearchNav();

  if (matches.length) {
    console.log('[SEARCH] Focusing first match...');
    focusCurrentMatch();
  } else {
    console.log('[SEARCH] No matches — no focus applied');
  }

  console.groupEnd();
}

export function updateSearchNav() {
  console.groupCollapsed('[SEARCH NAV] updateSearchNav()');

  const total = searchState.matches.length;
  const idx = total ? searchState.index + 1 : 0;

  if (searchCountEl) {
    const display = `${idx}/${total}`;
    searchCountEl.textContent = display;
    console.log(`[SEARCH NAV] Updated count display → ${display}`);
  } else {
    console.warn('[SEARCH NAV] search-count element not found');
  }

  console.groupEnd();
}

export function focusCurrentMatch() {
  console.groupCollapsed('[SEARCH FOCUS] focusCurrentMatch()');

  const matches = searchState.matches;
  if (!matches.length) {
    console.log('[SEARCH FOCUS] No matches to focus');
    console.groupEnd();
    return;
  }

  console.log(`[SEARCH FOCUS] Focusing match index ${searchState.index} of ${matches.length}`);

  matches.forEach((m, i) => {
    m.style.outline = 'none';
    if (i === searchState.index) {
      m.style.outline = '2px solid rgba(56,189,248,0.9)';
      console.log(`[SEARCH FOCUS] Applied outline to match #${i+1}`);
    }
  });

  const current = matches[searchState.index];
  if (current) {
    current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    console.log('[SEARCH FOCUS] Scrolled current match into view');
  } else {
    console.warn('[SEARCH FOCUS] Current match element not found');
  }

  console.groupEnd();
}

export function gotoNextMatch(delta) {
  console.group('[SEARCH NAV] gotoNextMatch() called with delta:', delta);

  const total = searchState.matches.length;
  if (!total) {
    console.log('[SEARCH NAV] No matches — navigation skipped');
    console.groupEnd();
    return;
  }

  const oldIndex = searchState.index;
  searchState.index = (searchState.index + delta + total) % total;

  console.log(`[SEARCH NAV] Index changed: ${oldIndex} → ${searchState.index} (total: ${total})`);

  updateSearchNav();
  focusCurrentMatch();

  console.log('[SEARCH NAV] Navigation completed');
  console.groupEnd();
}