const STOP = new Set(
  'a an the and or but for nor so yet to of in on at by from with as is are was were be been being it this that these those i we you they he she'.split(
    ' ',
  ),
);

export function contentWords(text: string): string[] {
  return [...text.toLowerCase().matchAll(/[\p{L}][\p{L}\p{N}'-]*/gu)]
    .map((m) => m[0])
    .filter((w) => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w));
}

export function filterSimilarClaims<T extends {text: string}>(query: string, claims: T[]): T[] {
  const q = contentWords(query);
  if (q.length < 2) return [];
  return claims.filter((c) => {
    const cw = contentWords(c.text);
    const shared = new Set(q.filter((w) => cw.includes(w)));
    return shared.size >= 3 && shared.size >= q.length / 2;
  });
}