import {speakers} from './speakers';

export function formatSpeakerCitation(speakerKey: string, pageLine?: string): string {
  const display = speakers[speakerKey]?.display ?? speakerKey.replace(/_/g, ' ');
  if (!pageLine) return display;
  const m = pageLine.match(/^(\d+):(\d+)$/);
  if (m) return `${display}, page ${m[1]}, line ${m[2]}`;
  return `${display}, p. ${pageLine}`;
}

export function quoteSelection(text: string): string {
  const t = text.trim();
  return t ? `"${t}"` : '';
}