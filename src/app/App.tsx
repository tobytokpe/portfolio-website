import { useState, useRef, useCallback, useEffect, lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import { Routes, Route, useNavigate, useParams, useLocation } from 'react-router';
import { CASE_STUDIES } from './data/caseStudies';
import {
  PROJECTS as SITE_PROJECTS,
  HIDDEN_PROJECTS,
  LEADERSHIP as SITE_LEADERSHIP,
  HERO_TAGLINE,
  HERO_HEADLINE,
  HERO_INTRO,
  CONTACT,
  CONTACT_INTRO,
} from './data/site';
import { AssistantProvider, useAssistantPanel, useJumpHandler } from './assistant/AssistantContext';
import { findAnchor, highlight, prefersReducedMotion, scrollToAndHighlight } from './search/highlight';
import type { FrameId } from './search/types';
import { Navigation } from './components/Navigation';
import { MiniMap } from './components/MiniMap';
import { Frame } from './components/Frame';
import { ProjectGrid } from './components/ProjectGrid';
import { LeadershipGrid } from './components/LeadershipGrid';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { MobileView } from './components/MobileView';
import { Mail, Linkedin, Copy, Check, Download } from 'lucide-react';
import { InteractiveGridBackground } from './components/ui/InteractiveGridBackground';
import { AboutContent, RESUME_URL } from './components/AboutContent';
import { AchievementBadges } from './components/AchievementBadges';
import { MaybePasswordGate } from './components/PasswordGate';
import { CaseGraphic } from './components/CaseGraphic';
import { AutoplayVideo } from './components/AutoplayVideo';

// Project images
import projectImg1 from 'figma:asset/947a82d5fe77e989a24f0980b7accca6b672e014.png';
import projectImg2 from 'figma:asset/23219589c1a205fe377485579956acafd1b4f098.png';
import projectImg3 from '../assets/case-studies/project3/mamvest-hero-alt.png';
import projectImg4 from 'figma:asset/7c865e05aec58c76ad849b692223a5fffeb0112c.png';
import projectImg5 from 'figma:asset/a398778366b9324607d700ade24de8649ef3b369.png';
import projectImg6 from 'figma:asset/3a62c1028d5d7219af66d2a4a1509be1fea7b2a7.png';
import projectImg9 from '../assets/case-studies/project9/platform-hero.mp4';
import projectImg9Webm from '../assets/case-studies/project9/platform-hero.webm';
import projectImg10 from '../assets/case-studies/project10/strata-hero.png';
import projectImg8 from '../assets/case-studies/project8/lens-hero.mp4';
import projectImg8Webm from '../assets/case-studies/project8/lens-hero.webm';
import projectImg7 from '../assets/case-studies/project6/bespoka-cover.mp4';
import projectImg7Webm from '../assets/case-studies/project6/bespoka-cover.webm';

// Leadership images
import leadershipImg1 from 'figma:asset/c155cac86dd8ff90a2a85cab8016320721e754d1.png';
import leadershipImg2 from 'figma:asset/6c98f53f14f7bc06842b81eed62509f82d3eb07f.png';
import leadershipImg3 from 'figma:asset/ee3c15704633974bba90f26e3e6336a63e8d0d1e.png';
import leadershipImg4 from 'figma:asset/e1e3356660b323b0ab3e389e8d0faa92aa74992b.png';
import leadershipImg5 from 'figma:asset/30b8b64f96a5c24586ebb4bfd106e35cb3241c25.png';
import leadershipImg6 from 'figma:asset/b1106f77731fd77fc20c20de852879d67213bf40.png';

// Hero image
import tobiGif from '../assets/Tobi video.gif';

// Stickers
import starSticker from '../assets/stickers/star.png';
import plus1Sticker from '../assets/stickers/plus1.png';
import { Sticker } from './components/Sticker';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const FRICTION = 0.92;
const VELOCITY_THRESHOLD = 0.1;

const CANVAS_WIDTH = 8000;
const CANVAS_HEIGHT = 2200;

// Case study and leadership copy lives in data/site.ts (the search index reads it too); images are attached here.
const PROJECT_MEDIA: Record<string, { imageSrc: string; imageWebm?: string }> = {
  project8: { imageSrc: projectImg8, imageWebm: projectImg8Webm },
  project9: { imageSrc: projectImg9, imageWebm: projectImg9Webm },
  project10: { imageSrc: projectImg10 },
  project1: { imageSrc: projectImg1 },
  project2: { imageSrc: projectImg2 },
  project3: { imageSrc: projectImg3 },
  project4: { imageSrc: projectImg4 },
  project5: { imageSrc: projectImg5 },
  project7: { imageSrc: projectImg7, imageWebm: projectImg7Webm },
  project6: { imageSrc: projectImg6 },
};
const PROJECTS_BASE = SITE_PROJECTS.map((p) => ({ ...p, ...PROJECT_MEDIA[p.id] }));
// Case studies hidden until they're finished (HIDDEN_PROJECTS in data/site.ts)
const PROJECTS = PROJECTS_BASE.filter((p) => !HIDDEN_PROJECTS.includes(p.id)).map((p) => ({ ...p, isProtected: !!(CASE_STUDIES as any)[p.id]?.passwordHash }));

const LEADERSHIP_IMAGES: Record<string, string> = {
  leader1: leadershipImg1,
  leader2: leadershipImg2,
  leader3: leadershipImg3,
  leader4: leadershipImg4,
  leader5: leadershipImg5,
  leader6: leadershipImg6,
};
const LEADERSHIP = SITE_LEADERSHIP.map((l) => ({ ...l, imageSrc: LEADERSHIP_IMAGES[l.id] }));

// The search card is only downloaded the first time someone opens it.
const SearchPanel = lazy(() => import('./assistant/SearchPanel'));

const FRAMES: Record<FrameId, { x: number; y: number; width: number; height: number }> = {
  hero: { x: 50, y: 200, width: 800, height: 580 },
  about: { x: 950, y: 200, width: 800, height: 900 },
  work: { x: 1850, y: 200, width: 800, height: 1600 },
  leadership: { x: 2750, y: 200, width: 800, height: 1600 },
  contact: { x: 3650, y: 200, width: 800, height: 560 },
};
const FRAME_IDS = Object.keys(FRAMES) as FrameId[];
const NAV_SCALE = 1.56;

/** "#about/experience" -> frame "about", anchor "about/experience". Anchors always start with their frame. */
function parseCanvasHash(hash: string): { frame: FrameId; anchor?: string } | null {
  const raw = decodeURIComponent(hash.replace(/^#/, ''));
  const frame = raw.split('/')[0] as FrameId;
  if (!FRAME_IDS.includes(frame)) return null;
  return { frame, anchor: raw.includes('/') ? raw : undefined };
}

/** The part of the canvas the search card doesn't cover: its horizontal centre and width. */
function visibleArea(): { centerX: number; width: number } {
  const panel = document.querySelector('[data-search-panel]')?.getBoundingClientRect();
  if (!panel || window.innerWidth < 768 || panel.left < window.innerWidth / 2) return { centerX: window.innerWidth / 2, width: window.innerWidth };
  const width = Math.max(panel.left, 0);
  return { centerX: width / 2, width };
}

const WORK_FRAME_MIN_HEIGHT = 1600;

function FigmaCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  // Search jumps glide; dragging and wheel stay instant.
  const [gliding, setGliding] = useState(false);
  const glideTimer = useRef<number | null>(null);

  // These frames size themselves to their content instead of a fixed height,
  // so adding/removing cards or copy never clips the frame again.
  const workContentRef = useRef<HTMLDivElement>(null);
  const [workFrameHeight, setWorkFrameHeight] = useState(WORK_FRAME_MIN_HEIGHT);
  const aboutContentRef = useRef<HTMLDivElement>(null);
  const [aboutFrameHeight, setAboutFrameHeight] = useState(WORK_FRAME_MIN_HEIGHT);
  const leadershipContentRef = useRef<HTMLDivElement>(null);
  const [leadershipFrameHeight, setLeadershipFrameHeight] = useState(WORK_FRAME_MIN_HEIGHT);

  useEffect(() => {
    const targets: [React.RefObject<HTMLDivElement>, (h: number) => void][] = [
      [workContentRef, setWorkFrameHeight],
      [aboutContentRef, setAboutFrameHeight],
      [leadershipContentRef, setLeadershipFrameHeight],
    ];

    const observers = targets.map(([ref, setHeight]) => {
      const el = ref.current;
      if (!el) return null;

      const update = () => setHeight(Math.max(el.scrollHeight, WORK_FRAME_MIN_HEIGHT));
      update();

      const observer = new ResizeObserver(update);
      observer.observe(el);
      return observer;
    });

    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  // Email copy state
  const [emailCopied, setEmailCopied] = useState(false);
  const [hoveredCopyButton, setHoveredCopyButton] = useState(false);
  
  // Calculate initial transform to match hero navigation
  const getInitialTransform = () => {
    const frame = { x: 50, y: 200, width: 800, height: 580 };
    const frameCenterX = frame.x + frame.width / 2;
    const frameCenterY = frame.y + frame.height / 2;
    const viewportCenterX = typeof window !== 'undefined' ? window.innerWidth / 2 : 960;
    const viewportCenterY = typeof window !== 'undefined' ? window.innerHeight / 2 : 540;
    const scale = 1.56;
    const x = viewportCenterX - frameCenterX * scale;
    const y = viewportCenterY - frameCenterY * scale;
    return { x, y, scale };
  };
  
  const [transform, setTransform] = useState(getInitialTransform());
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const lastPos = useRef({ x: 0, y: 0, time: 0 });
  const animationFrame = useRef<number | null>(null);

  // Inertial scrolling
  useEffect(() => {
    if (isDragging || (velocity.x === 0 && velocity.y === 0)) return;

    const animate = () => {
      setVelocity((vel) => {
        const newVelX = vel.x * FRICTION;
        const newVelY = vel.y * FRICTION;

        if (Math.abs(newVelX) < VELOCITY_THRESHOLD && Math.abs(newVelY) < VELOCITY_THRESHOLD) {
          return { x: 0, y: 0 };
        }

        setTransform((t) => ({
          ...t,
          x: t.x + newVelX,
          y: t.y + newVelY,
        }));

        return { x: newVelX, y: newVelY };
      });

      animationFrame.current = requestAnimationFrame(animate);
    };

    animationFrame.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [velocity.x, velocity.y, isDragging]);

  // Handle wheel zoom and pan
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();

    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const delta = -e.deltaY * 0.005;
      const newScale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, transform.scale * (1 + delta)));

      // Cursor-centered zoom
      const scaleFactor = newScale / transform.scale;
      const newX = mouseX - scaleFactor * (mouseX - transform.x);
      const newY = mouseY - scaleFactor * (mouseY - transform.y);

      setTransform({
        x: newX,
        y: newY,
        scale: newScale,
      });
    } else {
      // Pan with trackpad
      setTransform((t) => ({
        ...t,
        x: t.x - e.deltaX,
        y: t.y - e.deltaY,
      }));
    }
  }, [transform]);

  // Attach wheel listener
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [handleWheel]);

  // Handle drag start
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    lastPos.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    setVelocity({ x: 0, y: 0 });
    document.body.style.cursor = 'grabbing';
  };

  // Handle drag move
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;

    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;

    setTransform((t) => ({
      ...t,
      x: newX,
      y: newY,
    }));

    const now = Date.now();
    const dt = now - lastPos.current.time;
    if (dt > 0) {
      const vx = (e.clientX - lastPos.current.x) / dt * 16;
      const vy = (e.clientY - lastPos.current.y) / dt * 16;
      setVelocity({ x: vx, y: vy });
    }

    lastPos.current = { x: e.clientX, y: e.clientY, time: now };
  }, [isDragging, dragStart]);

  // Handle drag end
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    document.body.style.cursor = '';
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Disable scrolling
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const transformRef = useRef(transform);
  transformRef.current = transform;

  const glide = useCallback(() => {
    if (prefersReducedMotion()) return;
    setGliding(true);
    if (glideTimer.current) window.clearTimeout(glideTimer.current);
    glideTimer.current = window.setTimeout(() => setGliding(false), 650);
  }, []);

  // Navigation handlers. With an anchor (from search), centre that block instead of the frame and highlight it.
  const handleNavigate = useCallback((id: string, anchor?: string, animate = false) => {
    // Stop any velocity
    setVelocity({ x: 0, y: 0 });

    const frame = FRAMES[id as FrameId];
    if (!frame) return;
    // A search jump fits the frame into the space beside the search card (zooming out a little if needed).
    const area = animate ? visibleArea() : { centerX: window.innerWidth / 2, width: window.innerWidth };
    const scale = animate ? Math.max(MIN_ZOOM, Math.min(NAV_SCALE, (area.width - 48) / frame.width)) : NAV_SCALE;
    const viewportCenterX = area.centerX;
    const viewportCenterY = window.innerHeight / 2;
    const frameCenterX = frame.x + frame.width / 2;
    const x = viewportCenterX - frameCenterX * scale;
    if (animate) glide();

    const content = contentRef.current;
    const el = anchor && content ? findAnchor(anchor, content) : null;
    if (el && content) {
      const current = transformRef.current.scale;
      const base = content.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const top = (box.top - base.top) / current;
      const height = Math.min(box.height / current, (window.innerHeight * 0.6) / scale);
      setTransform({ x, y: viewportCenterY - (top + height / 2) * scale, scale });
      window.setTimeout(() => highlight(el), animate && !prefersReducedMotion() ? 650 : 50);
      return;
    }

    if (id === 'about' || id === 'work' || id === 'leadership') {
      // For the about, work and leadership sections, align to top instead of centering
      const topPadding = 100; // pixels from top of viewport
      setTransform({ x, y: topPadding - frame.y * scale, scale });
    } else {
      // Center the frame in viewport (default behavior)
      const frameCenterY = frame.y + frame.height / 2;
      setTransform({ x, y: viewportCenterY - frameCenterY * scale, scale });
    }
  }, [glide]);

  // Handle hash changes on mount or location update: "#about" pans to a frame, "#about/experience" to a block in it.
  useEffect(() => {
    const parsed = parseCanvasHash(location.hash);
    if (!parsed) return;
    const timer = setTimeout(() => {
      handleNavigate(parsed.frame, parsed.anchor, Boolean(parsed.anchor));
    }, 100);
    return () => clearTimeout(timer);
  }, [location.hash, handleNavigate]);

  // Search jumps to canvas frames pan here instead of reloading the route.
  useJumpHandler((target) => {
    if (target.type !== 'frame') return false;
    handleNavigate(target.frame, target.anchor, true);
    return true;
  });

  const handleZoomToFit = useCallback(() => {
    setTransform({ x: -800, y: -50, scale: 0.5 });
  }, []);

  const handleReset = useCallback(() => {
    // Use same centering logic as navigation for Hero card
    const frame = { x: 50, y: 200, width: 800, height: 580 };
    const frameCenterX = frame.x + frame.width / 2;
    const frameCenterY = frame.y + frame.height / 2;
    const viewportCenterX = window.innerWidth / 2;
    const viewportCenterY = window.innerHeight / 2;
    const scale = 1.56;
    const x = viewportCenterX - frameCenterX * scale;
    const y = viewportCenterY - frameCenterY * scale;
    setTransform({ x, y, scale });
  }, []);

  const handleMinimapNavigate = useCallback((x: number, y: number) => {
    setTransform((t) => ({ ...t, x, y }));
  }, []);

  const sections = [
    { id: 'hero', name: 'Hero' },
    { id: 'about', name: 'About' },
    { id: 'work', name: 'Work' },
    { id: 'leadership', name: 'Leadership' },
    { id: 'contact', name: 'Contact' },
  ];

  return (
    <>
      <Navigation
        sections={sections}
        onNavigate={handleNavigate}
        onZoomToFit={handleZoomToFit}
        onReset={handleReset}
        currentZoom={transform.scale}
        projects={PROJECTS.map((p) => ({ id: p.id, title: p.title, slug: p.slug }))}
        leadership={LEADERSHIP.map((l) => ({ id: l.id, title: l.title }))}
        onProjectOpen={(id) => {
          if (id === 'project6') {
            window.open('https://www.signaturebankng.com/', '_blank');
          } else {
            const project = PROJECTS.find((p) => p.id === id);
            if (project) {
              navigate(`/works/${project.slug}`);
            }
          }
        }}
        onLeadershipOpen={(id) => {
          const leader = LEADERSHIP.find(l => l.id === id);
          if (leader) window.open(leader.iframeUrl, '_blank');
        }}
      />

      <div
        ref={canvasRef}
        className="fixed inset-0 overflow-hidden bg-transparent"
        onMouseDown={handleMouseDown}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <InteractiveGridBackground
          transform={transform}
          cards={[
            { x: 50, y: 200, width: 800, height: 580 },
            { x: 950, y: 200, width: 800, height: 900 },
            { x: 1850, y: 200, width: 800, height: 1600 },
            { x: 2750, y: 200, width: 800, height: 1600 },
            { x: 3650, y: 200, width: 800, height: 560 },
          ]}
        />

        {/* Canvas content */}
        <motion.div
          animate={{
            x: transform.x,
            y: transform.y,
            scale: transform.scale,
          }}
          transition={gliding ? { type: 'tween', duration: 0.6, ease: 'easeInOut' } : { type: 'tween', duration: 0, ease: 'linear' }}
          style={{
            transformOrigin: '0 0',
          }}
          ref={contentRef}
          className="absolute"
        >
          {/* Hero Frame */}
          <Frame
            id="hero"
            title="Hero"
            x={50}
            y={200}
            width={800}
            height={580}
          >
            <div className="h-full flex items-center justify-between px-12 gap-8 relative">
              {/* Text on the left */}
              <div className="flex-1">
                <motion.p
                  className="text-xs font-bold text-gray-500 mb-4 uppercase tracking-widest"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >{HERO_TAGLINE}</motion.p>

                <motion.h1
                  className="font-bold text-gray-900 mb-5 text-[48px] leading-[1.05] tracking-tight"
                  style={{ fontFamily: 'Syne, sans-serif' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >{HERO_HEADLINE}</motion.h1>

                <motion.p
                  className="text-gray-500 max-w-md font-[Architects_Daughter]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >{HERO_INTRO}</motion.p>

                <motion.a
                  href={RESUME_URL}
                  download
                  className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 border border-gray-900 text-gray-900 rounded-lg hover:bg-gray-900 hover:text-white transition-colors text-sm font-medium"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <Download size={16} />
                  Download CV
                </motion.a>
              </div>

              {/* Image on the right */}
              <motion.div
                className="w-[280px] h-[280px] overflow-hidden flex-shrink-0 relative"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
              >
                <img
                  src={tobiGif}
                  alt="Tobi Olowu"
                  className="w-full h-full object-cover mix-blend-multiply"
                />
              </motion.div>

              {/* Interactive Stickers */}
              <Sticker
                src={starSticker}
                className="absolute w-[45px] h-[45px] right-[15px] bottom-[150px]"
                alt="Star sticker"
              />
              <Sticker
                src={plus1Sticker}
                className="absolute w-[45px] h-[45px] right-[10px] top-[140px]"
                alt="+1 sticker"
              />
            </div>
          </Frame>

          {/* About Frame */}
          <Frame
            id="about"
            title="About"
            x={950}
            y={200}
            width={800}
            height={aboutFrameHeight}
          >
            <div ref={aboutContentRef} className="w-full p-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Syne, sans-serif' }}>About Me</h2>
              <AboutContent />
            </div>
          </Frame>

          {/* Selected Work Frame */}
          <Frame
            id="work"
            title="Selected Work"
            x={1850}
            y={200}
            width={800}
            height={workFrameHeight}
          >
            <div ref={workContentRef} className="w-full p-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'Syne, sans-serif' }}>Selected Work</h2>
              <ProjectGrid
                projects={PROJECTS}
                onProjectClick={(projectId) => {
                  if (projectId === 'project6') {
                    window.open('https://www.signaturebankng.com/', '_blank');
                  } else {
                    const project = PROJECTS.find((p) => p.id === projectId);
                    if (project) {
                      navigate(`/works/${project.slug}`);
                    }
                  }
                }}
              />
            </div>
          </Frame>

          {/* Leadership Frame */}
          <Frame
            id="leadership"
            title="Leadership"
            x={2750}
            y={200}
            width={800}
            height={leadershipFrameHeight}
          >
            <div ref={leadershipContentRef} className="w-full p-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'Syne, sans-serif' }}>Leadership</h2>
              <LeadershipGrid
                leaders={LEADERSHIP}
                onLeadershipClick={(leadershipId) => {
                  const leader = LEADERSHIP.find(l => l.id === leadershipId);
                  if (leader) window.open(leader.iframeUrl, '_blank');
                }}
              />
              <div className="mt-12 pt-12 border-t border-gray-200" data-search-id="leadership/recognition">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Recognition</h3>
                <AchievementBadges />
              </div>
            </div>
          </Frame>

          {/* Contact Frame */}
          <Frame
            id="contact"
            title="Contact"
            x={3650}
            y={200}
            width={800}
            height={560}
          >
            <div className="h-full flex flex-col items-center justify-center p-12 text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Let's Connect</h2>
              <p className="text-gray-600 mb-8 max-w-sm">
                {CONTACT_INTRO}
              </p>
              <div className="space-y-3 w-full max-w-xs">
                <div className="flex gap-3">
                  <a
                    href={`mailto:${CONTACT.email}`}
                    data-search-id="contact/email"
                    className="flex-1 flex items-center justify-center gap-3 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <Mail size={20} />
                    <span>Email Me</span>
                  </a>
                  <div className="relative">
                    <button
                      onClick={() => {
                        // Fallback method for copying text (works without Clipboard API)
                        const textarea = document.createElement('textarea');
                        textarea.value = CONTACT.email;
                        textarea.style.position = 'fixed';
                        textarea.style.opacity = '0';
                        document.body.appendChild(textarea);
                        textarea.select();
                        try {
                          document.execCommand('copy');
                          setEmailCopied(true);
                          setTimeout(() => setEmailCopied(false), 2000);
                        } catch (err) {
                          console.error('Failed to copy email:', err);
                        }
                        document.body.removeChild(textarea);
                      }}
                      className="px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors flex items-center justify-center"
                      onMouseEnter={() => setHoveredCopyButton(true)}
                      onMouseLeave={() => setHoveredCopyButton(false)}
                    >
                      {emailCopied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
                    </button>
                    {hoveredCopyButton && !emailCopied && (
                      <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] bg-gray-800 text-white px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap pointer-events-none z-10">
                        Copy email
                        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-2 h-2 bg-gray-800 rotate-45" />
                      </div>
                    )}
                  </div>
                </div>
                <a
                  href={CONTACT.linkedin}
                  data-search-id="contact/linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                >
                  <Linkedin size={20} />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={RESUME_URL}
                  download
                  data-search-id="contact/cv"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                >
                  <Download size={20} />
                  <span>Download CV</span>
                </a>
                <div className="flex gap-3">
                  <a
                    href={CONTACT.webbie}
                    data-search-id="contact/webbie"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                  >
                    <svg width="20" height="20" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M30 0L40 9.99V40H30V0Z" fill="currentColor"/>
                      <path d="M0 30H40V40H10.01L0 30Z" fill="currentColor"/>
                      <path d="M20 20H30V30H20V20Z" fill="currentColor"/>
                      <path d="M10 0H20V10H10V0Z" fill="currentColor"/>
                      <path d="M0 10H10V20H0V10Z" fill="currentColor"/>
                    </svg>
                    <span>Webbie</span>
                  </a>
                  <a
                    href={CONTACT.behance}
                    data-search-id="contact/behance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                  >
                    {/* Behance icon */}
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6.938 4.503c.702 0 1.34.06 1.92.188.577.13 1.07.33 1.477.602.406.272.72.63.94 1.064.22.435.33.954.33 1.56 0 .666-.15 1.224-.46 1.67-.31.445-.757.81-1.34 1.088.81.232 1.415.642 1.816 1.23.4.587.6 1.296.6 2.127 0 .666-.13 1.248-.39 1.745-.26.497-.62.907-1.08 1.23-.46.322-.997.56-1.61.713-.612.153-1.26.23-1.946.23H0V4.51h6.938v-.007zM16.94 16.665c.44.428 1.073.643 1.9.643.592 0 1.1-.148 1.527-.45.428-.3.688-.622.78-.966h2.334c-.373 1.153-.946 1.977-1.716 2.474-.77.497-1.7.746-2.788.746-.757 0-1.44-.12-2.05-.36-.61-.24-1.13-.583-1.56-1.03-.43-.447-.762-.985-.998-1.612-.235-.627-.353-1.318-.353-2.073 0-.727.12-1.407.353-2.04.233-.633.563-1.178.988-1.635.426-.457.935-.812 1.527-1.065.593-.252 1.25-.378 1.973-.378.803 0 1.504.155 2.105.465.6.31 1.097.735 1.49 1.276.39.54.67 1.155.843 1.845.173.69.23 1.42.173 2.19h-6.804c0 .89.22 1.544.66 1.97zm3.227-5.323c-.35-.385-.876-.578-1.576-.578-.47 0-.855.08-1.16.24-.3.16-.547.36-.733.6-.185.24-.313.5-.38.776-.067.276-.107.54-.12.794h4.484c-.088-.795-.365-1.447-.515-1.832zM15.5 7.5h5V6h-5v1.5zM4.715 10.957H2.43V8.21h2.284c.92 0 1.38.408 1.38 1.224 0 .443-.116.77-.35.982-.232.21-.587.316-1.03.54zm.427 4.71H2.43v-2.98h2.713c.56 0 .984.13 1.274.393.29.263.437.66.437 1.19 0 .525-.15.908-.45 1.148-.3.24-.737.36-1.262.36v-.11z"/>
                    </svg>
                    <span>Behance</span>
                  </a>
                </div>
              </div>
            </div>
          </Frame>
        </motion.div>
      </div>
    </>
  );
}

function ProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);

  const project = PROJECTS.find((p) => p.slug === slug);
  const data = project ? CASE_STUDIES[project.id] : null;

  useEffect(() => {
    if (project?.id === 'project6') {
      window.location.replace(project.iframeUrl);
    }
  }, [project]);

  // Scroll to top when project ID changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [slug]);

  // Scroll to the section in the hash (from search or a shared link), e.g. /works/Hydra#hydra/sorting-the-mess.
  useEffect(() => {
    const anchor = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!anchor) return;
    // Wait two frames so the sections have rendered before measuring.
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => scrollToAndHighlight(anchor));
    });
    return () => cancelAnimationFrame(id);
  }, [slug, location.hash]);

  // A search jump to a section of this same case study: update the hash (the effect above scrolls), or rescroll if it's already there.
  useJumpHandler((target) => {
    if (target.type !== 'case-study' || target.slug !== slug) return false;
    if (target.anchor) {
      if (decodeURIComponent(location.hash.replace(/^#/, '')) === target.anchor) scrollToAndHighlight(target.anchor);
      else navigate(`/works/${target.slug}#${target.anchor}`, { replace: true });
    } else {
      containerRef.current?.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    return true;
  });

  useEffect(() => {
    if (data) {
      document.title = `${data.title} - Oluwatobi Olowu`;
      
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      // Protected (NDA) case studies: generic description, and tell crawlers and AI bots to keep out
      metaDescription.setAttribute('content', data.passwordHash ? 'Protected case study.' : (data.problem || data.title));
      if (data.passwordHash) {
        const robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        robots.setAttribute('content', 'noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai');
        robots.setAttribute('data-protected', '');
        document.head.appendChild(robots);
      }
    }
    
    return () => {
      document.title = 'Tobi Olowu — Product Design Lead';
      document.querySelectorAll('meta[data-protected]').forEach((m) => m.remove());
    };
  }, [data]);

  if (!project || !data) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#f5f5f5] text-gray-900 font-['Poppins']">
        <div className="text-center">
          <p className="mb-4">Project not found.</p>
          <button onClick={() => navigate('/')} className="underline text-blue-600 font-semibold">Go Home</button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="fixed inset-0 bg-[#f5f5f5] overflow-y-auto flex flex-col font-['Poppins']">
      <InteractiveGridBackground />

      {/* Main Content Area */}
      <div className="relative z-10 w-full max-w-[1000px] mx-auto px-6 pt-16 pb-32">
        {/* Back Button (Centralized) */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2F3853] bg-white px-5 py-2.5 rounded-full shadow-[0px_4px_16px_rgba(0,0,0,0.06)] border border-[#E5E5E5] hover:shadow-[0px_6px_20px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back to home
          </button>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1
            className="text-[40px] md:text-[54px] font-bold text-gray-900 leading-tight tracking-tight mb-4"
            style={{ fontFamily: 'Syne, sans-serif' }}
          >
            {data.title}
          </h1>
          {project.description && (
            <p className="text-[#5D6C7C] text-[16px] max-w-2xl mx-auto mb-8 leading-relaxed font-['Poppins']">
              {project.description}
            </p>
          )}
        </div>

        {/* Metadata Details Table */}
        <div className="bg-white rounded-3xl shadow-[0px_8px_30px_rgba(0,0,0,0.04)] border border-[#E5E5E5] p-8 md:p-10 mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {Object.entries(data.metadata).map(([key, val]: any) => (
              <div key={key} className="space-y-1">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider font-['Syne']">{key}</span>
                <p className="text-[15px] font-semibold text-gray-800 leading-snug">{val}</p>
              </div>
            ))}

          </div>
          {data.tags && (
            <dl className="mt-8 pt-6 border-t border-gray-100 space-y-4">
              {Object.entries(data.tags).map(([label, tags]: any) => (
                <div key={label} className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-4">
                  <dt className="text-xs font-bold text-gray-400 uppercase tracking-wider font-['Syne'] md:w-28 shrink-0">{label}</dt>
                  <dd className="flex flex-wrap gap-2">
                    {tags.map((t: string) => (
                      <span key={t} className="text-[13px] font-medium text-gray-800 bg-[#F5F5F5] border border-gray-200 rounded-full px-3 py-1">{t}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Challenge & Solution Cards */}
        {(data.problem || data.solution) && (
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            {data.problem && (
              <div className="bg-white rounded-3xl p-8 border border-[#E5E5E5] shadow-[0px_8px_30px_rgba(0,0,0,0.02)]">
                <h3 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {data.problemLabel || 'The Challenge'}
                </h3>
                <p className="text-[#4A5568] text-[15px] leading-[1.7] whitespace-pre-line">
                  {data.problem}
                </p>
              </div>
            )}
            {data.solution && (
              <div className="bg-white rounded-3xl p-8 border border-[#E5E5E5] shadow-[0px_8px_30px_rgba(0,0,0,0.02)]">
                <h3 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
                  The Solution
                </h3>
                <p className="text-[#4A5568] text-[15px] leading-[1.7] whitespace-pre-line">
                  {data.solution}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Hero Image / Header Display */}
        {data.heroImage && (
          <div className="mb-16">
            {data.heroImage.endsWith('.mp4') && data.heroWide ? (
              <AutoplayVideo
                src={data.heroImage}
                webm={data.heroWebm}
                label={`${data.title} preview`}
                className="w-full h-auto rounded-[32px] shadow-[0px_16px_40px_rgba(0,0,0,0.06)] border border-[#E5E5E5] block"
              />
            ) : data.heroImage.endsWith('.mp4') ? (
              <div style={{ display: 'flex', justifyContent: 'center', margin: '2rem 0' }}>
                <video
                  src={data.heroImage}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  style={{ width: '400px', borderRadius: '58px', display: 'block', background: 'transparent', pointerEvents: 'none' }}
                />
              </div>
            ) : (
              <img
                src={data.heroImage}
                alt={`${data.title} Hero mockup`}
                className="w-full h-auto rounded-[32px] shadow-[0px_16px_40px_rgba(0,0,0,0.06)] border border-[#E5E5E5] object-contain"
              />
            )}
          </div>
        )}

        {/* Custom Dynamic Sections */}
        <MaybePasswordGate key={slug} storageKey={slug!} passwordHash={data.passwordHash} encryptedId={data.encrypted} sections={data.sections} onBack={() => navigate('/')}>
        {(sections: any[]) => (
        <div className="space-y-16">
          {sections.map((section: any, idx: number) => (
            <section key={section.id ?? idx} id={section.id} data-search-id={section.id} className="space-y-6 scroll-mt-10">
              {section.title && (
                <h2
                  className="text-2xl md:text-3xl font-bold text-gray-900 border-b border-gray-200 pb-3"
                  style={{ fontFamily: 'Syne, sans-serif' }}
                >
                  {section.title}
                </h2>
              )}
              <div className="space-y-4">
                {section.items.map((item: any, itemIdx: number) => {
                  if (item.type === 'paragraph') {
                    const renderFormattedText = (text: string) => {
                      if (!text) return null;
                      const parts = text.split('**');
                      return parts.map((part, index) => {
                        if (index % 2 === 1) {
                          return <strong key={index} className="font-bold text-gray-900">{part}</strong>;
                        }
                        return part;
                      });
                    };
                    return (
                      <p key={itemIdx} className="text-[#4A5568] text-[15px] leading-[1.7] w-full whitespace-pre-line">
                        {renderFormattedText(item.text)}
                      </p>
                    );
                  }
                  if (item.type === 'subheading') {
                    return (
                      <h4 key={itemIdx} className="text-lg font-bold text-[#1A202C] pt-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                        {item.text}
                      </h4>
                    );
                  }
                  if (item.type === 'cta') {
                    return (
                      <div key={itemIdx} className="my-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest font-['Syne']">Figma &amp; Design Systems</span>
                          <p className="text-[15px] font-semibold text-gray-800 leading-normal">
                            {item.text}
                          </p>
                        </div>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors whitespace-nowrap"
                        >
                          View Presentation &rarr;
                        </a>
                      </div>
                    );
                  }
                  if (item.type === 'video') {
                    if (item.controls) {
                      return (
                        <div key={itemIdx} style={{ margin: '2rem 0' }}>
                          {item.loop ? (
                            <video controls autoPlay loop muted playsInline preload="metadata" aria-label={item.alt} className="w-full rounded-[16px] md:rounded-[24px] border border-[#E5E5E5] block">
                              {item.webm && <source src={item.webm} type="video/webm" />}
                              <source src={item.src} type="video/mp4" />
                            </video>
                          ) : (
                            <video src={item.src} controls playsInline preload="metadata" aria-label={item.alt} style={{ width: '100%', borderRadius: '24px', display: 'block', background: '#000' }} />
                          )}
                        </div>
                      );
                    }
                    if (item.fullWidth) {
                      return (
                        <div key={itemIdx} style={{ margin: '2rem 0' }}>
                          <video
                            src={item.src}
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload="auto"
                            style={{ width: '100%', borderRadius: '24px', display: 'block', background: 'transparent' }}
                          />
                        </div>
                      );
                    }
                    return (
                      <div key={itemIdx} style={{ display: 'flex', justifyContent: 'center', margin: '2rem 0' }}>
                        <video
                          src={item.src}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="auto"
                          style={{ width: '400px', borderRadius: '58px', display: 'block', background: 'transparent', pointerEvents: 'none' }}
                        />
                      </div>
                    );
                  }
                  if (item.type === 'youtube') {
                    return (
                      <div key={itemIdx} className="my-8 w-full aspect-video rounded-2xl overflow-hidden bg-black">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${item.id}?rel=0`}
                          title={item.alt}
                          className="w-full h-full"
                          loading="lazy"
                          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                        />
                      </div>
                    );
                  }
                  if (item.type === 'graphic') {
                    return <CaseGraphic key={itemIdx} item={item} />;
                  }
                  if (item.type === 'image') {
                    return (
                      <img
                        key={itemIdx}
                        src={item.src}
                        alt={item.alt || section.title}
                        className="w-full h-auto rounded-2xl object-contain my-8"
                      />
                    );
                  }
                  return null;
                })}
              </div>
            </section>
          ))}
        </div>
        )}
        </MaybePasswordGate>

        {/* Project Pagination (Prev / Next) */}
        {(() => {
          const localPages = PROJECTS.filter((p) => p.id !== 'project6');
          const currentIndex = localPages.findIndex((p) => p.slug === slug);
          if (currentIndex === -1) return null;

          const prevProject = localPages[(currentIndex - 1 + localPages.length) % localPages.length];
          const nextProject = localPages[(currentIndex + 1) % localPages.length];

          return (
            <div className="flex justify-between items-center border-t border-gray-200 pt-8 mt-16 w-full mx-auto">
              <button
                onClick={() => navigate(`/works/${prevProject.slug}`)}
                className="flex flex-col items-start gap-1 group text-left cursor-pointer border-0 bg-transparent p-0"
              >
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider font-['Syne']">Previous Project</span>
                <span className="text-[15px] font-bold text-[#2F3853] group-hover:text-blue-600 transition-colors flex items-center gap-1">
                  &larr; {prevProject.title}
                </span>
              </button>

              <div className="w-[1px] h-8 bg-gray-200" />

              <button
                onClick={() => navigate(`/works/${nextProject.slug}`)}
                className="flex flex-col items-end gap-1 group text-right cursor-pointer border-0 bg-transparent p-0"
              >
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider font-['Syne']">Next Project</span>
                <span className="text-[15px] font-bold text-[#2F3853] group-hover:text-blue-600 transition-colors flex items-center gap-1">
                  {nextProject.title} &rarr;
                </span>
              </button>
            </div>
          );
        })()}
      </div>

      {/* Navigation */}
      <Navigation
        sections={[
          { id: 'hero', name: 'Hero' },
          { id: 'about', name: 'About' },
          { id: 'work', name: 'Work' },
          { id: 'leadership', name: 'Leadership' },
          { id: 'contact', name: 'Contact' },
        ]}
        onNavigate={(sectionId) => {
          navigate(`/#${sectionId}`);
        }}
        onZoomToFit={() => {}}
        onReset={() => {}}
        currentZoom={1}
        projects={PROJECTS.map((p) => ({ id: p.id, title: p.title, slug: p.slug }))}
        leadership={LEADERSHIP.map((l) => ({ id: l.id, title: l.title }))}
        onProjectOpen={(projId) => {
          if (projId === 'project6') {
            window.open('https://www.signaturebankng.com/', '_blank');
          } else {
            const project = PROJECTS.find((p) => p.id === projId);
            if (project) {
              navigate(`/works/${project.slug}`);
            }
          }
        }}
        onLeadershipOpen={(leadId) => {
          const leader = LEADERSHIP.find(l => l.id === leadId);
          if (leader) window.open(leader.iframeUrl, '_blank');
        }}
      />
    </div>
  );
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 1024 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  });

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 1024 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
    };
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return isMobile;
}

function Home() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileView
        projects={PROJECTS}
        leadership={LEADERSHIP}
        heroImage={tobiGif}
      />
    );
  }

  return <FigmaCanvas />;
}

/** Mounted only while open, so a closed card never downloads anything. */
function SearchCard() {
  const { open } = useAssistantPanel();
  return open ? (
    <Suspense fallback={null}>
      <SearchPanel />
    </Suspense>
  ) : null;
}

export default function App() {
  return (
    <AssistantProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/works/:slug" element={<ProjectPage />} />
      </Routes>
      <SearchCard />
    </AssistantProvider>
  );
}