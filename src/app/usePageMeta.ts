import { useEffect } from 'react';

export const SITE_TITLE = 'Tobi Olowu — Product Design Lead';

/** Sets the tab title and description while a page is showing, and puts the originals back after. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    if (!title) return;
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    const before = meta?.getAttribute('content') ?? '';
    if (meta && description) meta.setAttribute('content', description);
    return () => {
      document.title = SITE_TITLE;
      meta?.setAttribute('content', before);
    };
  }, [title, description]);
}
