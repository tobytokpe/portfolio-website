import { useRef } from 'react';
import { ChevronUp } from 'lucide-react';

interface ChapterButtonProps {
  title: string;
  chapters: Array<{ name: string }>;
  current: number;
  onPick: (chapter: number) => void;
  children: React.ReactNode;
}

/** The "where am I" button and the list it opens: a sheet from the bottom on phones, a card above the button on the canvas. */
export function ChapterButton({ title, chapters, current, onPick, children }: ChapterButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="ch-open" aria-haspopup="dialog" onClick={(e) => {
        // On the canvas the list opens above its button, wherever the dock has put it.
        dialog.current?.style.setProperty('--at', `${e.currentTarget.getBoundingClientRect().left}px`);
        dialog.current?.showModal();
      }}>
        <span>{children}</span>
        <ChevronUp size={16} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="ch-list" aria-label={`Chapters: ${title}`} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div>
          <header>
            <h2>Chapters</h2>
            <button type="button" onClick={() => dialog.current?.close()}>Close</button>
          </header>
          <ol>
            {chapters.map((c, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-current={i === current ? 'step' : undefined}
                  onClick={() => {
                    dialog.current?.close();
                    onPick(i);
                  }}
                >
                  <b>{i + 1}</b>{c.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}
