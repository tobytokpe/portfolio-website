import { describe, it, expect } from 'vitest';
import { canonicalQuery, looksLikeQuestion, stem, answerKey, expandQuery } from '../normalise';
import { needsAi } from '../answerGate';
import { matchPrewritten } from '../prewritten';
import { buildDocs, validateDocs } from '../buildDocs';
import { search, findPrewritten } from '../engine';
import { PREWRITTEN_ANSWERS, STARTER_CHIPS } from '../../data/prewrittenAnswers';
import { CASE_STUDIES } from '../../data/caseStudies';
import { PROJECTS, HIDDEN_PROJECTS } from '../../data/site';
import { SOURCES, LIVE_SLUGS } from '../sources';

const sources = SOURCES;

describe('normalise', () => {
  it('gives paraphrases the same cache identity', () => {
    expect(canonicalQuery("What's Tobi's design-system experience?")).toBe(canonicalQuery('design system experience'));
    expect(canonicalQuery('How do I EMAIL him')).toBe(canonicalQuery('contact'));
    expect(canonicalQuery('resume')).toBe(canonicalQuery('CV'));
  });

  it('builds the same key for the same question in any form', async () => {
    expect(await answerKey('Banking work?', 'v1')).toBe(await answerKey('banking work', 'v1'));
    expect(await answerKey('banking work', 'v1')).not.toBe(await answerKey('banking work', 'v2'));
  });

  it('stems lightly', () => {
    expect(stem('systems')).toBe('system');
    expect(stem('designing')).toBe('design');
    expect(stem('companies')).toBe('company');
    expect(stem('process')).toBe('process');
  });

  it('spots questions', () => {
    expect(looksLikeQuestion('How did he reduce drop-off at Moore')).toBe(true);
    expect(looksLikeQuestion('qore')).toBe(false);
    expect(looksLikeQuestion('design tokens?')).toBe(true);
  });

  it('expands synonyms', () => {
    expect(expandQuery('hire').split(' ')).toContain('contact');
  });
});

describe('needs-AI gate', () => {
  it('keeps lookups local', () => {
    expect(needsAi('qore', 5)).toBe('results');
    expect(needsAi('design tokens', 5)).toBe('results');
    expect(needsAi('hi', 5)).toBe('results');
  });
  it('sends real questions on', () => {
    expect(needsAi('How did Tobi reduce onboarding drop-off at Moore?', 5)).toBe('ask');
  });
  it('never asks with nothing to ground it', () => {
    expect(needsAi('What is the airspeed of a swallow?', 0)).toBe('results');
  });
});

describe('prewritten answers', () => {
  it('every chip points at an answer', () => {
    for (const chip of STARTER_CHIPS) expect(PREWRITTEN_ANSWERS.some((a) => a.id === chip.answerId)).toBe(true);
  });

  it('each stored question finds its own answer', () => {
    for (const a of PREWRITTEN_ANSWERS) {
      for (const q of a.questions) {
        const hit = matchPrewritten(q, PREWRITTEN_ANSWERS);
        if (hit) expect([a.id, q]).toEqual([hit.id, q]);
      }
    }
  });

  it('matches everyday phrasings', () => {
    expect(findPrewritten('Who is Tobi?')?.id).toBe('pa/who');
    expect(findPrewritten('how can I contact him')?.id).toBe('pa/contact');
    expect(findPrewritten('banking experience')?.id).toBe('pa/fintech');
    expect(findPrewritten('What is Hydra?')?.id).toBe('pa/hydra');
  });

  it('answers leadership-style questions from the leadership answer', () => {
    for (const q of ["what is Tobi's leadership style", 'How does he lead a team?', 'what is his management style', 'How does he manage a team']) {
      expect(findPrewritten(q)?.id, q).toBe('pa/leadership');
    }
  });

  it('lets specific questions fall through', () => {
    expect(findPrewritten('How did he reduce onboarding drop-off at Moore?')).toBeNull();
    expect(findPrewritten('what colours did the UNDP app use for Benue')).toBeNull();
  });

  it('stays within 80 words', () => {
    for (const a of PREWRITTEN_ANSWERS) expect(a.answer.split(/\s+/).length, a.id).toBeLessThanOrEqual(80);
  });
});

