import type { Options, SearchOptions } from 'minisearch';
import { processTerm } from './normalise.js';

/** MiniSearch settings. The same object builds the index (scripts/build-search-index.ts) and loads it (browser and /api/ask). */
export const INDEX_OPTIONS: Options = {
  idField: 'id',
  fields: ['title', 'parent', 'keywords', 'text'],
  storeFields: [],
  extractField: (doc: any, field: string) => (field === 'keywords' ? (doc.keywords ?? []).join(' ') : doc[field] ?? ''),
  processTerm: (term: string) => processTerm(term) ?? null,
};

export const SEARCH_OPTIONS: SearchOptions = {
  boost: { title: 3, keywords: 2, parent: 1.5, text: 1 },
  prefix: (term: string) => term.length >= 3,
  fuzzy: (term: string) => (term.length >= 5 ? 0.2 : false),
  combineWith: 'OR',
  // A client's name alone ("qore") finds the full case study first; "qore website" still finds the website.
  boostDocument: (id: string) => (/-(website|brand)\//.test(id) ? 0.6 : 1),
};

/** Long sections are split so each search hit (and each chunk sent to Gemini) stays focused. */
export const MAX_DOC_WORDS = 350;

/**
 * Bump this when how answers are produced changes (the prompt, or what the model is given). It's mixed into the content
 * version, so answers saved under the old approach, in the server's store and in visitors' browsers, stop being served.
 * Without it, a question the old approach couldn't answer would keep failing for the 30 days it's saved.
 */
export const PIPELINE_VERSION = 'full-context-1';
