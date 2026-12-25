import {describe, expect, it} from 'vitest';
import {
  clock,
  empty,
  exportMarkdown,
  quoteLine,
  reducer,
  slideAt,
  turnAt,
  turnIndex,
  type Note,
  type Slide,
  type Turn,
} from './model';

const turns: Turn[] = [
  {speaker: 'roberts', page_line: '1:1', start: 0, end: 5, text: 'First.'},
  {speaker: 'thomas', page_line: '1:2', start: 10, end: 20, text: 'Second.'},
  {speaker: 'alito', page_line: '1:3', start: 25, end: 40, text: 'Third.'},
];

const slides: Slide[] = [
  {
    id: 's1',
    kind: 'data',
    title: '2 / 91',
    body: 'body',
    cite: 'cite',
    refs: [],
    in: 12,
    out: 18,
    mode: 'pause-tape',
  },
];

describe('turn lookup', () => {
  it('first turn at start', () => {
    expect(turnIndex(turns, 0)).toBe(0);
    expect(turnAt(turns, 0)?.text).toBe('First.');
  });

  it('exact turn boundaries', () => {
    expect(turnAt(turns, 4)?.text).toBe('First.');
    expect(turnAt(turns, 5)).toBeUndefined();
    expect(turnAt(turns, 10)?.text).toBe('Second.');
    expect(turnAt(turns, 20)).toBeUndefined();
  });

  it('gap between turns', () => {
    expect(turnIndex(turns, 7)).toBe(0);
    expect(turnAt(turns, 7)).toBeUndefined();
    expect(turnAt(turns, 22)).toBeUndefined();
  });

  it('after last turn', () => {
    expect(turnIndex(turns, 100)).toBe(2);
    expect(turnAt(turns, 50)).toBeUndefined();
  });
});

describe('slideAt', () => {
  it('inside interval', () => {
    expect(slideAt(slides, 15)?.title).toBe('2 / 91');
  });
  it('outside interval', () => {
    expect(slideAt(slides, 11)).toBeUndefined();
    expect(slideAt(slides, 18)?.title).toBe('2 / 91');
    expect(slideAt(slides, 19)).toBeUndefined();
  });
});

describe('reducer', () => {
  const note: Note = {id: 'n1', time: 11, text: 'watch this'};

  it('add note', () => {
    const p = reducer(empty, {type: 'add', note});
    expect(p.notes).toHaveLength(1);
  });

  it('promote', () => {
    const added = reducer(reducer(empty, {type: 'add', note}), {type: 'append', id: note.id, text: quoteLine({text: 'any words,', who: 'You', at: '0:55:36'})});
    expect(added.notes[0].text).toBe(`${note.text}\n\n"any words" (You, 0:55:36)`);
    const withNote = reducer(empty, {type: 'add', note});
    const p = reducer(withNote, {type: 'promote', id: 'n1', slideId: 'sl1'});
    expect(p.slides[0].source_note_id).toBe('n1');
    expect(p.slides[0].in).toBe(11);
    expect(p.slides[0].out).toBe(19);
  });

  it('edit slide', () => {
    const base = {...empty, slides: [{...slides[0], id: 'x'}]};
    const p = reducer(base, {type: 'edit', slide: {...base.slides[0], title: 'edited'}});
    expect(p.slides[0].title).toBe('edited');
  });

  it('delete slide and note', () => {
    const base = reducer(reducer(empty, {type: 'add', note}), {
      type: 'promote',
      id: 'n1',
      slideId: 'sl1',
    });
    expect(reducer(base, {type: 'delete', id: 'sl1'}).slides).toHaveLength(0);
    expect(reducer(base, {type: 'deleteNote', id: 'n1'}).notes).toHaveLength(0);
  });
});

describe('exportMarkdown', () => {
  it('includes slide title and quoted turns', () => {
    const project = {...empty, slides: [{...slides[0], in: 30, out: 35}]};
    const md = exportMarkdown(project, turns);
    expect(md).toContain('2 / 91');
    expect(md).toContain('Second.');
    expect(md).toContain(clock(10));
  });
});