describe('finding leadership evidence', () => {
  it('treats leadership, lead and led as the same idea', () => {
    expect(expandQuery('leadership').split(' ')).toEqual(expect.arrayContaining(['lead', 'led', 'head']));
  });

  it('surfaces the CV roles and summary for a leadership question', () => {
    const top = search("what is Tobi's leadership style").slice(0, 4).map((r) => r.id);
    expect(top).toContain('cv/role-cvspan');
    expect(top).toContain('cv/summary');
  });

  it('does not treat "manage" as leadership, which would pull in product copy', () => {
    expect(expandQuery('leadership')).not.toContain('manage');
  });
});

describe('index content', () => {
  const docs = buildDocs(sources);

  it('is valid: unique ids, real links, known slugs', () => {
    expect(() => validateDocs(docs, PREWRITTEN_ANSWERS, LIVE_SLUGS)).not.toThrow();
  });

  it('covers every public case study section with its stable id', () => {
    for (const p of PROJECTS.filter((x) => !x.external && !HIDDEN_PROJECTS.includes(x.id))) {
      for (const s of CASE_STUDIES[p.id].sections) expect(docs.some((d) => d.id === s.id)).toBe(true);
    }
  });

  it('never indexes hidden case studies', () => {
    expect(docs.some((d) => d.id.startsWith('strata/') || /strata/i.test(d.text))).toBe(false);
  });

  it('only uses card text for password-protected case studies', () => {
    for (const p of PROJECTS.filter((x) => (CASE_STUDIES as any)[x.id]?.passwordHash && !HIDDEN_PROJECTS.includes(x.id))) {
      const own = docs.filter((d) => d.id.startsWith(`${p.searchKey}/`));
      expect(own.map((d) => d.id)).toEqual([`${p.searchKey}/overview`]);
      const cs = (CASE_STUDIES as any)[p.id];
      for (const secret of [cs.problem, cs.solution, ...Object.values(cs.metadata ?? {})].filter(Boolean)) {
        expect(own[0].text).not.toContain(String(secret));
      }
    }
  });

  it('keeps personal phone and email out of the CV text', () => {
    const all = docs.map((d) => d.text).join(' ');
    expect(all).not.toMatch(/\+44|7873|gmail/);
  });

  it('rejects duplicates and broken links', () => {
    expect(() => validateDocs([...docs, docs[0]], [], LIVE_SLUGS)).toThrow(/Duplicate/);
    expect(() => validateDocs(docs, [{ id: 'x', links: ['nope/missing'] }], LIVE_SLUGS)).toThrow(/missing id/);
  });
});

describe('live search', () => {
  const top = (q: string) => search(q)[0]?.id;
  it('finds things by name', () => {
    expect(top('qore')).toMatch(/^qore\//);
    expect(top('global talent')).toBe('leadership/recognition');
    expect(top('bespoka')).toMatch(/^bespoka\//);
    expect(search('education').some((r) => r.id === 'cv/education')).toBe(true);
    expect(top('linkedin')).toBe('contact/linkedin');
    expect(top('panic button')).toBe('undp/panic-button');
  });
  it('tells a client\'s case study, website and brand apart', () => {
    expect(top('moore')).toMatch(/^moore\//);
    expect(top('moore website')).toBe('moore-website/overview');
    expect(top('korrency brand')).toBe('korrency-brand/overview');
    expect(top('terraops')).toBe('terraops-brand/overview');
    expect(findPrewritten('website design')?.id).toBe('pa/websites');
    expect(findPrewritten('branding')?.id).toBe('pa/brands');
  });
  it('handles typos and partial words', () => {
    expect(top('mamvst')).toMatch(/^mamvest\//);
    expect(search('onboard').some((r) => r.id === 'moore/onboarding')).toBe(true);
  });
  it('returns nothing for empty queries', () => {
    expect(search('the')).toEqual([]);
  });
});
