import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AskAiButton } from '../assistant/AskAiButton';
import { useAssistantPanel } from '../assistant/AssistantContext';
import { AboutIcon, ContactIcon, HomeIcon, LeadershipIcon, WorkIcon } from './NavIcons';

const ITEMS = [
  { id: 'hero', label: 'Home', detail: 'Back to the top', Icon: HomeIcon },
  { id: 'about', label: 'About', detail: 'Background, results and experience', Icon: AboutIcon },
  { id: 'work', label: 'Work', detail: 'Products, websites and brands', Icon: WorkIcon },
  { id: 'leadership', label: 'Talks and writing', detail: 'Talks, articles and teaching', Icon: LeadershipIcon },
  { id: 'contact', label: 'Contact', detail: 'Email, LinkedIn and CV', Icon: ContactIcon },
];

/** The section showing in the upper half of the phone homepage. Undefined on case study pages, which have none. */
function currentSection() {
  const line = window.innerHeight * 0.4;
  return ITEMS.filter(({ id }) => {
    const el = document.getElementById(`mobile-${id}`);
    return el && el.getBoundingClientRect().top <= line;
  }).pop()?.id;
}

/** Phone navigation: a small Menu button beside the AI orb, opening a labelled list of sections. */
export function MobileMenu({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | undefined>();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { open: searchOpen, setOpen: setSearchOpen } = useAssistantPanel();

  // Only one of the menu and the search card is open at a time.
  useEffect(() => {
    if (searchOpen) setOpen(false);
  }, [searchOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function toggle() {
    if (!open) {
      setCurrent(currentSection());
      setSearchOpen(false);
    }
    setOpen(!open);
  }

  return (
    <>
      {open && (
        <div
          data-menu-backdrop
          className="fixed inset-0 z-40 bg-gray-900/35 animate-in fade-in duration-200 motion-reduce:animate-none"
          onClick={() => setOpen(false)}
        />
      )}
      <nav aria-label="Main" className="fixed bottom-5 inset-x-4 z-50 flex justify-center pointer-events-none">
        <div
          data-app-nav
          className="pointer-events-auto flex items-center gap-1 bg-white rounded-2xl p-1.5 pr-3 shadow-[0px_8px_16px_rgba(0,0,0,0.14)]"
        >
          <button
            ref={buttonRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="flex items-center gap-2.5 h-11 px-3 rounded-lg text-sm font-medium text-gray-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#024493]"
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            {open ? 'Close' : 'Menu'}
          </button>
          <span className="h-6 w-px bg-gray-300 mr-2.5" aria-hidden="true" />
          <AskAiButton />
        </div>
        {open && (
          <ul
            id="mobile-menu"
            className="pointer-events-auto absolute bottom-[calc(100%+12px)] inset-x-0 mx-auto max-w-[448px] max-h-[calc(100dvh-110px)] overflow-y-auto bg-white rounded-2xl py-2 shadow-[0px_8px_16px_rgba(0,0,0,0.14)] animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
          >
            {ITEMS.map(({ id, label, detail, Icon }) => (
              <li key={id}>
                <a
                  href={`/#${id}`}
                  aria-current={current === id ? 'location' : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                    e.preventDefault();
                    setOpen(false);
                    onNavigate(id);
                  }}
                  className={`flex items-center gap-3.5 mx-2 px-3 py-2.5 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#024493] ${
                    current === id ? 'bg-gray-100' : 'hover:bg-gray-50 active:bg-gray-100'
                  }`}
                >
                  <span className="size-6 shrink-0" aria-hidden="true"><Icon size={24} /></span>
                  <span>
                    <span className="block text-[15px] leading-5 font-semibold text-gray-900">{label}</span>
                    <span className="block text-xs leading-[18px] text-gray-600">{detail}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </>
  );
}
