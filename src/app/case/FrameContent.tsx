import { Fragment, useState, type SyntheticEvent } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AutoplayVideo } from '../components/AutoplayVideo';
import { CaseGraphic } from '../components/CaseGraphic';
import { UnlockForm } from '../components/PasswordGate';
import { splitLabel, type CaseFrame, type CaseItem } from './buildFrames';

export interface CaseProject {
  slug: string;
  title: string;
  description: string;
  imageSrc: string;
  imageWebm?: string;
}

export interface CaseViewProps {
  project: CaseProject;
  data: any;
  frames: CaseFrame[];
  chapters: Array<{ name: string; frame: number }>;
  prev: CaseProject;
  next: CaseProject;
  onUnlock: (password: string) => Promise<boolean>;
  onHome: () => void;
  /** Where onHome goes, for the phone bar's back button. */
  homeLabel?: string;
  onOpen: (slug: string) => void;
  /** Desktop: the place in the site's dock where the chapter controls go. */
  controls?: HTMLElement | null;
}

const bold = (text: string) => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));

function Text({ item, bareLabel }: { item: CaseItem; bareLabel?: boolean }) {
  if (item.type === 'subheading') return <h3>{item.text}</h3>;
  if (item.type === 'graphic') return <CaseGraphic item={item} />;
  if (item.type === 'cta' && item.url.startsWith('/')) {
    return (
      <Link className="cf-cta" to={item.url}>
        <span>{item.text}</span>
        <strong>{item.label} <ArrowRight size="1.1em" aria-hidden="true" /></strong>
      </Link>
    );
  }
  if (item.type === 'cta') {
    return (
      <a className="cf-cta" href={item.url} target="_blank" rel="noopener noreferrer">
        <span>{item.text}</span>
        <strong>{item.label ?? 'View presentation'} <ArrowUpRight size="1.1em" aria-hidden="true" /></strong>
      </a>
    );
  }
  const { label, body } = splitLabel(item.text ?? '');
  return (
    <div>
      {label && !bareLabel && <h3>{label}</h3>}
      <p>{bold(body)}</p>
    </div>
  );
}

/** Tells case.css the shape of a picture or recording, so its outline and shadow hug it and not the empty space around it. */
const setRatio = (el: HTMLElement, width: number, height: number) => {
  if (width && height) el.style.setProperty('--ratio', String(width / height));
};
const filmRatio = (e: SyntheticEvent<HTMLElement>) => {
  const v = e.target as HTMLVideoElement;
  setRatio(v, v.videoWidth, v.videoHeight);
};

type Shape = 'wide' | 'normal' | 'tall';
const shapeOf = (ratio: number): Shape => (ratio >= 1.85 ? 'wide' : ratio < 0.6 ? 'tall' : 'normal');

