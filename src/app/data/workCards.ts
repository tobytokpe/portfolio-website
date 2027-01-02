import { CLIENT_ORDER, PRODUCT_CLIENT, SHOWCASE, type Skill, type WorkView, WORK_VIEWS } from './showcase';

export interface WorkCard {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageSrc?: string;
  imageWebm?: string;
  isProtected?: boolean;
  /** Every kind of work done for this client, each with its own page. */
  labels: Array<{ skill: Skill; slug: string }>;
}

export interface ProductProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageSrc?: string;
  imageWebm?: string;
  isProtected?: boolean;
}

const SKILL_ORDER: Skill[] = ['product', 'website', 'brand'];

/**
 * The cards for one view of the Work area. A skill view shows every project of that kind. "All work" shows one card
 * per client (their product first, then website, then brand), labelled with everything done for them.
 */
export function workCards(view: WorkView, products: ProductProject[]): WorkCard[] {
  const entries = [
    ...products.map((p) => ({ ...p, skill: 'product' as Skill, client: PRODUCT_CLIENT[p.id] ?? p.id })),
    ...SHOWCASE.map((p) => ({ id: p.id, slug: p.slug, title: p.title, description: p.description, imageSrc: p.cover, skill: p.skill as Skill, client: p.client })),
  ];
  const card = ({ skill, client, ...rest }: (typeof entries)[number], labels: WorkCard['labels']): WorkCard => ({ ...rest, labels });

  const skill = WORK_VIEWS.find((v) => v.id === view)?.skill;
  if (skill) return entries.filter((e) => e.skill === skill).map((e) => card(e, [{ skill: e.skill, slug: e.slug }]));

  const place = (client: string) => {
    const i = CLIENT_ORDER.indexOf(client);
    return i < 0 ? CLIENT_ORDER.length : i;
  };
  return [...new Set(entries.map((e) => e.client))]
    .sort((a, b) => place(a) - place(b))
    .map((client) => {
      const own = entries.filter((e) => e.client === client).sort((a, b) => SKILL_ORDER.indexOf(a.skill) - SKILL_ORDER.indexOf(b.skill));
      return card(own[0], own.map((e) => ({ skill: e.skill, slug: e.slug })));
    });
}
