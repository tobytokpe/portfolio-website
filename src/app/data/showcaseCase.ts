import { SKILL_LABEL, type ShowcaseProject, type Skill } from './showcase';

/**
 * Website and brand projects, in the same shape as the product case studies in caseStudies.ts, so they open in the same
 * canvas: introduction, in short, one chapter per picture, what I made, next case study.
 */
export function showcaseCase(p: ShowcaseProject, sameClient: Array<{ skill: Skill; slug: string }> = []) {
  const pictures = [...p.images, ...(p.phone ? [p.phone] : [])];
  const id = (short: string) => `${p.searchKey}/${short.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return {
    title: p.title,
    metadata: {
      Client: p.clientName,
      Role: p.role,
      'Project Type': p.skill === 'website' ? 'Website' : 'Brand identity',
      Industry: p.sector,
    },
    problemLabel: 'The brief',
    problem: p.brief,
    solutionLabel: 'The idea',
    solution: p.idea,
    heroImage: p.cover,
    sections: [
      ...pictures.map((image) => ({
        id: id(image.short),
        short: image.short,
        title: image.title,
        items: [...image.text.map((text) => ({ type: 'paragraph', text })), { type: 'image', src: image.src, alt: image.alt }],
      })),
      {
        id: id('What I made'),
        short: 'What I made',
        title: 'What I made, and where it is now',
        items: [
          { type: 'paragraph', text: p.result },
          { type: 'graphic', graphic: 'cards', columns: p.delivered.length === 4 ? 2 : 3, items: p.delivered.map((title) => ({ title })) },
          ...(p.liveUrl ? [{ type: 'cta', text: 'See it live', label: new URL(p.liveUrl).hostname.replace(/^www\./, ''), url: p.liveUrl }] : []),
          ...sameClient
            .filter((l) => l.slug !== p.slug)
            .map((l) => ({ type: 'cta', text: `More for ${p.clientName}`, label: `See the ${SKILL_LABEL[l.skill].toLowerCase()}`, url: `/works/${l.slug}` })),
        ],
      },
    ],
  };
}
