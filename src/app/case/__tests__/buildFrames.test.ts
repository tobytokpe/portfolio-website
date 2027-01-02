import { describe, expect, it } from 'vitest';
import { CASE_STUDIES } from '../../data/caseStudies';
import { SHOWCASE } from '../../data/showcase';
import { showcaseCase } from '../../data/showcaseCase';
import { buildTour, frameAt, packItems, splitLabel } from '../buildFrames';

const open = [...Object.values(CASE_STUDIES as Record<string, any>).filter((c) => !c.passwordHash), ...SHOWCASE.map((p) => showcaseCase(p))];

describe('case study frames', () => {
  it.each(open.map((c) => [c.title, c]))('keeps every item of %s, once and in order', (_title, study) => {
    const { frames, chapters } = buildTour(study.sections);
    const shown = frames.flatMap((f) => [...f.before, ...(f.media ? [f.media] : []), ...f.after]);
    expect(shown).toEqual(study.sections.flatMap((s: any) => s.items));
    expect(frames.map((f) => f.title).filter(Boolean)).toEqual(study.sections.map((s: any) => s.title));
    expect(chapters).toHaveLength(study.sections.length + 3);
  });

  it.each(open.map((c) => [c.title, c]))('gives every section of %s a working link and a short name', (_title, study) => {
    const { frames } = buildTour(study.sections);
    for (const s of study.sections) {
      expect(frames[frameAt(frames, `#${s.id}`)].title).toBe(s.title);
      expect(s.short.length).toBeLessThanOrEqual(26);
    }
    expect(new Set(frames.map((f) => f.key)).size).toBe(frames.length);
  });

  it('shows only the introduction and a locked frame before the password', () => {
    expect(buildTour(null).frames.map((f) => f.kind)).toEqual(['cover', 'summary', 'locked', 'end']);
  });

  it('never leaves a subheading at the end of a frame', () => {
    const p = { type: 'paragraph', text: 'x'.repeat(500) };
    const chunks = packItems([p, { type: 'subheading', text: 'Next' }, p]);
    expect(chunks.map((c) => c.before[0].type)).toEqual(['paragraph', 'subheading']);
  });

  it('splits a bold label from its paragraph', () => {
    expect(splitLabel('**The role**: as founder')).toEqual({ label: 'The role', body: 'As founder' });
    expect(splitLabel('Plain **bold** text')).toEqual({ body: 'Plain **bold** text' });
  });
});
