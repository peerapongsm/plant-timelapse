/**
 * Photo ordering: initial sort by lastModified, plus manual reorder/remove
 * operations for the import screen's drag-reorder UI.
 */

export function sortByLastModified<T extends { lastModified: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.lastModified - b.lastModified);
}

export function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    fromIndex >= items.length ||
    toIndex < 0 ||
    toIndex >= items.length
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function removeItem<T>(items: T[], index: number): T[] {
  if (index < 0 || index >= items.length) {
    return [...items];
  }
  const next = [...items];
  next.splice(index, 1);
  return next;
}

export interface PhotoCapResult<T> {
  items: T[];
  droppedCount: number;
}

export function applyPhotoCap<T>(items: T[], cap = 200): PhotoCapResult<T> {
  if (items.length <= cap) {
    return { items: [...items], droppedCount: 0 };
  }
  return { items: items.slice(0, cap), droppedCount: items.length - cap };
}
