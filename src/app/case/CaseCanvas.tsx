import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { useJumpHandler } from '../assistant/AssistantContext';
import { InteractiveGridBackground } from '../components/ui/InteractiveGridBackground';
import { highlight } from '../search/highlight';
import { frameAt } from './buildFrames';
import { ChapterButton } from './ChapterList';
import { FrameContent, type CaseViewProps } from './FrameContent';

/** Frames are drawn at this size and the camera scales them to the window. Tall content can make a frame taller. */
const WIDTH = 1360;
const HEIGHT = 720;
const GAP = 220;
/** Screen space kept clear above the frame (for its name) and below it (for the dock). */
const TOP = 52;
const BOTTOM = 112;

interface Rect { x: number; y: number; width: number; height: number }

/** Frames run left to right, then back again, so the path between them never has to cross the canvas. */
function placeFrames(heights: number[]): { rects: Rect[]; columns: number } {
  const columns = Math.ceil(Math.sqrt(heights.length));
  const rects: Rect[] = [];
  let y = 0;
  for (let start = 0; start < heights.length; start += columns) {
    const row = heights.slice(start, start + columns);
    const backwards = (start / columns) % 2 === 1;
    row.forEach((height, i) => rects.push({ x: (backwards ? columns - 1 - i : i) * (WIDTH + GAP), y, width: WIDTH, height }));
    y += Math.max(...row) + GAP;
  }
  return { rects, columns };
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input, textarea, select, [contenteditable="true"]');

/** Can this scroll area (or one around it) still move in the wheel's direction? Then the wheel belongs to it. */
function scrollsItself(target: EventTarget | null, dy: number): boolean {
  for (let el = target as HTMLElement | null; el && !el.classList.contains('cc-stage'); el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
  }
  return false;
}

const inDialog = (el: EventTarget | null) => !!(el as HTMLElement | null)?.closest?.('dialog');

/** Desktop: a case study laid out as frames on a canvas, shown one at a time. */
export function CaseCanvas(props: CaseViewProps) {
  const { frames, chapters, project } = props;
  const [index, setIndex] = useState(() => Math.max(0, frameAt(frames, window.location.hash)));
  const [overview, setOverview] = useState(false);
  const [zoomed, setZoomed] = useState<HTMLElement | null>(null);
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [heights, setHeights] = useState<number[]>(() => frames.map(() => HEIGHT));
  const [zoomRect, setZoomRect] = useState<Rect | null>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const active = Math.min(index, frames.length - 1);

  const go = useCallback((to: number) => {
    const target = Math.min(frames.length - 1, Math.max(0, to));
    setZoomed(null);
    setOverview(false);
    setIndex(target);
    // The address follows the frame, so a refresh or a shared link comes back to it.
    window.history.replaceState(window.history.state, '', target ? `#${frames[target].key}` : window.location.pathname + window.location.search);
  }, [frames]);

  const jump = useCallback((anchor: string) => {
    const to = frameAt(frames, anchor);
    if (to < 0) return;
    go(to);
    const el = worldRef.current?.querySelectorAll<HTMLElement>('.cf')[to];
    if (el && frames[to].anchor === anchor) window.setTimeout(() => highlight(el), 650);
  }, [frames, go]);

  // The address may point at a frame that only exists once the case study is unlocked, so check it again when frames change.
  const arrived = useRef(false);
  useEffect(() => {
    const to = frameAt(frames, window.location.hash);
    if (to < 0) return;
    if (arrived.current) setIndex(to);
    else jump(decodeURIComponent(window.location.hash.replace(/^#/, '')));
    arrived.current = true;
  }, [frames, jump]);

  useJumpHandler((target) => {
    if (target.type !== 'case-study' || target.slug !== project.slug) return false;
    if (target.anchor) jump(target.anchor);
    else go(0);
    return true;
  });

  useEffect(() => {
    const onResize = () => {
      setZoomed(null);
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    const onHash = () => jump(decodeURIComponent(window.location.hash.replace(/^#/, '')));
    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHash);
    };
  }, [jump]);

  // Frames grow with their content, so measure them before placing them.
  useLayoutEffect(() => {
    const els = [...(worldRef.current?.querySelectorAll<HTMLElement>('.cf') ?? [])];
    const measure = () => setHeights((old) => {
      const now = els.map((el) => el.offsetHeight);
      return now.length === old.length && now.every((h, i) => h === old[i]) ? old : now;
    });
    measure();
    const observer = new ResizeObserver(measure);
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [frames]);

  // Only the frame in view can be tabbed into or read out; the others wait their turn.
  useLayoutEffect(() => {
    worldRef.current?.querySelectorAll<HTMLElement>('.cf').forEach((el, i) => {
      const off = overview || i !== active;
      if (off && el.contains(document.activeElement)) stageRef.current?.focus({ preventScroll: true });
      el.toggleAttribute('inert', off);
    });
  }, [active, overview, frames]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      const inStage = e.target === document.body || !!(e.target as HTMLElement).closest?.('.cc-stage, .cc-bar');
      // The chapter list handles its own keys, Escape included.
      if (!inStage || inDialog(e.target)) return;
      const onControl = (e.target as HTMLElement).closest?.('a, button, video, [role="region"]');
      if (e.key === 'Escape') {
        if (zoomed) setZoomed(null);
        else if (overview) setOverview(false);
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown' || (!onControl && (e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey)))) go(active + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (!onControl && (e.key === 'ArrowUp' || e.key === ' '))) go(active - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(frames.length - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, overview, zoomed, go, frames.length]);

  // One flick of a wheel or trackpad moves one frame, however long its momentum runs on.
  const wheel = useRef({ last: 0, step: 0, size: 0 });
  function onWheel(e: React.WheelEvent) {
    if (e.ctrlKey || overview || inDialog(e.target) || scrollsItself(e.target, e.deltaY)) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const w = wheel.current;
    const now = e.timeStamp;
    const force = Math.abs(d);
    const gap = now - w.last;
    const since = now - w.step;
    // Momentum only ever fades, so a new flick is one that pushes harder, a repeat of the same mouse notch, or a rest.
    const fresh = force > w.size * 1.3 + 8 || (force >= w.size && (gap > 160 || since > 750)) || gap > 500;
    w.last = now;
    w.size = force;
    if (force < 6 || !fresh || since < 450) return;
    w.step = now;
    go(active + Math.sign(d));
  }

  // Swipes, for tablets held sideways.
  const touch = useRef<{ x: number; y: number } | null>(null);

  const { rects, columns } = placeFrames(frames.map((_, i) => heights[i] ?? HEIGHT));
  const area = { width: size.width, height: size.height - TOP - BOTTOM };
  const world: Rect = {
    x: 0,
    y: 0,
    width: columns * (WIDTH + GAP) - GAP,
    height: Math.max(...rects.map((r) => r.y + r.height)),
  };
  const target = overview ? world : zoomed && zoomRect ? zoomRect : rects[active];
  const scale = Math.min((area.width * (zoomed ? 0.94 : 0.9)) / target.width, area.height / target.height, zoomed ? 4 : 1.35);
  const x = size.width / 2 - (target.x + target.width / 2) * scale;
  const y = TOP + area.height / 2 - (target.y + target.height / 2) * scale;

  /** Moves the camera to a picture. Measured against the frame it sits in, so it works mid-flight too. */
  function zoomTo(el: HTMLElement) {
    if (zoomed) return setZoomed(null);
    const img = el as HTMLImageElement;
    const box = img.getBoundingClientRect();
    const frameEl = img.closest<HTMLElement>('.cf')!;
    const frameBox = frameEl.getBoundingClientRect();
    const k = frameBox.width / WIDTH;
    // The picture is fitted inside its box, so leave out the empty bands around it.
    const fit = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const width = img.naturalWidth * fit;
    const height = img.naturalHeight * fit;
    setZoomRect({
      x: rects[active].x + (box.left - frameBox.left + (box.width - width) / 2) / k,
      y: rects[active].y + (box.top - frameBox.top + (box.height - height) / 2) / k,
      width: width / k,
      height: height / k,
    });
    setZoomed(el);
  }

  const frame = frames[active];
  const last = active === frames.length - 1;
  const progress = `${active + 1} of ${frames.length}`;

  return (
    <div
      ref={stageRef}
      tabIndex={-1}
      className="cc-stage"
      data-overview={overview || undefined}
      onWheel={onWheel}
      onScroll={(e) => { if (e.target === e.currentTarget) e.currentTarget.scrollTo(0, 0); }}
      onTouchStart={(e) => { touch.current = e.touches.length === 1 && !inDialog(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
      onTouchEnd={(e) => {
        const from = touch.current;
        touch.current = null;
        if (!from || overview || zoomed) return;
        const dx = e.changedTouches[0].clientX - from.x;
        if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(e.changedTouches[0].clientY - from.y)) go(active - Math.sign(dx));
      }}
    >
      <InteractiveGridBackground />
      <main ref={worldRef} className="cc-world" style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}>
        <svg className="cc-path" width={world.width} height={world.height} aria-hidden="true">
          <polyline points={rects.map((r) => `${r.x + r.width / 2},${r.y + HEIGHT / 2}`).join(' ')} />
        </svg>
        {frames.map((f, i) => (
          <div key={f.key} className="cc-slot" data-on={i === active || undefined} style={{ left: rects[i].x, top: rects[i].y }}>
            <span className="cc-name" aria-hidden="true">{f.name}</span>
            <article className="cf" data-kind={f.kind} data-search-id={f.anchor} aria-label={`${f.name}, ${i + 1} of ${frames.length}`}>
              <FrameContent frame={f} view={props} onZoom={zoomTo} />
            </article>
            {(overview || i !== active) && (
              <button type="button" className="cc-pick" tabIndex={overview ? 0 : -1} aria-label={`Go to frame ${i + 1}: ${f.title ?? f.name}`} onClick={() => go(i)} />
            )}
          </div>
        ))}
      </main>

      {/* The controls live at the end of the site's dock, so there's one bar. */}
      {props.controls && createPortal(
        <>
          <ChapterButton title={props.data.title} chapters={chapters} current={frame.chapter} onPick={(c) => go(chapters[c].frame)}>
            {frame.name}
          </ChapterButton>
          <button type="button" aria-label="See all frames" data-tip={overview ? 'Zoom in' : 'See all'} aria-pressed={overview} onClick={() => { setZoomed(null); setOverview(!overview); }}>
            <LayoutGrid size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Previous frame" disabled={active === 0} onClick={() => go(active - 1)}><ArrowLeft size={18} aria-hidden="true" /></button>
          <span className="cc-count">{progress}</span>
          {/* Past the last frame, the arrow carries on to the next case study. */}
          <button
            type="button"
            className="cc-next"
            aria-label={last ? `Next case study: ${props.next.title}` : 'Next frame'}
            data-tip={last ? 'Next case study' : undefined}
            onClick={() => (last ? props.onOpen(props.next.slug) : go(active + 1))}
          ><ArrowRight size={18} aria-hidden="true" /></button>
        </>,
        props.controls,
      )}
      <p className="sr-only" aria-live="polite">{overview ? 'Showing all frames' : `${frame.name}, ${progress}`}</p>
    </div>
  );
}
