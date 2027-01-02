import type { Skill } from '../data/showcase';

/** Two-tone icons for the three kinds of work, in the same blues as the nav bar. */
const PATHS: Record<Skill, React.ReactNode> = {
  product: (
    <>
      <path d="M2 15h11v5H4a2 2 0 0 1-2-2z" fill="#C4E6FF" />
      <path d="M11 19H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1" stroke="#024493" />
      <rect x="14" y="9" width="8" height="13" rx="2" fill="#fff" stroke="#1E93FF" />
      <path d="M17.5 18.7h1" stroke="#1E93FF" />
    </>
  ),
  website: (
    <>
      <path d="M2 16h16V9h4v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#C4E6FF" />
      <rect x="2" y="3" width="20" height="18" rx="3" stroke="#024493" />
      <path d="M2 9h20M6 6h.01M9 6h.01" stroke="#024493" />
      <path d="M6.5 13.5h6M6.5 17h3.5" stroke="#1E93FF" />
    </>
  ),
  brand: (
    <>
      <path d="M9 15a6 6 0 0 0 6-6h7v11a2 2 0 0 1-2 2H9z" fill="#C4E6FF" />
      <path d="M17 10h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-3" stroke="#024493" />
      <circle cx="9" cy="9" r="7" stroke="#1E93FF" />
    </>
  ),
};

export function SkillIcon({ skill, size = 20 }: { skill: Skill; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {PATHS[skill]}
    </svg>
  );
}
