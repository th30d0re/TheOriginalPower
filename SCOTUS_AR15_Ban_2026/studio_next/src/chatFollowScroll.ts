/** Scroll the active message into the chat viewport; correct for content-visibility sizing. */

const UPPER_BAND = 0.5;
const FOCUS_ANCHOR = 0.32;

export function focusNodeInBubble(bubble: HTMLElement): HTMLElement {
  return bubble.querySelector<HTMLElement>('.word-span.word-active') ?? bubble;
}

export function activeFocusVisible(chat: HTMLElement, bubble: HTMLElement, pad = 6): boolean {
  return elementInChatViewport(chat, focusNodeInBubble(bubble), pad);
}

export function elementInChatViewport(chat: HTMLElement, el: HTMLElement, pad = 6): boolean {
  const b = chat.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (el.classList.contains('word-span')) {
    const bandBottom = b.top + (b.bottom - b.top) * UPPER_BAND;
    return r.top >= b.top - pad && r.bottom <= b.bottom + pad && r.top <= bandBottom + pad;
  }
  if (r.height > b.height - pad * 2) {
    return r.bottom > b.top + pad && r.top < b.bottom - pad;
  }
  return r.top >= b.top - pad && r.bottom <= b.bottom + pad;
}

/** True while he has text selected in the chat. The chat must hold still so he can act on it. */
export function selectingInChat(chat: HTMLElement): boolean {
  const sel = window.getSelection();
  return Boolean(sel && !sel.isCollapsed && sel.anchorNode && chat.contains(sel.anchorNode));
}

/** Put the spoken word, or the whole message, in view. Near moves glide. Far moves are instant. */
export function scrollMessageIntoChat(chat: HTMLElement, el: HTMLElement): void {
  if (!el.isConnected) return;
  const pin = focusNodeInBubble(el);
  const view = chat.getBoundingClientRect();
  const r = pin.getBoundingClientRect();
  const y = chat.scrollTop + r.top - view.top;
  const isWord = pin.classList.contains('word-span');
  const room = chat.clientHeight - r.height;
  const want = isWord ? y - chat.clientHeight * FOCUS_ANCHOR : y - Math.max(8, Math.min(room / 2, chat.clientHeight * FOCUS_ANCHOR));
  const top = Math.max(0, Math.min(chat.scrollHeight - chat.clientHeight, want));
  const far = Math.abs(top - chat.scrollTop);
  if (far < 2) return;
  chat.scrollTo({top, behavior: far < chat.clientHeight * 1.2 ? 'smooth' : 'instant'});
}

export function findActiveChatMessage(
  chat: HTMLElement,
  activeTurnIndex: number,
  stageIxId: string | null | undefined,
): HTMLElement | null {
  if (stageIxId) {
    return (
      chat.querySelector<HTMLElement>(`[data-ix-id="${stageIxId}"] .msg-bubble.current`) ??
      chat.querySelector<HTMLElement>(`[data-ix-id="${stageIxId}"] .msg-bubble`)
    );
  }
  return (
    chat.querySelector<HTMLElement>(`[data-turn-index="${activeTurnIndex}"].current`) ??
    chat.querySelector<HTMLElement>(`[data-turn-index="${activeTurnIndex}"]`)
  );
}