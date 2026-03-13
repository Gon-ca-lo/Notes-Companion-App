import { getActiveWindow } from './state.js';
import { renderTree } from './render-tree.js';

export function moveNode(draggedId, targetId, position = 'inside') {

  if (draggedId === targetId) return;

  const win = getActiveWindow();
  if (!win) return;

  const draggedInfo = findNodeAndParent(win.nodes, draggedId);
  const targetInfo = findNodeAndParent(win.nodes, targetId);

  if (!draggedInfo || !targetInfo) return;

  const draggedNode = draggedInfo.node;

  // remove dragged node from its parent
  draggedInfo.parent.splice(draggedInfo.index, 1);

  if (position === 'inside') {

    targetInfo.node.children = targetInfo.node.children || [];
    targetInfo.node.children.push(draggedNode);

  } else {

    const parentArray = targetInfo.parent;
    const insertIndex =
      position === 'before'
        ? targetInfo.index
        : targetInfo.index + 1;

    parentArray.splice(insertIndex, 0, draggedNode);
  }

  renderTree();
}

function findNodeAndParent(nodes, id, parent = null) {

  for (let i = 0; i < nodes.length; i++) {

    const node = nodes[i];

    if (node.id === id) {

      return {
        node,
        parent: parent || nodes,
        index: i
      };
    }

    if (node.children?.length) {

      const result = findNodeAndParent(node.children, id, node.children);

      if (result) return result;
    }
  }

  return null;
}