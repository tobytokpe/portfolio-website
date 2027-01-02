import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HIDDEN_PROJECTS, PROJECTS } from '../site';
import { CLIENT_ORDER, PRODUCT_CLIENT, SHOWCASE, viewByPath } from '../showcase';
import { workCards } from '../workCards';

const products = PROJECTS.filter((p) => !HIDDEN_PROJECTS.includes(p.id));

describe('Work views', () => {
  it('only shows website projects under Websites, and only brands under Brands', () => {
    for (const [view, skill] of [['products', 'product'], ['websites', 'website'], ['brands', 'brand']] as const) {
      const cards = workCards(view, products);
      expect(cards.length).toBeGreaterThan(0);
      for (const c of cards) expect(c.labels.map((l) => l.skill)).toEqual([skill]);
    }
  });

  it('shows one card per client under All work, and every project is reachable from a label', () => {
    const cards = workCards('all', products);
    const slugs = cards.flatMap((c) => c.labels.map((l) => l.slug)).sort();
    expect(slugs).toEqual([...products, ...SHOWCASE].map((p) => p.slug).sort());
    expect(cards.find((c) => c.slug === 'Moore')?.labels.map((l) => l.skill)).toEqual(['product', 'website', 'brand']);
  });

  it('knows its addresses', () => {
    expect(viewByPath('/websites')?.id).toBe('websites');
    expect(viewByPath('/websites/')?.id).toBe('websites');
    expect(viewByPath('/')).toBeUndefined();
  });
});

describe('website and brand projects', () => {
  it('have unique slugs, a place in the order and pictures that exist', () => {
    const slugs = [...PROJECTS, ...SHOWCASE].map((p) => p.slug.toLowerCase());
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of [...SHOWCASE.map((p) => p.client), ...PROJECTS.map((p) => PRODUCT_CLIENT[p.id])]) expect(CLIENT_ORDER).toContain(c);
    for (const p of SHOWCASE) {
      for (const src of [p.cover, ...p.images.map((i) => i.src), ...(p.phone ? [p.phone.src] : [])]) expect(existsSync(`public${src}`), src).toBe(true);
    }
  });
});
