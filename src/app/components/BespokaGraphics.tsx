import { ArrowDown, ArrowRight, Check, Minus, RefreshCw } from 'lucide-react';
import light from '../../assets/case-studies/project6/bespoka-light.webp';
import dark from '../../assets/case-studies/project6/bespoka-dark.webp';
import soraBold from '../../assets/case-studies/project6/Sora-Bold.ttf';
import figtree from '../../assets/case-studies/project6/Figtree-Regular.ttf';

const INK = '#131C44';
const panel = 'my-8 rounded-2xl border border-gray-200 bg-[#FAFAFA] p-4 md:p-6';
const eyebrow = 'text-[11px] font-semibold uppercase tracking-wide text-gray-500';

/** What a real person did → what it told us → what changed. Repeated through the case study so it can be scanned. */
export function EvidenceGraphic({ item }: { item: any }) {
  const steps = [
    { label: 'What we saw', key: 'saw', cls: 'bg-white border-gray-200' },
    { label: 'What it told us', key: 'told', cls: 'bg-white border-gray-200' },
    { label: item.changedLabel || 'What changed', key: 'changed', cls: item.open ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200' },
  ];
  return (
    <figure className={panel}>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4">
        <span className="text-[12px] font-semibold text-white rounded-full px-3 py-1" style={{ background: INK }}>{item.source}</span>
        {item.context && <span className="text-[13px] text-gray-600">{item.context}</span>}
      </figcaption>
      <div className={item.image ? 'grid gap-5 md:grid-cols-[1fr_220px] md:items-center' : ''}>
        <div className={`flex flex-col gap-2 ${item.image ? '' : 'md:flex-row md:items-stretch'}`}>
          {steps.map((s, i) => (
            <div key={s.key} className="contents">
              <div className={`flex-1 rounded-xl border p-4 ${s.cls}`}>
                <div className={eyebrow}>{s.label}</div>
                <div className={`mt-1.5 leading-snug text-gray-900 ${i === 0 ? 'font-semibold text-[17px]' : 'text-[15px]'}`}>{item[s.key]}</div>
              </div>
              {i < 2 && (
                <div className="flex items-center justify-center text-gray-400" aria-hidden="true">
                  {!item.image && <ArrowRight size={18} className="hidden md:block" />}
                  <ArrowDown size={18} className={item.image ? '' : 'md:hidden'} />
                </div>
              )}
            </div>
          ))}
        </div>
        {item.image && <img src={item.image} alt={item.alt} loading="lazy" className="w-[220px] mx-auto rounded-[26px] border border-gray-200 shadow-sm" />}
      </div>
    </figure>
  );
}

/** Numbered phone screens. Swipes sideways on a phone, a grid on a desktop. */
export function ScreensGraphic({ item }: { item: any }) {
  return (
    <div className={panel}>
      <ol
        tabIndex={0}
        aria-label={item.label}
        className="flex md:grid md:grid-cols-3 gap-4 md:gap-x-6 md:gap-y-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-3 md:pb-0"
      >
        {item.screens.map((s: any, i: number) => (
          <li key={i} className="shrink-0 w-[230px] md:w-auto snap-start list-none">
            <img src={s.src} alt={s.alt} loading="lazy" className="w-full max-w-[250px] mx-auto rounded-[26px] border border-gray-200 shadow-sm" />
            <div className="mt-3 max-w-[250px] mx-auto">
              <div className="font-semibold text-gray-900 text-[15px]">{i + 1}. {s.title}</div>
              <div className="text-[13px] text-gray-600 mt-1 leading-relaxed">{s.text}</div>
            </div>
          </li>
        ))}
      </ol>
      {item.caption && <p className="text-xs text-gray-600 mt-4">{item.caption}</p>}
    </div>
  );
}

const BodyLevels = () => (
  <svg viewBox="0 0 330 330" className="w-full max-w-[360px] mx-auto" role="img" aria-label="A body outline. The tailor's natural waist sits at about 64 to 65 percent of height. The dataset's waist sits at about 58 to 59 percent, just below the navel.">
    <g fill="#E4E7F2" stroke="#8A90A6" strokeWidth="1.5" strokeLinejoin="round">
      <circle cx="100" cy="31" r="17" />
      <path d="M92 48h16v9c14 3 27 6 32 15 5 11 8 40 10 63l3 34-9 2-7-34-6-33c0 14-5 22-4 32 2 12 8 20 8 36 0 22-6 38-8 58l-4 78h-16l-4-86-3-28-3 28-4 86H77l-4-78c-2-20-8-36-8-58 0-16 6-24 8-36 1-10-4-18-4-32l-6 33-7 34-9-2 3-34c2-23 5-52 10-63 5-9 18-12 32-15z" />
    </g>
    <g fontFamily="Poppins, sans-serif">
      <line x1="52" x2="200" y1="119" y2="119" stroke="#131C44" strokeWidth="2.5" />
      <text x="206" y="112" fontSize="12.5" fontWeight="600" fill="#131C44">Tailor’s waist</text>
      <text x="206" y="128" fontSize="11.5" fill="#4A5568">64–65% of height</text>
      <line x1="52" x2="200" y1="137" y2="137" stroke="#4361EE" strokeWidth="2.5" strokeDasharray="6 4" />
      <text x="206" y="150" fontSize="12.5" fontWeight="600" fill="#131C44">Dataset’s waist</text>
      <text x="206" y="166" fontSize="11.5" fill="#4A5568">58–59% of height</text>
    </g>
  </svg>
);

const MISSES = [
  { label: 'Waist, where our scan measured it', value: 4.6, strong: true },
  { label: 'Waist, at the dataset’s own level', value: 1.7 },
  { label: 'Chest', value: 1.7 },
  { label: 'Hip', value: 1.6 },
];

/** Testing the body scan against public body data: the question each set answered, the result, and what it settled. */
export function BodyTestGraphic() {
  const sets = [
    { name: 'ANSUR I', people: '3,982', from: 'US Army survey, 1988', ask: 'Does it matter which waist you measure?', got: 'Yes. For 86% of women the natural waist and the navel were more than an inch apart.' },
    { name: 'ANSUR II', people: '6,068', from: 'US Army survey, 2012', ask: 'What do believable measurements look like?', got: 'Real ranges for chest, waist and hip. The Black subgroup sat very close to the overall figures.' },
    { name: 'BodyM', people: '2,505', from: 'Amazon, front and side silhouettes', ask: 'How does our scan do on people it has never seen?', got: 'Chest and hip held up. The waist consistently came out far too small.' },
  ];
  const verdict = [
    { icon: Check, title: 'What it validated', cls: 'text-emerald-800 bg-emerald-50 border-emerald-200', points: ['The way we slice a body and measure around it works', 'Chest and hip hold up, even on poor images', 'The waist was a wrong definition, not a broken model'] },
    { icon: Minus, title: 'What it didn’t', cls: 'text-amber-900 bg-amber-50 border-amber-200', points: ['Our accuracy bar. Nothing met it on silhouettes', 'How the scan does on real colour photos', 'How it does on the people our tailors dress'] },
    { icon: RefreshCw, title: 'What changed', cls: 'text-blue-900 bg-blue-50 border-blue-200', points: ['One waist, everywhere: the crease when you bend sideways', 'The scan finds it by a rule, not the narrowest point', '“Finger under the tape” is gone from the instructions'] },
  ];
  return (
    <div className={panel}>
      <div className="grid gap-3 md:grid-cols-3">
        {sets.map((s) => (
          <div key={s.name} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>{s.people}</div>
            <div className="text-[13px] text-gray-600 mt-1">people · {s.name}<br />{s.from}</div>
            <div className="font-semibold text-gray-900 text-[15px] mt-4 leading-snug">{s.ask}</div>
            <div className="text-[13px] text-gray-600 mt-1.5 leading-relaxed">{s.got}</div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mt-3 grid gap-6 md:grid-cols-[1fr_1.25fr] md:items-center">
        <BodyLevels />
        <div>
          <div className="font-semibold text-gray-900 text-[16px]">Same people, same scan. We were measuring a different waist.</div>
          <div className="text-[13px] text-gray-600 mt-1">Typical miss in inches, 2,018 people from BodyM</div>
          <div className="mt-5 space-y-4">
            {MISSES.map((m) => (
              <div key={m.label} title={`${m.label}: ${m.value} inches`}>
                <div className="flex justify-between text-[13px] text-gray-800"><span>{m.label}</span><strong>{m.value} in</strong></div>
                <div className="relative h-3 mt-1.5 rounded bg-gray-100">
                  <div className="h-3 rounded" style={{ width: `${(m.value / 5) * 100}%`, background: m.strong ? INK : '#8A90A6' }} />
                  <div className="absolute -top-1 -bottom-1 border-l-2 border-dashed" style={{ left: '20%', borderColor: '#DC2626' }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-4 text-[12px] text-gray-600"><span className="inline-block h-4 border-l-2 border-dashed" style={{ borderColor: '#DC2626' }} />The bar I’d set: under 1 inch</div>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3 mt-3">
        {verdict.map((v) => (
          <div key={v.title} className={`rounded-xl border p-4 ${v.cls}`}>
            <div className="flex items-center gap-2 font-semibold text-[15px]"><v.icon size={17} aria-hidden="true" />{v.title}</div>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed list-disc pl-4">{v.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-600 mt-3">The datasets were used for testing only.</p>
    </div>
  );
}

/** A snapshot of Bespoka's design system, drawn from its real token file. */
export function BespokaSystemGraphic() {
  const swatches = [['Ink 900', '#0A133A'], ['Ink 800 · primary', '#131C44'], ['Ink 500', '#717182'], ['Ink 200 · lines', '#ECECF0'], ['Ink 100 · tint', '#F4F6FF'], ['Marker · links', '#4361EE']];
  const status = [['Paid', '#ECFDF5', '#A7F3D0', '#047857'], ['Fitting', '#FFFBEB', '#FDE68A', '#B45309'], ['3 days overdue', '#FEF2F2', '#FECACA', '#DC2626'], ['Sewing', '#F5F3FF', '#DDD6FE', '#5B21B6'], ['Part paid', '#F0F9FF', '#BAE6FD', '#075985']];
  const card = 'bg-white rounded-xl border border-gray-200 p-4 md:p-5';
  const fig = { fontFamily: 'BespokaFigtree, sans-serif' };
  const line = (w: string, c = '#ECECF0') => <div className="h-2 rounded-full" style={{ width: w, background: c }} />;
  const states: [string, React.ReactNode][] = [
    ['Populated', <div className="space-y-2" key="p">{line('80%', '#131C44')}{line('55%', '#C8CCD6')}{line('70%', '#131C44')}{line('45%', '#C8CCD6')}</div>],
    ['Empty', <div className="text-center" key="e"><div className="mx-auto w-6 h-6 rounded-full border-2 border-dashed" style={{ borderColor: '#8A90A6' }} /><div className="text-[11px] mt-1.5" style={{ color: '#717182' }}>No orders yet</div></div>],
    ['Loading', <div className="space-y-2" key="l">{line('80%')}{line('55%')}{line('70%')}{line('45%')}</div>],
    ['Error', <div className="rounded-lg border text-[11px] font-semibold px-2 py-2 text-center" key="x" style={{ background: '#FEF2F2', borderColor: '#FECACA', color: '#991B1B' }}>Couldn’t load. Try again</div>],
    ['Disabled', <div className="rounded-xl text-white text-[12px] font-semibold py-2 text-center" key="d" style={{ background: INK, opacity: 0.5 }}>Save</div>],
  ];
  return (
    <div className={panel}>
      <style>{`@font-face{font-family:BespokaSora;src:url(${soraBold});font-display:swap}@font-face{font-family:BespokaFigtree;src:url(${figtree});font-display:swap}`}</style>
      <div className="grid gap-3 md:grid-cols-2">
        <div className={card}>
          <div className={eyebrow}>Colour</div>
          <div className="grid grid-cols-3 gap-3 mt-3">
            {swatches.map(([n, h]) => (
              <div key={n}><div className="h-14 rounded-lg border border-black/5" style={{ background: h }} /><div className="text-[12px] font-medium text-gray-900 mt-1.5 leading-tight">{n}</div><div className="text-[11px] text-gray-500">{h}</div></div>
            ))}
          </div>
        </div>
        <div className={card}>
          <div className={eyebrow}>Type</div>
          <div className="mt-2 text-[34px] leading-tight tracking-tight" style={{ fontFamily: 'BespokaSora, sans-serif', color: INK, fontWeight: 700 }}>Welcome back, Adé</div>
          <div className="text-[12px] text-gray-500 mt-1">Sora, for headings and money</div>
          <div className="mt-4 text-[17px] leading-relaxed" style={{ ...fig, color: INK }}>Midnight Beaded Tuxedo. Due 12 January.</div>
          <div className="text-[12px] text-gray-500 mt-1">Figtree, for everything you read or tap</div>
        </div>
        <div className={card}>
          <div className={eyebrow}>One status pattern: a tint, a border, dark text</div>
          <div className="flex flex-wrap gap-2 mt-4">
            {status.map(([n, bg, bd, fg]) => <span key={n} className="text-[12px] uppercase tracking-wide rounded-full border px-3 py-1" style={{ ...fig, background: bg, borderColor: bd, color: fg, fontWeight: 700 }}>{n}</span>)}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-5" style={fig}>
            <span className="rounded-xl text-white text-[14px] px-5 py-2.5" style={{ background: INK, fontWeight: 700 }}>New Order</span>
            <span className="rounded-xl border text-[14px] px-5 py-2.5 bg-white" style={{ borderColor: '#ECECF0', color: INK, fontWeight: 700 }}>View invoice</span>
          </div>
        </div>
        <div className={card}>
          <div className={eyebrow}>Five states for every working screen</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3" style={fig}>
            {states.map(([n, el]) => (
              <div key={n}><div className="h-[76px] rounded-xl border border-gray-200 p-3 flex flex-col justify-center">{el}</div><div className="text-[12px] text-gray-700 mt-1.5">{n}</div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 mt-3">
        <img src={light} alt="Bespoka dashboard in light mode" loading="lazy" className="w-full rounded-xl border border-gray-200" />
        <img src={dark} alt="The same dashboard in dark mode, using the same tokens" loading="lazy" className="w-full rounded-xl border border-gray-200" />
      </div>
      <p className="text-xs text-gray-600 mt-3">One token file feeds light and dark, web and mobile. Screens use sample data.</p>
    </div>
  );
}
