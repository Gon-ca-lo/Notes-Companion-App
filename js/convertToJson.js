import { getActiveWindow } from './state.js';

export function convertToJson() {

  const win = getActiveWindow();

  if (!win) return null;

  const data = {
    name: win.name,
    nodes: win.nodes
  };

  return JSON.stringify(data, null, 2);
}