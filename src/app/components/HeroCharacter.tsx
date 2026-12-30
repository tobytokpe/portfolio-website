import { useEffect, useRef, useState } from 'react';
import surfWebm from '../../assets/hero/tobi-surf.webm';
import surfMov from '../../assets/hero/tobi-surf.mov?url';
import surfStill from '../../assets/hero/tobi-surf-still.png';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const LABEL = 'Illustration of Tobi surfing on a giant blue pencil';

// The transparent, looping hero character. People who ask for reduced motion get the still picture.
export function HeroCharacter({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(() => window.matchMedia(REDUCED_MOTION).matches);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION);
    const update = () => setStill(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Safari's autoplay check needs `muted` on the element itself (see AutoplayVideo).
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.setAttribute('muted', '');
    // Safari blocks autoplay in Low Power Mode: keep the poster up and start on the first tap or click.
    const onFirstTap = () => v.play().catch(() => {});
    v.play().catch(() => window.addEventListener('click', onFirstTap, { once: true }));
    return () => window.removeEventListener('click', onFirstTap);
  }, [still]);

  if (still) return <img src={surfStill} alt={LABEL} className={className} />;

  return (
    <video
      ref={ref}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      poster={surfStill}
      role="img"
      aria-label={LABEL}
      className={`hero-character ${className ?? ''}`}
    >
      {/* Order matters: Safari plays WebM without its transparency, so it gets HEVC first. Other browsers skip QuickTime. */}
      <source src={surfMov} type='video/quicktime; codecs="hvc1"' />
      <source src={surfWebm} type="video/webm" />
    </video>
  );
}
