/** Mirror of align_official.tokenize for client-side word mapping tests. */
const TOKEN_RE = /[a-z0-9]+(?:'[a-z0-9]+)*/gi;

export function tokenize(text: string): string[] {
  return (text.toLowerCase().replace(/’/g, "'").match(TOKEN_RE) ?? []).map((s) => s.toLowerCase());
}