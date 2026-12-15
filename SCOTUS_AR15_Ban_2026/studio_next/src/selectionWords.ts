/** Expand the current selection to whole words inside a transcript root. */
export function expandSelectionToWords(): string {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return sel?.toString().trim() ?? '';
  const range = sel.getRangeAt(0);
  const root =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? (range.commonAncestorContainer as Element)
      : range.commonAncestorContainer.parentElement;
  const box = root?.closest('[data-fc-text]');
  if (!box) return sel.toString().trim();

  const startNode = range.startContainer;
  const endNode = range.endContainer;
  const walk = (node: Node, offset: number, dir: -1 | 1): number => {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = node.textContent ?? '';
      let i = offset;
      if (dir === -1) {
        while (i > 0 && /[\p{L}\p{N}'-]/u.test(t[i - 1])) i--;
        return i;
      }
      while (i < t.length && /[\p{L}\p{N}'-]/u.test(t[i])) i++;
      return i;
    }
    return offset;
  };

  const r = document.createRange();
  try {
    const startOff = walk(startNode, range.startOffset, -1);
    const endOff = walk(endNode, range.endOffset, 1);
    r.setStart(startNode, startOff);
    r.setEnd(endNode, endOff);
    return r.toString().trim();
  } catch {
    return sel.toString().trim();
  }
}