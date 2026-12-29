import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { LEADERSHIP, PROJECTS } from '../data/site';
import lensStill from '../../assets/latest/lens.webp';
import platformStill from '../../assets/latest/lens-platform.webp';
import talkStill from '../../assets/latest/ux-scotland.webp';

const project = (id: string) => PROJECTS.find((p) => p.id === id)!;
const talk = LEADERSHIP.find((l) => l.id === 'leader1')!;

/** What the hero highlights: the two newest case studies and the newest talk. Change these when there's something newer. */
const LATEST = [
  { label: 'Case study', title: project('project8').title, image: lensStill, to: `/works/${project('project8').slug}` },
  { label: 'Case study', title: project('project9').title, image: platformStill, to: `/works/${project('project9').slug}` },
  { label: 'UX Scotland 2025', title: talk.title.replace(/^Talk: /, ''), image: talkStill, href: talk.iframeUrl },
];

const CARD =
  'group flex sm:block w-full bg-white border border-gray-200 rounded-2xl overflow-hidden text-left hover:shadow-md transition-shadow';

export function LatestStrip() {
  return (
    <div>
      <h2 className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
        Latest
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {LATEST.map((item) => {
          const body = (
            <>
              <img src={item.image} alt="" draggable={false} className="w-24 sm:w-full sm:h-[60px] object-cover shrink-0" />
              <span className="block flex-1 min-w-0 p-3">
                <span className="flex items-center justify-between gap-2 text-[11px] leading-4 text-gray-600">
                  {item.label}
                  {item.href && <ArrowUpRight size={12} aria-hidden="true" />}
                </span>
                <span
                  className="block mt-1 text-[13px] leading-[1.3] font-bold text-gray-900 group-hover:text-blue-600 transition-colors"
                  style={{ fontFamily: 'Syne, sans-serif' }}
                >
                  {item.title}
                </span>
              </span>
            </>
          );
          return item.to ? (
            <Link key={item.title} to={item.to} draggable={false} className={CARD}>
              {body}
            </Link>
          ) : (
            <a key={item.title} href={item.href} target="_blank" rel="noopener noreferrer" draggable={false} className={CARD}>
              {body}
            </a>
          );
        })}
      </div>
    </div>
  );
}
