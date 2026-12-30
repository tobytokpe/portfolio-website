import { BespokaSystemGraphic, BodyTestGraphic, EvidenceGraphic, ScreensGraphic } from './BespokaGraphics';

// Infographics for case studies, so key ideas scan without reading paragraphs. Sizes are in em, so they follow the
// frame they sit in (case.css): larger on the canvas, smaller on phones.

const Tag = ({ tone, children }: { tone?: string; children: React.ReactNode }) => (
  <span className="cg-tag" data-tone={tone ?? 'neutral'}>{children}</span>
);

function Body({ item }: { item: any }) {
  switch (item.graphic) {
    case 'stats':
      return (
        <div className="cg-grid" data-cols={item.items.length}>
          {item.items.map((s: any, i: number) => (
            <div key={i} className="cg-card">
              <p className="cg-value">{s.value}</p>
              <p>{s.label}</p>
            </div>
          ))}
        </div>
      );

    case 'cards':
      return (
        <div className="cg-grid" data-cols={item.columns ?? 2}>
          {item.items.map((c: any, i: number) => (
            <div key={i} className="cg-card">
              {c.tag && <Tag tone={c.tone}>{c.tag}</Tag>}
              <h3>{c.title}</h3>
              {c.text && <p>{c.text}</p>}
            </div>
          ))}
        </div>
      );

    case 'flow':
      return (
        <ol className="cg-grid cg-flow" data-cols={item.steps.length}>
          {item.steps.map((s: any, i: number) => (
            <li key={i} className="cg-card">
              <span className="cg-step" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              {s.text && <p>{s.text}</p>}
            </li>
          ))}
        </ol>
      );

    case 'compare':
      return (
        <table className="cg-compare">
          <thead>
            <tr><th scope="col">{item.left}</th><th scope="col">{item.right}</th></tr>
          </thead>
          <tbody>
            {item.rows.map((r: string[], i: number) => (
              <tr key={i}><td>{r[0]}</td><td>{r[1]}</td></tr>
            ))}
          </tbody>
        </table>
      );

    case 'mapping':
      return (
        <>
          <ul className="cg-map">
            {item.rows.map((r: any, i: number) => (
              <li key={i}>
                <span className="cg-chip">{r.from}</span>
                <Tag tone={r.tone}>{r.tag}</Tag>
                <span className="cg-chip" data-pending={r.pending || undefined}>{r.to}</span>
              </li>
            ))}
          </ul>
          {item.legend && (
            <p className="cg-legend">
              {item.legend.map((l: any, i: number) => <span key={i}><Tag tone={l.tone}>{l.tag}</Tag> {l.text}</span>)}
            </p>
          )}
        </>
      );

    case 'chips':
      return (
        <>
          {item.title && <h3>{item.title}</h3>}
          <ul className="cg-chips">
            {item.chips.map((c: string, i: number) => <li key={i} className="cg-chip">{c}</li>)}
          </ul>
        </>
      );

    case 'branch':
      return (
        <div className="cg-branch">
          <div className="cg-card"><h3>{item.start}</h3></div>
          <div className="cg-card cg-question"><h3>{item.question}</h3></div>
          <ul>
            {item.outcomes.map((o: any, i: number) => (
              <li key={i} className="cg-card">
                <Tag tone={o.tone}>{o.label}</Tag>
                <h3>{o.title}</h3>
                {o.text && <p>{o.text}</p>}
              </li>
            ))}
          </ul>
        </div>
      );

    case 'evidence':
      return <EvidenceGraphic item={item} />;

    case 'screens':
      return <ScreensGraphic item={item} />;

    case 'body-test':
      return <BodyTestGraphic part={item.part} />;

    case 'bespoka-system':
      return <BespokaSystemGraphic part={item.part} />;

    default:
      return null;
  }
}

export function CaseGraphic({ item }: { item: any }) {
  return (
    <div className="cg" data-graphic={item.graphic}>
      <Body item={item} />
      {item.caption && <p className="cg-caption">{item.caption}</p>}
    </div>
  );
}
