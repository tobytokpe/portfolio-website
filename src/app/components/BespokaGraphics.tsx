import { Check, Minus, RefreshCw } from 'lucide-react';
import light from '../../assets/case-studies/project6/bespoka-light.webp';
import dark from '../../assets/case-studies/project6/bespoka-dark.webp';
import soraBold from '../../assets/case-studies/project6/Sora-Bold.ttf';
import figtree from '../../assets/case-studies/project6/Figtree-Regular.ttf';

// Graphics made for the Bespoka case study. Like CaseGraphic, sizes are in em so they follow the frame they sit in.

/** What a real person did → what it told us → what changed. Repeated through the case study so it can be scanned. */
export function EvidenceGraphic({ item }: { item: any }) {
  const steps = [
    ['What we saw', item.saw],
    ['What it told us', item.told],
    [item.changedLabel || 'What changed', item.changed],
  ];
  return (
    <div className="cg-evidence" data-picture={item.image ? '' : undefined}>
      <p className="cg-source"><span className="cg-tag" data-tone="decide">{item.source}</span> {item.context}</p>
      <ol>
        {steps.map(([label, text], i) => (
          <li key={label} className={`cg-card ${i === 2 && !item.open ? 'cg-on' : ''}`} data-open={(i === 2 && item.open) || undefined}>
            <small>{label}</small>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      {item.image && <img src={item.image} alt={item.alt} loading="lazy" draggable={false} />}
    </div>
  );
}

/** Numbered phone screens: a row on the canvas, a sideways swipe on phones. */
export function ScreensGraphic({ item }: { item: any }) {
  return (
    <ol className="cg-screens" tabIndex={0} aria-label={item.label}>
      {item.screens.map((s: any, i: number) => (
        <li key={s.title}>
          <img src={s.src} alt={s.alt} loading="lazy" draggable={false} />
          <h3>{i + 1}. {s.title}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

const DATASETS = [
  { name: 'ANSUR I', people: '3,982', from: 'US Army survey, 1988', ask: 'Does it matter which waist you measure?', got: 'Yes. For 86% of women the natural waist and the navel were more than an inch apart.' },
  { name: 'ANSUR II', people: '6,068', from: 'US Army survey, 2012', ask: 'What do believable measurements look like?', got: 'Real ranges for chest, waist and hip. The Black subgroup sat very close to the overall figures.' },
  { name: 'BodyM', people: '2,505', from: 'Amazon, front and side silhouettes', ask: 'How does our scan do on people it has never seen?', got: 'Chest and hip held up. The waist consistently came out far too small.' },
];

const MISSES = [
  { label: 'Waist, where our scan measured it', value: 4.6, strong: true },
  { label: 'Waist, at the dataset’s own level', value: 1.7 },
  { label: 'Chest', value: 1.7 },
  { label: 'Hip', value: 1.6 },
];

const VERDICT = [
  { icon: Check, title: 'What it validated', points: ['The way we slice a body and measure around it works', 'Chest and hip hold up, even on poor images', 'The waist was a wrong definition, not a broken model'] },
  { icon: Minus, title: 'What it didn’t', points: ['Our accuracy bar. Nothing met it on silhouettes', 'How the scan does on real colour photos', 'How it does on the people our tailors dress'] },
  { icon: RefreshCw, title: 'What changed', on: true, points: ['One waist, everywhere: the crease when you bend sideways', 'The scan finds it by a rule, not the narrowest point', '“Finger under the tape” is gone from the instructions'] },
];

const BodyLevels = () => (
  <svg viewBox="40 8 282 316" role="img" aria-label="A body outline. The tailor's natural waist sits at about 64 to 65 percent of height. The dataset's waist sits at about 58 to 59 percent, just below the navel.">
    <g fill="#eaf6ff" stroke="#99a1af" strokeWidth="1.5" strokeLinejoin="round">
      <circle cx="100" cy="31" r="17" />
      <path d="M92 48h16v9c14 3 27 6 32 15 5 11 8 40 10 63l3 34-9 2-7-34-6-33c0 14-5 22-4 32 2 12 8 20 8 36 0 22-6 38-8 58l-4 78h-16l-4-86-3-28-3 28-4 86H77l-4-78c-2-20-8-36-8-58 0-16 6-24 8-36 1-10-4-18-4-32l-6 33-7 34-9-2 3-34c2-23 5-52 10-63 5-9 18-12 32-15z" />
    </g>
    <line x1="52" x2="200" y1="119" y2="119" stroke="#101828" strokeWidth="2.5" />
    <text x="206" y="110" fontSize="14" fontWeight="600" fill="#101828">Tailor’s waist</text>
    <text x="206" y="126" fontSize="12.5" fill="#4a5565">64–65% of height</text>
    <line x1="52" x2="200" y1="137" y2="137" stroke="#1e93ff" strokeWidth="2.5" strokeDasharray="6 4" />
    <text x="206" y="153" fontSize="14" fontWeight="600" fill="#101828">Dataset’s waist</text>
    <text x="206" y="169" fontSize="12.5" fill="#4a5565">58–59% of height</text>
  </svg>
);

/** Testing the body scan against public body data, in three parts: what each set was asked, the result, what it settled. */
export function BodyTestGraphic({ part }: { part: 'datasets' | 'waists' | 'verdict' }) {
  if (part === 'datasets') {
    return (
      <>
        <div className="cg-grid" data-cols="3">
          {DATASETS.map((s) => (
            <div key={s.name} className="cg-card">
              <p className="cg-value">{s.people}</p>
              <p>people · {s.name}<br />{s.from}</p>
              <h3>{s.ask}</h3>
              <p>{s.got}</p>
            </div>
          ))}
        </div>
        <p className="cg-caption">The datasets were used for testing only.</p>
      </>
    );
  }
  if (part === 'waists') {
    return (
      <div className="cg-waists">
        <BodyLevels />
        <div>
          <h3>Same people, same scan. We were measuring a different waist.</h3>
          <p>Typical miss in inches, 2,018 people from BodyM</p>
          <ul>
            {MISSES.map((m) => (
              <li key={m.label} data-strong={m.strong}>
                <span>{m.label}</span><strong>{m.value} in</strong>
                <i aria-hidden="true"><b style={{ width: `${(m.value / 5) * 100}%` }} /></i>
              </li>
            ))}
          </ul>
          <p className="cg-bar-key">The bar I’d set: under 1 inch</p>
        </div>
      </div>
    );
  }
  return (
    <div className="cg-grid" data-cols="3">
      {VERDICT.map((v) => (
        <div key={v.title} className={`cg-card ${v.on ? 'cg-on' : ''}`}>
          <span className="cg-step"><v.icon size="1em" aria-hidden="true" /></span>
          <h3>{v.title}</h3>
          <ul className="cg-points">{v.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

const SWATCHES = [['Ink 900', '#0A133A'], ['Ink 800 · primary', '#131C44'], ['Ink 500', '#717182'], ['Ink 200 · lines', '#ECECF0'], ['Ink 100 · tint', '#F4F6FF'], ['Marker · links', '#4361EE']];
const STATUS = [['Paid', '#ECFDF5', '#A7F3D0', '#047857'], ['Fitting', '#FFFBEB', '#FDE68A', '#B45309'], ['3 days overdue', '#FEF2F2', '#FECACA', '#DC2626'], ['Sewing', '#F5F3FF', '#DDD6FE', '#5B21B6'], ['Part paid', '#F0F9FF', '#BAE6FD', '#075985']];
const Lines = ({ dark: a, light: b }: { dark: string; light: string }) => (
  <>{[['80%', a], ['55%', b], ['70%', a], ['45%', b]].map(([width, background]) => <i key={width} style={{ width, background }} />)}</>
);
const STATES: [string, React.ReactNode][] = [
  ['Populated', <Lines key="p" dark="#131C44" light="#C8CCD6" />],
  ['Empty', <span key="e" style={{ color: '#5F6070' }}>No orders yet</span>],
  ['Loading', <Lines key="l" dark="#ECECF0" light="#ECECF0" />],
  ['Error', <span key="x" className="bs-button" style={{ background: '#FEF2F2', borderColor: '#FECACA', color: '#991B1B' }}>Couldn’t load. Try again</span>],
  ['Disabled', <span key="d" className="bs-button" style={{ background: '#131C44', color: '#fff', opacity: 0.5 }}>Save</span>],
];

/** A snapshot of Bespoka's design system, drawn from its real token file and in its own colours and type. */
export function BespokaSystemGraphic({ part }: { part: 'rules' | 'modes' }) {
  if (part === 'modes') {
    return (
      <>
        <div className="cg-grid bs-modes" data-cols="2">
          <img src={light} alt="Bespoka dashboard in light mode" loading="lazy" draggable={false} />
          <img src={dark} alt="The same dashboard in dark mode, using the same tokens" loading="lazy" draggable={false} />
        </div>
        <p className="cg-caption">One token file feeds light and dark, web and mobile. Screens use sample data.</p>
      </>
    );
  }
  return (
    <>
      <style>{`@font-face{font-family:BespokaSora;src:url(${soraBold});font-display:swap}@font-face{font-family:BespokaFigtree;src:url(${figtree});font-display:swap}`}</style>
      <div className="cg-grid bs" data-cols="2">
        <div className="cg-card">
          <h3>Colour</h3>
          <ul className="bs-swatches">
            {SWATCHES.map(([name, hex]) => <li key={name}><i style={{ background: hex }} />{name}<small>{hex}</small></li>)}
          </ul>
        </div>
        <div className="cg-card">
          <h3>Type</h3>
          <div className="bs-heading">Welcome back, Adé</div>
          <small>Sora, for headings and money</small>
          <div className="bs-body">Midnight Beaded Tuxedo. Due 12 January.</div>
          <small>Figtree, for everything you read or tap</small>
        </div>
        <div className="cg-card">
          <h3>One status pattern: a tint, a border, dark text</h3>
          <div className="bs-row">
            {STATUS.map(([name, background, borderColor, color]) => <span key={name} className="bs-status" style={{ background, borderColor, color }}>{name}</span>)}
          </div>
          <div className="bs-row">
            <span className="bs-button" style={{ background: '#131C44', color: '#fff' }}>New Order</span>
            <span className="bs-button" style={{ background: '#fff', borderColor: '#ECECF0', color: '#131C44' }}>View invoice</span>
          </div>
        </div>
        <div className="cg-card">
          <h3>Five states for every working screen</h3>
          <ul className="bs-states">
            {STATES.map(([name, drawing]) => <li key={name}><div>{drawing}</div>{name}</li>)}
          </ul>
        </div>
      </div>
    </>
  );
}
