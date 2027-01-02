import { useEffect, useMemo, useState } from 'react';
import { useProtectedSections } from '../components/PasswordGate';
import { buildTour } from './buildFrames';
import { CaseCanvas } from './CaseCanvas';
import { CaseCards } from './CaseCards';
import type { CaseProject } from './FrameContent';
import '../../styles/case.css';

/** Room for a frame at a readable size: desktops and tablets held sideways. Everything else scrolls. */
const CANVAS = '(min-width: 1024px) and (min-height: 560px) and (orientation: landscape)';

export function useCaseCanvas() {
  const [canvas, setCanvas] = useState(() => window.matchMedia(CANVAS).matches);
  useEffect(() => {
    const query = window.matchMedia(CANVAS);
    const update = () => setCanvas(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return canvas;
}

interface CaseStudyProps {
  project: CaseProject;
  data: any;
  prev: CaseProject;
  next: CaseProject;
  canvas: boolean;
  onHome: () => void;
  homeLabel?: string;
  onOpen: (slug: string) => void;
  controls?: HTMLElement | null;
}

export function CaseStudy({ canvas, ...props }: CaseStudyProps) {
  const { data, project } = props;
  const { sections, unlock } = useProtectedSections({
    storageKey: project.slug,
    passwordHash: data.passwordHash,
    encryptedId: data.encrypted,
    sections: data.sections,
  });
  const tour = useMemo(() => buildTour(sections), [sections]);
  const View = canvas ? CaseCanvas : CaseCards;
  return <View {...props} {...tour} onUnlock={unlock} />;
}
