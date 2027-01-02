import { Link } from 'react-router';
import { AutoplayVideo } from './AutoplayVideo';
import { SKILL_LABEL } from '../data/showcase';
import type { WorkCard } from '../data/workCards';

const LABEL = 'inline-flex items-center h-6 px-2 rounded-md bg-[#eaf5ff] text-[#024493] text-[11px] font-semibold';

function ProjectCard({ card }: { card: WorkCard }) {
  const { title, description, imageSrc, imageWebm, isProtected, labels, slug } = card;
  const media = 'w-full h-full object-cover object-top';
  return (
    <article
      className="group relative bg-white rounded-[16px] overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col h-full focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#024493]"
    >
      <div className="w-full bg-gray-100 relative overflow-hidden flex-shrink-0 aspect-[5/3]">
        {imageSrc?.endsWith('.mp4') ? (
          <AutoplayVideo src={imageSrc} webm={imageWebm} label={title} className="w-full h-full object-cover" />
        ) : imageSrc ? (
          <img src={imageSrc} alt="" loading="lazy" draggable={false} className={media} />
        ) : null}
      </div>

      <div className="p-6 flex-grow flex flex-col gap-2" {...(isProtected ? { 'data-nosnippet': '' } : {})}>
        {/* One label: plain text. Several: each opens that piece of work for the same client. */}
        <ul className="flex flex-wrap gap-1.5 mb-1" aria-label="Type of work">
          {labels.map((l) => (
            <li key={l.skill}>
              {labels.length > 1 ? (
                <Link
                  to={`/works/${l.slug}`}
                  aria-label={`${SKILL_LABEL[l.skill]} work for ${title.split(':')[0]}`}
                  className={`${LABEL} relative z-10 hover:bg-[#024493] hover:text-white transition-colors`}
                >
                  {SKILL_LABEL[l.skill]}
                </Link>
              ) : (
                <span className={LABEL}>{SKILL_LABEL[l.skill]}</span>
              )}
            </li>
          ))}
        </ul>
        <h3
          className="text-[18px] font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors"
          style={{ fontFamily: 'Syne, sans-serif' }}
        >
          {/* The link stretches over the whole card. */}
          <Link to={`/works/${slug}`} draggable={false} className="outline-none after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="text-gray-600 text-[14px] sm:text-[12px] leading-relaxed">{description}</p>
      </div>
    </article>
  );
}

export function ProjectGrid({ cards }: { cards: WorkCard[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {cards.map((card) => (
        <ProjectCard key={card.id} card={card} />
      ))}
    </div>
  );
}
