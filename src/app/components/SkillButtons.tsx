import { Link } from 'react-router';
import { WORK_VIEWS } from '../data/showcase';
import { SkillIcon } from './SkillIcons';

/** The homepage's three ways in: Products, Websites, Brands. */
export function SkillButtons({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Work by type" className={`flex flex-wrap items-center justify-center sm:justify-start gap-1.5 ${className}`}>
      {WORK_VIEWS.map((v) =>
        v.skill ? (
          <Link
            key={v.id}
            to={v.path}
            className="inline-flex items-center gap-1.5 h-10 sm:h-[30px] px-2.5 bg-white border border-[#dfe1e6] rounded-[10px] text-[13px] sm:text-[11px] font-medium text-gray-900 whitespace-nowrap transition-colors hover:border-[#1E93FF] hover:bg-[#f5faff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#024493]"
          >
            <SkillIcon skill={v.skill} size={15} />
            {v.label}
          </Link>
        ) : null,
      )}
    </nav>
  );
}
