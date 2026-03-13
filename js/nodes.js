import { getActiveWindow, saveState, uuid } from './state.js';
import { renderTree } from './render-tree.js';

export function createNode(label = 'New item') {
  const newNode = { id: uuid(), label, collapsed: false, children: [] };
  console.log(`[CREATE NODE] Created new node – id: ${newNode.id}, label: "${label}"`);
  return newNode;
}

export function findNodeAndParent(nodes, id, parent = null) {
  console.log(`[FIND NODE] Searching for node id: ${id} in ${nodes.length} nodes (level start)`);
  
  for (const node of nodes) {
    if (node.id === id) {
      console.log(`[FIND NODE] FOUND – id: ${id}, label: "${node.label}", at this level`);
      return { node, parent, list: nodes };
    }
    if (node.children?.length) {
      console.log(`[FIND NODE] Descending into children of "${node.label}" (${node.children.length} children)`);
      const res = findNodeAndParent(node.children, id, node);
      if (res) {
        console.log(`[FIND NODE] FOUND in subtree – returning from "${node.label}"`);
        return res;
      }
    }
  }
  
  console.log(`[FIND NODE] Not found – id: ${id}`);
  return null;
}

export function addRootNode() {
  console.log('[ADD ROOT] Starting – adding new root node');
  const win = getActiveWindow();
  console.log(`[ADD ROOT] Active window: "${win.name}" (id: ${win.id}), current roots: ${win.nodes.length}`);
  
  win.nodes.push(createNode());
  console.log(`[ADD ROOT] New root added – total roots now: ${win.nodes.length}`);
  
  saveState();
  renderTree();
  console.log('[ADD ROOT] Completed');
}

export function addChildNode(parentId) {
  console.log(`[ADD CHILD] Starting for parent id: ${parentId}`);
  const win = getActiveWindow();
  const res = findNodeAndParent(win.nodes, parentId);
  
  if (!res) {
    console.warn(`[ADD CHILD] Failed – parent id ${parentId} not found`);
    return;
  }
  
  console.log(`[ADD CHILD] Parent found: "${res.node.label}" (id: ${res.node.id}), had ${res.node.children.length} children`);
  
  res.node.children.push(createNode());
  res.node.collapsed = false; // auto-expand when adding child
  console.log(`[ADD CHILD] Child added – parent now has ${res.node.children.length} children, collapsed forced to false`);
  
  saveState();
  renderTree();
  console.log('[ADD CHILD] Completed');
}

export function addSiblingNode(nodeId) {
  console.log(`[ADD SIBLING] Starting for node id: ${nodeId}`);
  const win = getActiveWindow();
  const res = findNodeAndParent(win.nodes, nodeId);
  
  if (!res || !res.list) {
    console.warn(`[ADD SIBLING] Failed – node ${nodeId} not found or no list`);
    return;
  }
  
  const idx = res.list.findIndex(n => n.id === nodeId);
  console.log(`[ADD SIBLING] Position found at index ${idx} in list of ${res.list.length} siblings`);
  
  res.list.splice(idx + 1, 0, createNode());
  console.log(`[ADD SIBLING] Sibling inserted – list size now ${res.list.length}`);
  
  saveState();
  renderTree();
  console.log('[ADD SIBLING] Completed');
}

export function deleteNode(nodeId) {
  console.log(`[DELETE NODE] Starting for node id: ${nodeId}`);
  const win = getActiveWindow();
  const res = findNodeAndParent(win.nodes, nodeId);
  
  if (!res || !res.list) {
    console.warn(`[DELETE NODE] Failed – node ${nodeId} not found`);
    return;
  }
  
  const nodeToDelete = res.node;
  console.log(`[DELETE NODE] Found node to delete: "${nodeToDelete.label}" (id: ${nodeId}), has ${nodeToDelete.children?.length || 0} children`);
  
  if (!confirm('Delete this item and all its children?')) {
    console.log('[DELETE NODE] Cancelled by user');
    return;
  }
  
  const idx = res.list.findIndex(n => n.id === nodeId);
  res.list.splice(idx, 1);
  console.log(`[DELETE NODE] Removed from list – list size now ${res.list.length}`);
  
  saveState();
  renderTree();
  console.log('[DELETE NODE] Completed');
}

export function toggleNode(nodeId) {
  console.log(`[TOGGLE NODE] Starting for node id: ${nodeId}`);
  const win = getActiveWindow();
  const res = findNodeAndParent(win.nodes, nodeId);
  
  if (!res) {
    console.warn(`[TOGGLE NODE] Failed – node ${nodeId} not found`);
    return;
  }
  
  const wasCollapsed = res.node.collapsed;
  res.node.collapsed = !res.node.collapsed;
  console.log(`[TOGGLE NODE] Toggled "${res.node.label}" – collapsed: ${wasCollapsed} → ${res.node.collapsed} (children: ${res.node.children?.length || 0})`);
  
  saveState();
  renderTree();
  console.log('[TOGGLE NODE] Completed');
}

export function updateNodeLabel(nodeId, text) {
  console.log(`[UPDATE LABEL] Starting for node id: ${nodeId}, new text: "${text}"`);
  const win = getActiveWindow();
  const res = findNodeAndParent(win.nodes, nodeId);
  
  if (!res) {
    console.warn(`[UPDATE LABEL] Failed – node ${nodeId} not found`);
    return;
  }
  
  const oldLabel = res.node.label;
  res.node.label = text || ' ';
  console.log(`[UPDATE LABEL] Label changed: "${oldLabel}" → "${res.node.label}"`);
  
  saveState();  // consider debounce later
  console.log('[UPDATE LABEL] Saved (no re-render – label update only)');
}

export function expandCollapseAll(expand) {
  console.log(`[EXPAND/COLLAPSE ALL] Starting – expand: ${expand} (true = expand, false = collapse)`);
  const win = getActiveWindow();
  console.log(`[EXPAND/COLLAPSE ALL] Active window: "${win.name}", root count: ${win.nodes.length}`);
  
  let changedCount = 0;
  
  function walk(nodes) {
    nodes.forEach(n => {
      const oldState = n.collapsed;
      n.collapsed = !expand;
      if (oldState !== n.collapsed) changedCount++;
      
      if (n.children?.length) {
        console.log(`[EXPAND/COLLAPSE] "${n.label}" → collapsed: ${n.collapsed} (has ${n.children.length} children)`);
        walk(n.children);
      }
    });
  }
  
  walk(win.nodes);
  console.log(`[EXPAND/COLLAPSE ALL] Walk complete – ${changedCount} nodes changed state`);
  
  saveState();
  renderTree();
  console.log('[EXPAND/COLLAPSE ALL] Completed');
}