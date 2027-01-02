import { Link } from 'react-router';
import { WORK_VIEWS, type WorkView } from '../data/showcase';
import { workCards, type ProductProject } from '../data/workCards';
import { ProjectGrid } from './ProjectGrid';
import { SkillIcon } from './SkillIcons';

/** One Work area with four views. Each view has its own address, so a client can be sent straight to it. */
export function WorkArea({ view, products }: { view: WorkView; products: ProductProject[] }) {
  const cards = workCards(view, products);

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-5" style={{ fontFamily: 'Syne, sans-serif' }}>
        Selected Work
      </h2>

      <nav aria-label="Filter work" className="mb-7 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none]">
        <div className="inline-flex gap-0.5 p-[3px] bg-white border border-[#dfe1e6] rounded-[10px]">
          {WORK_VIEWS.map((v) => {
            const active = v.id === view;
            return (
              <Link
                key={v.id}
                to={v.path}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1 h-9 sm:h-[26px] px-3 sm:px-2 rounded-[7px] text-[13px] sm:text-[11px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#024493] ${
                  active ? 'bg-[#eaf5ff] text-[#024493]' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {v.skill && <span className="hidden sm:inline-flex"><SkillIcon skill={v.skill} size={13} /></span>}
                {v.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <ProjectGrid cards={cards} />
    </div>
  );
}
