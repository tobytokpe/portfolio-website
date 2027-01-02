import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import imgProfile from '../../imports/Frame1618869041/f3f35b7a6790541de22042d57017d5ec284cae1b.png';
import { NavPopup } from './NavPopup';
import { HomeIcon, LeadershipIcon, WorkIcon, AboutIcon, ContactIcon } from './NavIcons';
import { MobileMenu } from './MobileMenu';
import { AskAiButton } from '../assistant/AskAiButton';

interface NavItem {
  id: string;
  title: string;
  slug?: string;
}

interface NavigationProps {
  sections: { id: string; name: string }[];
  onNavigate: (id: string) => void;
  onZoomToFit: () => void;
  onReset: () => void;
  currentZoom: number;
  projects: NavItem[];
  leadership: NavItem[];
  onProjectOpen: (id: string) => void;
  onLeadershipOpen: (id: string) => void;
  /** Case studies put their chapter controls at the end of the dock: this receives the place to draw them. */
  controlsRef?: (el: HTMLElement | null) => void;
}

const ICON_BUTTONS = [
  { id: 'hero',       label: 'Home',       popup: null        },
  { id: 'about',      label: 'About',      popup: null        },
  { id: 'work',       label: 'Work',       popup: 'work'      },
  { id: 'leadership', label: 'Talks and writing', popup: 'leadership'},
  { id: 'contact',    label: 'Contact',    popup: null        },
] as const;

const PHONE = '(max-width: 639px)';

function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia?.(PHONE).matches ?? false);
  useEffect(() => {
    const query = window.matchMedia?.(PHONE);
    if (!query) return;
    const update = () => setIsPhone(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return isPhone;
}

/** Phones get a labelled menu; wider screens get the icon dock. */
export function Navigation(props: NavigationProps) {
  return useIsPhone() ? <MobileMenu onNavigate={props.onNavigate} /> : <NavDock {...props} />;
}

function NavDock({
  onNavigate,
  projects,
  leadership,
  onProjectOpen,
  onLeadershipOpen,
  controlsRef,
}: NavigationProps) {
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [openPopup, setOpenPopup] = useState<'work' | 'leadership' | null>(null);

  function handleIconClick(id: string, popup: 'work' | 'leadership' | null) {
    if (popup) {
      setOpenPopup((prev) => (prev === popup ? null : popup));
    } else {
      setOpenPopup(null);
      onNavigate(id);
    }
  }

  return (
    <motion.div
      className="fixed bottom-5 left-0 right-0 z-50 flex justify-center pointer-events-none"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Wrapper gives the popup a reference width equal to the nav pill */}
      <div className="relative pointer-events-auto">

        {/* Work popup */}
        {openPopup === 'work' && (
          <NavPopup
            type="work"
            items={projects}
            onNavigateToSection={() => { onNavigate('work'); }}
            onItemClick={(id) => { onProjectOpen(id); }}
            onClose={() => setOpenPopup(null)}
          />
        )}

        {/* Leadership popup */}
        {openPopup === 'leadership' && (
          <NavPopup
            type="leadership"
            items={leadership}
            onNavigateToSection={() => { onNavigate('leadership'); }}
            onItemClick={(id) => { onLeadershipOpen(id); }}
            onClose={() => setOpenPopup(null)}
          />
        )}

        {/* Nav pill */}
        <div data-app-nav className="bg-white flex gap-[16px] sm:gap-[24px] items-center px-4 py-3 sm:px-[20px] sm:py-[16px] rounded-[16px] drop-shadow-[0px_8px_16px_rgba(0,0,0,0.14)] max-w-[calc(100vw-24px)]">
          {/* Profile block */}
          <div className="flex gap-0 sm:gap-[16px] items-center shrink-0">
            <div className="relative rounded-full shrink-0 size-[38px]">
              <img
                alt="Profile Avatar"
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-full size-full"
                src={imgProfile}
              />
            </div>
            <div className={`${controlsRef ? 'hidden' : 'hidden sm:flex'} bg-white items-center justify-center pl-[6px] pr-[8px] py-[3px] rounded-[8px] shrink-0 border border-gray-200`}>
              <div className="flex gap-[4px] items-center">
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <circle cx="3" cy="3" r="3" fill="#12B76A" />
                </svg>
                <p className="leading-[18px] text-gray-900 text-[12px] text-center whitespace-nowrap">
                  Portfolio
                </p>
              </div>
            </div>
          </div>

          {/* Vertical divider */}
          <div className="flex h-[32px] items-center justify-center shrink-0 w-0">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[32px]">
                <div className="absolute inset-[-2px_0_0_0]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 32 2">
                    <line stroke="#C1C1C1" strokeWidth="2" x2="32" y1="1" y2="1" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Icon buttons */}
          {ICON_BUTTONS.map((icon) => {
            const isActive = openPopup === icon.popup && icon.popup !== null;
            const href = icon.popup ? '#' : `/#${icon.id}`;

            return (
              <div key={icon.id} className="relative flex items-center">
                <a
                  href={href}
                  aria-label={icon.label}
                  aria-expanded={icon.popup ? isActive : undefined}
                  onClick={(e) => {
                    if (!icon.popup && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                    }
                    handleIconClick(icon.id, icon.popup);
                  }}
                  onMouseEnter={() => setHoveredIcon(icon.id)}
                  onMouseLeave={() => setHoveredIcon(null)}
                  className={`relative flex items-center justify-center shrink-0 size-[24px] rounded-md transition-all duration-150 ${
                    isActive ? 'bg-gray-100' : 'hover:bg-gray-100 active:bg-gray-200'
                  }`}
                >
                  {icon.id === 'hero' ? <HomeIcon size={24} /> :
                   icon.id === 'about' ? <AboutIcon size={24} /> :
                   icon.id === 'work' ? <WorkIcon size={24} /> :
                   icon.id === 'leadership' ? <LeadershipIcon size={24} /> :
                   <ContactIcon size={24} />}
                </a>
                {hoveredIcon === icon.id && !isActive && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+8px)] bg-gray-800 text-white px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap pointer-events-none z-10">
                    {icon.label}
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-gray-800 rotate-45" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Search: the Bespoka assistant orb, no label */}
          <AskAiButton />

          {controlsRef && <div ref={controlsRef} className="cc-bar" role="group" aria-label="Case study" />}
        </div>
      </div>
    </motion.div>
  );
}
