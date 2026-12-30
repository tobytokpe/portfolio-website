import { useRef } from 'react';
import type { SiteLeadership } from '../data/site';
import talkPhoto from '../../assets/c155cac86dd8ff90a2a85cab8016320721e754d1.png';
import designSystems from '../../assets/drawings/design-systems.svg';
import data from '../../assets/drawings/data.svg';
import fintech from '../../assets/drawings/fintech.svg';
import career from '../../assets/drawings/career.svg';
import caseStudy from '../../assets/drawings/case-study.svg';
import teaching from '../../assets/drawings/teaching.svg';
import community from '../../assets/drawings/community.svg';

/** One small drawing per topic, so articles on the same topic share one. */
const DRAWINGS: Record<NonNullable<SiteLeadership['drawing']>, string> = {
  'design-systems': designSystems,
  data,
  fintech,
  career,
  'case-study': caseStudy,
  teaching,
  community,
};

const SYNE = { fontFamily: 'Syne, sans-serif' };
const LINK = 'group rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#024493]';

function Meta({ item }: { item: SiteLeadership }) {
  return (
    <p className="text-[13px] @xl:text-[12px] leading-snug text-gray-600">
      <span className="font-semibold text-[#024493]">{item.format}</span> · {item.source}
    </p>
  );
}

/** The talk leads with its real photo. */
function TalkCard({ item }: { item: SiteLeadership }) {
  return (
    <a
      href={item.iframeUrl}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      data-search-id={item.searchId}
      className={`${LINK} flex flex-col @xl:flex-row @xl:items-center overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow`}
    >
      <img
        src={talkPhoto}
        alt="Tobi speaking at a lectern at UX Scotland"
        draggable={false}
        className="w-full aspect-[3/2] @xl:w-[240px] object-cover shrink-0"
      />
      <div className="flex-1 px-6 py-5 space-y-1.5">
        <Meta item={item} />
        <h3 className="text-[18px] font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors" style={SYNE}>
          {item.cardTitle}
        </h3>
        <p className="text-gray-600 text-[14px] @xl:text-[12px] leading-relaxed">{item.description}</p>
      </div>
    </a>
  );
}

/** A full-width card listing its items in two columns (one on mobile). */
function ListCard({ title, items }: { title: string; items: SiteLeadership[] }) {
  if (!items.length) return null;
  return (
    <div className="bg-white rounded-[16px] shadow-sm px-5 pt-5 pb-2">
      <h3 className="text-[14px] font-semibold text-gray-900 mb-1.5" style={{ fontFamily: 'Sora, sans-serif', letterSpacing: 0 }}>{title}</h3>
      <ul className="grid grid-cols-1 @xl:grid-cols-2 @xl:gap-x-8">
        {items.map((item, i) => (
          <li key={item.id} className={i === 0 ? '' : i === 1 ? 'border-t border-gray-200 @xl:border-t-0' : 'border-t border-gray-200'}>
            <a
              href={item.iframeUrl}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              data-search-id={item.searchId}
              className={`${LINK} flex items-center gap-3.5 py-3`}
            >
              {item.drawing && (
                <img src={DRAWINGS[item.drawing]} alt="" draggable={false} className="w-16 h-16 rounded-[14px] shrink-0" />
              )}
              <div className="flex-1 min-w-0 space-y-0.5">
                <Meta item={item} />
                <h4 className="text-[15px] @xl:text-[14px] font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors" style={SYNE}>
                  {item.cardTitle}
                </h4>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Talks and writing: the talk, then Writing, then Teaching and community, stacked.
 * It lays out by its own width (@container), because the mobile view stays narrow on tablets.
 */
export function LeadershipGrid({ leaders }: { leaders: SiteLeadership[] }) {
  const inGroup = (group: SiteLeadership['group']) => leaders.filter((l) => l.group === group);
  // Dragging the canvas by a card shouldn't open its link.
  const pressedAt = useRef({ x: 0, y: 0 });
  return (
    <div
      className="@container flex flex-col gap-4"
      onPointerDown={(e) => {
        pressedAt.current = { x: e.clientX, y: e.clientY };
      }}
      onClickCapture={(e) => {
        // detail is 0 for keyboard clicks, which have no position.
        if (e.detail && Math.hypot(e.clientX - pressedAt.current.x, e.clientY - pressedAt.current.y) > 5) e.preventDefault();
      }}
    >
      {inGroup('talk').map((item) => (
        <TalkCard key={item.id} item={item} />
      ))}
      <ListCard title="Writing" items={inGroup('writing')} />
      <ListCard title="Teaching and community" items={inGroup('teaching')} />
    </div>
  );
}
