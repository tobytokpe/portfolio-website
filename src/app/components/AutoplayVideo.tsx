import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../search/highlight';

interface AutoplayVideoProps {
  src: string;
  webm?: string;
  className?: string;
  label?: string;
  /** Always show play controls. */
  controls?: boolean;
}

// Muted looping video that plays only while it's on screen. Sets `muted` on the element itself (React only sets the
// property, which Safari's autoplay check can miss). People who prefer less motion get controls instead.
export function AutoplayVideo({ src, webm, className, label, controls }: AutoplayVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = prefersReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.setAttribute('muted', '');
    if (still) return;
    let visible = false;
    const sync = () => {
      if (visible) v.play().catch(() => {});
      else v.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.2 });
    observer.observe(v);
    v.addEventListener('canplay', sync, { once: true });
    return () => {
      observer.disconnect();
      v.removeEventListener('canplay', sync);
    };
  }, [src, webm, still]);

  return (
    <video ref={ref} loop muted playsInline controls={still || controls} preload="metadata" aria-label={label} className={className}>
      {webm && <source src={webm} type="video/webm" />}
      <source src={src} type="video/mp4" />
    </video>
  );
}
