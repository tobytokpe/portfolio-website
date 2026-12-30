/**
 * Turns a case study into the frames both views show: one at a time on the desktop canvas, stacked as cards on phones.
 * Every item in caseStudies.ts ends up in exactly one frame, in its original order. Pure, so the tests can check that.
 */

export interface CaseItem {
  type: string;
  text?: string;
  graphic?: string;
  [key: string]: any;
}

export interface CaseSection {
  id?: string;
  title: string;
  /** Plain name for the frame label and the chapter list. Falls back to the title. */
  short?: string;
  items: CaseItem[];
}

export interface CaseFrame {
  kind: 'cover' | 'summary' | 'content' | 'locked' | 'end';
  /** Unique within the case study; also the address of the frame after the #. */
  key: string;
  /** The section's search id, on the first frame of each section only. */
  anchor?: string;
  /** Index into the chapter list. */
  chapter: number;
  name: string;
  title?: string;
  /** Text and small items shown before the picture or graphic. */
  before: CaseItem[];
  media?: CaseItem;
  /** Short text that follows the picture or graphic. */
  after: CaseItem[];
}

export interface CaseTour {
  frames: CaseFrame[];
  chapters: Array<{ name: string; frame: number }>;
}

/** The most text that sits comfortably beside a picture, and in a frame of its own. */
const WITH_MEDIA = 620;
const TEXT_ONLY = 950;
/** Shorter than this, text on its own looks lost, so it joins the frame before it when there's room. */
const SPARSE = 300;

const isText = (i: CaseItem) => i.type === 'paragraph' || i.type === 'subheading' || i.type === 'cta' || (i.type === 'graphic' && i.graphic === 'chips');

const weight = (i: CaseItem) => (i.type === 'graphic' ? 170 : i.type === 'cta' ? 150 : i.type === 'subheading' ? 60 : (i.text ?? '').length + 40);
const total = (items: CaseItem[]) => items.reduce((n, i) => n + weight(i), 0);

type Chunk = Pick<CaseFrame, 'before' | 'media' | 'after'>;

function packText(items: CaseItem[]): Chunk[] {
  const chunks: Chunk[] = [];
  let run: CaseItem[] = [];
  const close = () => {
    if (run.length) chunks.push({ before: run, after: [] });
    run = [];
  };
  for (const item of items) {
    if (run.length && total(run) + weight(item) > TEXT_ONLY) {
      // A subheading never ends a frame; it moves on with the text it introduces.
      const heading = run[run.length - 1].type === 'subheading' && run.length > 1 ? run.pop() : undefined;
      close();
      if (heading) run.push(heading);
    }
    run.push(item);
  }
  close();
  return chunks;
}

export function packItems(items: CaseItem[]): Chunk[] {
  const chunks: Chunk[] = [];
  let run: CaseItem[] = [];
  for (const item of items) {
    const last = chunks[chunks.length - 1];
    if (item.type === 'cta' && !run.length && last) {
      last.after.push(item);
      continue;
    }
    if (isText(item)) {
      run.push(item);
      continue;
    }
    // The text closest to the picture goes beside it; anything that doesn't fit gets its own frame first.
    // `ownFrame` is for graphics that fill a frame by themselves.
    let from = run.length;
    while (!item.ownFrame && from > 0 && total(run.slice(from - 1)) <= WITH_MEDIA) from--;
    chunks.push(...packText(run.slice(0, from)), { before: run.slice(from), media: item, after: [] });
    run = [];
  }
  chunks.push(...packText(run));

  return chunks.reduce<Chunk[]>((out, chunk) => {
    const prev = out[out.length - 1];
    const fits = prev && !prev.media?.ownFrame && !chunk.media && total(chunk.before) < SPARSE && total([...prev.before, ...prev.after, ...chunk.before]) <= WITH_MEDIA;
    if (fits) prev.after.push(...chunk.before);
    else out.push(chunk);
    return out;
  }, []);
}

/** "**The role**: As founding designer…" → a label and the text after it. */
export function splitLabel(text: string): { label?: string; body: string } {
  const m = text.match(/^\*\*([^*]+)\*\*:\s*([\s\S]+)$/);
  if (!m) return { body: text };
  return { label: m[1], body: m[2].charAt(0).toUpperCase() + m[2].slice(1) };
}

export function shortName(section: CaseSection): string {
  return section.short ?? section.title.split(':')[0];
}

/** `sections` is null while a protected case study is locked. */
export function buildTour(sections: CaseSection[] | null): CaseTour {
  const frames: CaseFrame[] = [];
  const chapters: CaseTour['chapters'] = [];
  const chapter = (name: string) => chapters.push({ name, frame: frames.length }) - 1;
  const single = (kind: CaseFrame['kind'], name: string) =>
    frames.push({ kind, key: kind, name, chapter: chapter(name), before: [], after: [] });

  single('cover', 'Introduction');
  single('summary', 'In short');

  if (!sections) single('locked', 'Protected');
  (sections ?? []).forEach((section, s) => {
    const name = shortName(section);
    const index = chapter(name);
    packItems(section.items).forEach((chunk, i) => {
      frames.push({
        kind: 'content',
        key: `${section.id ?? `section-${s + 1}`}~${i + 1}`,
        anchor: i === 0 ? section.id : undefined,
        chapter: index,
        name,
        title: i === 0 ? section.title : undefined,
        ...chunk,
      });
    });
  });

  single('end', 'Next case study');
  return { frames, chapters };
}

/** Which frame a # address points at: a section ("moore/onboarding") or one frame of it ("moore/onboarding~2"). -1 if neither. */
export function frameAt(frames: CaseFrame[], hash: string): number {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id) return -1;
  return frames.findIndex((f) => f.anchor === id || f.key === id);
}
