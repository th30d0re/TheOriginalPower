/** Where a small popup goes: beside the group chat, level with the text, so it covers none of it. Elsewhere, above the text. */
export function popoverPlace(target: Element | null, rect: {left: number; top: number}, height: number): React.CSSProperties {
  const column = target?.closest('.group-chat-column')?.getBoundingClientRect();
  if (column && column.left > 320) {
    return {right: innerWidth - column.left + 8, top: Math.max(8, Math.min(innerHeight - height - 8, rect.top)), transform: 'none'};
  }
  return {left: Math.min(innerWidth - 300, Math.max(8, rect.left)), top: Math.max(8, rect.top - 8), transform: 'translateY(-100%)'};
}