export function Media({ item, name, onShape, onZoom }: { item: CaseItem; name: string; onShape: (s: Shape) => void; onZoom?: (el: HTMLElement) => void }) {
  const [shape, setShape] = useState<Shape>('normal');
  if (item.type === 'image') {
    const alt = item.alt || name;
    const picture = (
      <img
        src={item.src}
        alt={alt}
        data-inset={item.inset || undefined}
        draggable={false}
        onLoad={(e) => {
          setRatio(e.currentTarget, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight);
          const s = shapeOf(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight);
          setShape(s);
          onShape(s);
        }}
      />
    );
    // Very long page pictures scroll inside the frame; on phones, very wide ones scroll sideways.
    if (shape === 'tall') {
      return (
        <div className="cf-long">
          <div className="cf-media cf-scroll" tabIndex={0} role="region" aria-label={alt}>{picture}</div>
          <p>Scroll inside the picture to see all of it</p>
        </div>
      );
    }
    if (!onZoom) return <div className="cf-media" data-shape={shape} {...(shape === 'wide' ? { tabIndex: 0, role: 'region', 'aria-label': `${alt}. Swipe to see all of it.` } : {})}>{picture}</div>;
    return (
      <button type="button" className="cf-media cf-zoom" onClick={(e) => onZoom(e.currentTarget.querySelector('img')!)} aria-label={`Look closer: ${alt}`}>
        {picture}
      </button>
    );
  }
  if (item.type === 'youtube') {
    return (
      <div className="cf-media cf-film">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${item.id}?rel=0`}
          title={item.alt}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }
  if (item.type === 'video' && item.controls && item.loop) return <div className="cf-media cf-demo" onLoadedMetadataCapture={filmRatio}><AutoplayVideo src={item.src} webm={item.webm} label={item.alt} controls /></div>;
  if (item.type === 'video' && item.controls) return <div className="cf-media cf-film"><video src={item.src} controls playsInline preload="metadata" aria-label={item.alt} /></div>;
  if (item.type === 'video') return <div className={`cf-media ${item.fullWidth ? '' : 'cf-handset'}`} onLoadedMetadataCapture={filmRatio}><AutoplayVideo src={item.src} webm={item.webm} label={item.alt} /></div>;
  return <CaseGraphic item={item} />;
}

/** Phones get a set of screens one at a time instead of a wide picture of all of them. */
function Screens({ screens }: { screens: Array<{ src: string; caption: string }> }) {
  return (
    <ul className="cf-screens" tabIndex={0} aria-label="Screens. Swipe to see them all.">
      {screens.map((s, i) => (
        <li key={s.src}><img src={s.src} alt="" loading="lazy" /><p>{i + 1}. {s.caption}</p></li>
      ))}
    </ul>
  );
}

function Hero({ data, onZoom }: { data: any; onZoom?: (el: HTMLElement) => void }) {
  if (!data.heroImage) return null;
  const film = data.heroImage.endsWith('.mp4');
  const item = film
    ? { type: 'video', src: data.heroImage, webm: data.heroWebm, alt: `${data.title} preview`, fullWidth: data.heroWide }
    : { type: 'image', src: data.heroImage, alt: `${data.title} hero mockup` };
  return <Media item={item} name={data.title} onShape={() => {}} onZoom={onZoom} />;
}

/** Keeps a subheading with the item it introduces, so columns never split them. */
const grouped = (items: CaseItem[]) =>
  items.reduce<CaseItem[][]>((out, item) => {
    const last = out[out.length - 1];
    if (last && last[last.length - 1].type === 'subheading') last.push(item);
    else out.push([item]);
    return out;
  }, []);

/** One frame's content. The same markup serves the canvas and the phone cards; case.css lays each out. */
export function FrameContent({ frame, view, onZoom }: { frame: CaseFrame; view: CaseViewProps; onZoom?: (el: HTMLElement) => void }) {
  const [shape, setShape] = useState<Shape>('normal');
  const { project, data, prev, next } = view;

  if (frame.kind === 'cover') {
    return (
      <div className="cf-body" data-layout="side">
        <div className="cf-text">
          <h1 data-long={data.title.length > 50 || undefined}>{data.title}</h1>
          {project.description && <p>{project.description}</p>}
          <dl className="cf-facts">
            {Object.entries(data.metadata).map(([key, val]) => (
              <div key={key}><dt>{key}</dt><dd>{String(val)}</dd></div>
            ))}
          </dl>
        </div>
        {data.tags ? (
          <div className="cf-tagged">
            <Hero data={data} onZoom={onZoom} />
            <dl>
              {Object.entries<string[]>(data.tags).map(([label, tags]) => (
                <div key={label}><dt>{label}</dt>{tags.map((t) => <dd key={t} className="cg-tag">{t}</dd>)}</div>
              ))}
            </dl>
          </div>
        ) : <Hero data={data} onZoom={onZoom} />}
      </div>
    );
  }

  if (frame.kind === 'summary') {
    // The numbers sit in the last section, so repeat them here for people who won't get that far.
    // Not when they're in the first section, straight after this frame.
    const stats = view.frames.filter((f) => f.media?.graphic === 'stats' && f.chapter > 2).pop()?.media;
    return (
      <div className="cf-body" data-layout="stack">
        <div className="cf-pair">
          {data.problem && <div className="cg-card"><h2>{data.problemLabel || 'The challenge'}</h2><p>{data.problem}</p></div>}
          {data.solution && <div className="cg-card cg-on"><h2>{data.solutionLabel || 'The solution'}</h2><p>{data.solution}</p></div>}
        </div>
        {stats && <CaseGraphic item={stats} />}
      </div>
    );
  }

  if (frame.kind === 'locked') return <div className="cf-body" data-layout="locked"><UnlockForm onUnlock={view.onUnlock} /></div>;

  if (frame.kind === 'end') {
    const link = (p: CaseProject, label: string, className: string) => (
      <a
        href={`/works/${p.slug}`}
        className={className}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          view.onOpen(p.slug);
        }}
      >
        {p.imageSrc.endsWith('.mp4')
          ? <AutoplayVideo src={p.imageSrc} webm={p.imageWebm} label="" />
          : <img src={p.imageSrc} alt="" draggable={false} loading="lazy" />}
        <span><small>{label}</small>{p.title}</span>
      </a>
    );
    return (
      <div className="cf-body" data-layout="end">
        {link(next, 'Next case study', 'cf-next')}
        {link(prev, 'Previous case study', 'cf-prev')}
      </div>
    );
  }

  const { title, media, after } = frame;
  // Without a section title, the first paragraph's own label becomes the heading.
  const lead = !title && frame.before[0]?.type === 'paragraph' ? splitLabel(frame.before[0].text ?? '').label : undefined;
  const heading = title ?? lead;
  const words = [...frame.before, ...after];
  const layout = !media ? 'text' : media.type === 'graphic' || (media.type === 'video' && media.loop) || (shape === 'wide' && words.length > 0) ? 'stack' : heading || words.length ? 'side' : 'media';
  // A subheading that introduces the graphic below it sits right above it, not in a column of its own.
  const last = frame.before[frame.before.length - 1];
  const intro = layout === 'stack' && last?.type === 'subheading' ? last : undefined;
  const before = intro ? frame.before.slice(0, -1) : frame.before;
  const text = (items: CaseItem[]) => grouped(items).map((group, i) => {
    const parts = group.map((item, k) => <Text key={k} item={item} bareLabel={!!lead && item === before[0]} />);
    return parts.length > 1 ? <div key={i}>{parts}</div> : <Fragment key={i}>{parts}</Fragment>;
  });
  const wide = media && layout === 'stack';

  return (
    <div className="cf-body" data-layout={layout} data-count={grouped(before).length}>
      {(heading || words.length > 0) && (
        <div className="cf-text">
          {heading && <h2>{heading}</h2>}
          {before.length > 0 && <div className="cf-copy" data-count={grouped(before).length}>{text(before)}</div>}
          {intro && <Text item={intro} />}
          {!wide && text(after)}
        </div>
      )}
      {media?.type === 'image' && media.screens && !onZoom ? <Screens screens={media.screens} /> : media && <Media item={media} name={frame.name} onShape={setShape} onZoom={onZoom} />}
      {wide && after.length > 0 && <div className="cf-copy" data-count={grouped(after).length}>{text(after)}</div>}
    </div>
  );
}
