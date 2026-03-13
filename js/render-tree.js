import { getActiveWindow } from './state.js';
import { clearSearchHighlights } from './search.js';
import { toggleNode, updateNodeLabel, addChildNode, addSiblingNode, deleteNode } from './nodes.js';
import { moveNode } from './move.js';

const treeRootEl = document.getElementById('tree-root');
const windowTitleEl = document.getElementById('window-title');

let dragIndicator;

export function renderTree() {

  console.log('[renderTree] Starting render');

  clearSearchHighlights();

  const win = getActiveWindow();

  windowTitleEl.textContent = win ? win.name : 'No window';

  treeRootEl.innerHTML = '';

  if (!win) return;

  renderNodes(win.nodes, treeRootEl);

  console.log('[renderTree] Render complete');
}

function renderNodes(nodes, container) {

  nodes.forEach(node => {

    const li = document.createElement('li');

    const nodeDiv = document.createElement('div');

    nodeDiv.className = 'node' + (node.collapsed ? ' collapsed' : '');

    nodeDiv.draggable = true;

    nodeDiv.dataset.id = node.id;

    // toggle

    const toggle = document.createElement('div');

    toggle.className = 'toggle';

    toggle.textContent =
      node.children?.length
        ? (node.collapsed ? '▸' : '▾')
        : '·';

    if (node.children?.length) toggle.classList.add('has-children');

    toggle.addEventListener('click', e => {

      e.stopPropagation();

      toggleNode(node.id);
    });

    nodeDiv.appendChild(toggle);

    // label

    const label = document.createElement('div');

    label.className = 'label';

    label.contentEditable = 'true';

    label.spellcheck = false;

    label.textContent = node.label;

    label.addEventListener('input', () => {

      const newText = label.textContent.trim();

      updateNodeLabel(node.id, newText);
    });

    label.addEventListener('keydown', e => {

      if (e.key === 'Enter') {

        e.preventDefault();

        addSiblingNode(node.id);
      }
    });

    nodeDiv.appendChild(label);

    // actions

    const actions = document.createElement('div');

    actions.className = 'node-actions';

    const addChildBtn = document.createElement('button');
    addChildBtn.className = 'icon-btn';
    addChildBtn.textContent = '+';

    addChildBtn.onclick = e => {
      e.stopPropagation();
      addChildNode(node.id);
    };

    actions.appendChild(addChildBtn);

    const addSiblingBtn = document.createElement('button');
    addSiblingBtn.className = 'icon-btn';
    addSiblingBtn.textContent = '⊕';

    addSiblingBtn.onclick = e => {
      e.stopPropagation();
      addSiblingNode(node.id);
    };

    actions.appendChild(addSiblingBtn);

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn danger';
    delBtn.textContent = '✕';

    delBtn.onclick = e => {
      e.stopPropagation();
      deleteNode(node.id);
    };

    actions.appendChild(delBtn);

    const dragHandle = document.createElement('span');
    dragHandle.className = 'drag-handle';
    dragHandle.textContent = '⋮⋮';

    actions.appendChild(dragHandle);

    nodeDiv.appendChild(actions);

    // DRAG START

    nodeDiv.addEventListener('dragstart', e => {

      e.dataTransfer.setData('text/plain', node.id);

      nodeDiv.classList.add('dragging');
    });

    // DRAG END

    nodeDiv.addEventListener('dragend', () => {

      nodeDiv.classList.remove('dragging');

      removeIndicator();
    });

    // DRAG OVER

    nodeDiv.addEventListener('dragover', e => {

      e.preventDefault();

      const rect = nodeDiv.getBoundingClientRect();

      const y = e.clientY - rect.top;

      const x = e.clientX - rect.left;

      const height = rect.height;

      let position;

      if (x > 40) {

        position = 'inside';

        showNodeHighlight(nodeDiv);

      }
      else if (y < height * 0.33) {

        position = 'before';

        showIndicator(nodeDiv, 'before');

      }
      else if (y > height * 0.66) {

        position = 'after';

        showIndicator(nodeDiv, 'after');

      }
      else {

        position = 'inside';

        showNodeHighlight(nodeDiv);
      }

      nodeDiv.dataset.dropPosition = position;
    });

    // DROP

    nodeDiv.addEventListener('drop', e => {

      e.preventDefault();

      const draggedId = e.dataTransfer.getData('text/plain');

      const position = nodeDiv.dataset.dropPosition || 'inside';

      console.log(`[DROP] ${draggedId} -> ${node.id} (${position})`);

      moveNode(draggedId, node.id, position);

      removeIndicator();
    });

    li.appendChild(nodeDiv);

    // children

    if (node.children?.length) {

      const ul = document.createElement('ul');

      ul.className = 'children';

      renderNodes(node.children, ul);

      li.appendChild(ul);
    }

    container.appendChild(li);
  });
}

function showIndicator(nodeDiv, type) {

  removeIndicator();

  const rect = nodeDiv.getBoundingClientRect();

  dragIndicator = document.createElement('div');

  dragIndicator.className = 'drag-indicator';

  dragIndicator.style.width = rect.width + 'px';

  dragIndicator.style.left = rect.left + 'px';

  dragIndicator.style.top =
    type === 'before'
      ? rect.top + 'px'
      : rect.bottom + 'px';

  document.body.appendChild(dragIndicator);
}

function showNodeHighlight(nodeDiv) {

  removeIndicator();

  nodeDiv.classList.add('drop-target');
}

function removeIndicator() {

  document.querySelectorAll('.drop-target')
    .forEach(n => n.classList.remove('drop-target'));

  if (dragIndicator) {

    dragIndicator.remove();

    dragIndicator = null;
  }
}