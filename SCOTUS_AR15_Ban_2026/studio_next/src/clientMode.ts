import type {Project} from './model';

/** Client mode is opened with `?client=1`. It hides author notes, draft slides and editing controls. */
export function isClientMode(search: string): boolean {
  const v = new URLSearchParams(search).get('client');
  return v === '1' || v === 'true';
}

/** The project a client sees: no raw notes and no draft slides. */
export function clientView(project: Project): Project {
  return {...project, notes: [], slides: []};
}

/** The same page, at the same playhead, in client mode. */
export function clientHref(href: string): string {
  const url = new URL(href);
  url.searchParams.set('client', '1');
  return url.toString();
}
