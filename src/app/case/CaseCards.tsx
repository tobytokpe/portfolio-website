import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AskAiButton } from '../assistant/AskAiButton';
import { useAssistantPanel, useJumpHandler } from '../assistant/AssistantContext';
import { highlight, prefersReducedMotion } from '../search/highlight';
import { frameAt } from './buildFrames';
import { ChapterButton } from './ChapterList';
import { FrameContent, type CaseViewProps } from './FrameContent';

/** Phones and upright tablets: the same frames as cards on a normal scrolling page. */
export function CaseCards(props: CaseViewProps) {
  const { frames, chapters, project, onHome } = props;
  const page = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { setOpen } = useAssistantPanel();

  // Pictures above a card can still change height as they load, so a jump holds its card in place until they settle or
  // the reader scrolls.
  const pinned = useRef<HTMLElement | null>(null);
  const unpin = useRef(0);
  useEffect(() => {
    const el = page.current!;
    const observer = new ResizeObserver(() => pinned.current?.scrollIntoView({ block: 'start' }));
    observer.observe(el.querySelector('main')!);
    const release = () => { pinned.current = null; };
    const moves = ['touchstart', 'wheel', 'keydown'] as const;
    moves.forEach((m) => el.addEventListener(m, release, { passive: true }));
    return () => {
      observer.disconnect();
      window.clearTimeout(unpin.current);
      moves.forEach((m) => el.removeEventListener(m, release));
    };
  }, []);

  const scrollTo = useCallback((i: number, mark = false) => {
    const el = page.current?.querySelectorAll<HTMLElement>('.cp-card')[i];
    if (!el) return;
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    el.scrollIntoView({ behavior, block: 'start' });
    pinned.current = el;
    window.clearTimeout(unpin.current);
    unpin.current = window.setTimeout(() => { pinned.current = null; }, 5000);
    if (mark) window.setTimeout(() => highlight(el.querySelector<HTMLElement>('.cf')!), 650);
  }, []);

  const linked = useRef(decodeURIComponent(window.location.hash.replace(/^#/, '')));
  useEffect(() => {
    const to = linked.current ? frameAt(frames, linked.current) : -1;
    if (to < 0) return;
    const mark = frames[to].anchor === linked.current;
    linked.current = '';
    const id = requestAnimationFrame(() => scrollTo(to, mark));
    return () => cancelAnimationFrame(id);
  }, [frames, scrollTo]);

  useJumpHandler((target) => {
    if (target.type !== 'case-study' || target.slug !== project.slug) return false;
    setOpen(false);
    const to = target.anchor ? frameAt(frames, target.anchor) : 0;
    scrollTo(Math.max(0, to), to > 0);
    return true;
  });

  useEffect(() => {
    const el = page.current;
    if (!el) return;
    let id = 0;
    const update = () => {
      id = 0;
      const cards = [...el.querySelectorAll('.cp-card')];
      const line = window.innerHeight * 0.4;
      const passed = cards.filter((c) => c.getBoundingClientRect().top <= line).length;
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
      setActive(atEnd ? cards.length - 1 : Math.max(0, passed - 1));
    };
    const onScroll = () => { id ||= requestAnimationFrame(update); };
    el.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(id);
    };
  }, [frames]);

  const chapter = frames[Math.min(active, frames.length - 1)].chapter;

  return (
    <div ref={page} className="cp-page">
      <main>
        {frames.map((f) => (
          <section key={f.key} className="cp-card">
            {/* Only a chapter's first card carries its name */}
            {(f.title || f.kind !== 'content') && <p className="cp-name">{f.name}</p>}
            <article className="cf" data-kind={f.kind} data-search-id={f.anchor}>
              <FrameContent frame={f} view={props} />
            </article>
          </section>
        ))}
      </main>
      <nav aria-label="Case study" data-app-nav className="cp-dock">
        <button type="button" onClick={onHome} aria-label={`Back to ${props.homeLabel ?? 'home'}`}><ArrowLeft size={20} aria-hidden="true" /></button>
        <ChapterButton title={props.data.title} chapters={chapters} current={chapter} onPick={(c) => scrollTo(chapters[c].frame)}>
          {chapter + 1} of {chapters.length}: {chapters[chapter].name}
        </ChapterButton>
        <span className="cp-ai"><AskAiButton /></span>
      </nav>
    </div>
  );
}
