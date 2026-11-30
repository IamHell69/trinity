import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Activity,
  ArrowDown,
  Award,
  BookOpen,
  Box,
  Building2,
  CalendarDays,
  Clock,
  Compass,
  FileText,
  FlaskConical,
  HeartPulse,
  Mic,
  Phone,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { AnatomicalMriCanvas } from '../components/AnatomicalMriCanvas';
import { IntroSequence } from '../components/IntroSequence';
import { SplineSceneSlot } from '../components/SplineSceneSlot';
import { TrinityWorldCanvas } from '../components/TrinityWorldCanvas';
import { XRayLensPhoto } from '../components/XRayLensPhoto';
import {
  CHRONICLE_MILESTONES,
  CONFERENCE_META,
  EVENT_SCHEDULE,
  FLYTHROUGH_CHAPTERS,
  LTMMC_LONGFORM,
  ORATION_SCHEDULE,
  PARTNERSHIP_BENEFITS,
  PR_CONTACTS,
  PROGRAMME_PILLARS,
  SCALE_STATS,
  TRINITY_LONGFORM,
  WORKSHOP_SCHEDULE,
  type PageRoute,
} from '../data/trinityData';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface HomePageProps {
  onNavigate: (route: PageRoute, options?: { day?: number; itemId?: string }) => void;
  showIntro: boolean;
  onIntroComplete: () => void;
  onReplayIntro: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

const PILLAR_ICONS = {
  orations: Mic,
  events: Award,
  workshops: Stethoscope,
  research: FileText,
} as const;

const DAY_BUTTONS = [
  { day: 1, label: 'Day 1 · Feb 1' },
  { day: 2, label: 'Day 2 · Feb 2' },
  { day: 3, label: 'Day 3 · Feb 3' },
  { day: 4, label: 'Day 4 · Feb 4' },
  { day: 5, label: 'Day 5 · Feb 5' },
  { day: 6, label: 'Day 6 · Feb 6' },
];

const MRI_LANDMARKS = [
  {
    id: 'think',
    motto: 'THINK',
    region: 'Cranial · Prefrontal & Neural Axis',
    range: [0, 0.36] as const,
    summary:
      'Intellectual inquiry, pre-clinical mastery, and diagnostic reasoning across Symposium, Incepto, and Diagknows.',
    posClass: 'mri-callout-think',
  },
  {
    id: 'testify',
    motto: 'TESTIFY',
    region: 'Thoracic · Cardiac & Carotid Axis',
    range: [0.32, 0.68] as const,
    summary:
      'Evidence-based clinical storytelling, doctor–student debates in Genxys, Paper & Case defense, and Keynote Orations.',
    posClass: 'mri-callout-testify',
  },
  {
    id: 'triumph',
    motto: 'TRIUMPH',
    region: 'Systemic · Spinal & Surgical Precision',
    range: [0.64, 1.01] as const,
    summary:
      'Hands-on bedside execution forged across Sion Hospital’s 1,900+ beds and seven surgical, BLS, and radiology workshops.',
    posClass: 'mri-callout-triumph',
  },
];

export function HomePage({
  onNavigate,
  showIntro,
  onIntroComplete,
  onReplayIntro,
  isMuted,
  onToggleMute,
}: HomePageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mriSectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const mriSliceRef = useRef<number>(0.18);
  const mriVelocityRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [flightPercent, setFlightPercent] = useState(0);
  const [mriProgress, setMriProgress] = useState(0.18);
  const [activeYear, setActiveYear] = useState<string>(CHRONICLE_MILESTONES[0].year);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [splineUrl, setSplineUrl] = useState<string>(
    () => (import.meta.env.VITE_SPLINE_SCENE_URL as string | undefined) ?? '',
  );
  const [showSplineConfig, setShowSplineConfig] = useState(false);

  const activeMilestone =
    CHRONICLE_MILESTONES.find((m) => m.year === activeYear) ?? CHRONICLE_MILESTONES[0];

  const dayAgenda = [
    ...ORATION_SCHEDULE.filter((s) => s.dayNumber === selectedDay).map((s) => ({
      ...s,
      kind: 'Oration',
      route: 'orations' as PageRoute,
    })),
    ...EVENT_SCHEDULE.filter((s) => s.dayNumber === selectedDay).map((s) => ({
      ...s,
      kind: 'Event',
      route: 'events' as PageRoute,
    })),
    ...WORKSHOP_SCHEDULE.filter((s) => s.dayNumber === selectedDay).map((s) => ({
      ...s,
      kind: 'Workshop',
      route: 'workshops' as PageRoute,
    })),
  ];

  // Lock page scroll while the Surgical Theater ECG Intro is active
  useEffect(() => {
    if (!showIntro) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [showIntro]);

  // Smooth Lenis scroll synced to GSAP ScrollTrigger
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || showIntro) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [showIntro]);

  // GSAP ScrollTrigger driving 3D fly-through progress & MRI laser slice velocity
  useGSAP(
    () => {
      if (!containerRef.current) return;

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          setFlightPercent(Math.round(self.progress * 100));
          const idx = Math.min(
            FLYTHROUGH_CHAPTERS.length - 1,
            Math.floor(self.progress * FLYTHROUGH_CHAPTERS.length),
          );
          setActiveChapterIdx(idx);
        },
      });

      if (mriSectionRef.current) {
        ScrollTrigger.create({
          trigger: mriSectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            mriSliceRef.current = self.progress;
            mriVelocityRef.current = self.getVelocity() / 1800;
            setMriProgress(self.progress);
          },
        });
      }

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        gsap.utils.toArray<HTMLElement>('.fly-reveal-card').forEach((card) => {
          gsap.fromTo(
            card,
            { y: 28, opacity: 0.72, scale: 0.98 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 84%',
                end: 'top 42%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });
      }
    },
    { scope: containerRef, dependencies: [showIntro] },
  );

  const flyToChapter = (chapterId: string) => {
    soundEngine.playShutterClick();
    const el = document.getElementById(chapterId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -72, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navigateWithSound = (
    route: PageRoute,
    options?: { day?: number; itemId?: string },
  ) => {
    soundEngine.playShutterClick();
    onNavigate(route, options);
  };

  return (
    <div ref={containerRef} className="flythrough-root">
      {showIntro && (
        <IntroSequence
          onComplete={onIntroComplete}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
        />
      )}

      {/* Persistent 3D Fly-Through World */}
      <TrinityWorldCanvas progressRef={scrollProgressRef} />
      <div className="world-scrim" aria-hidden="true" />

      {/* Spatial HUD Telemetry Rail */}
      <aside className="hud-flight-rail" aria-label="3D Fly-Through Chapter Navigation">
        <div className="hud-flight-meta tabular-nums">
          <span className="hud-flight-status">
            <Compass size={14} strokeWidth={2} />
            3D FLY-THROUGH · {flightPercent}%
          </span>
          <button
            type="button"
            className="hud-replay-btn"
            onMouseEnter={() => soundEngine.playHoverPing()}
            onClick={() => {
              soundEngine.playShutterClick();
              onReplayIntro();
            }}
            title="Replay Diagnostic ECG & Glass Shatter Intro"
          >
            <RotateCcw size={13} strokeWidth={2} />
            Replay Intro
          </button>
        </div>

        <div className="hud-chapter-pills">
          {FLYTHROUGH_CHAPTERS.map((ch, idx) => {
            const active = idx === activeChapterIdx;
            return (
              <button
                key={ch.id}
                type="button"
                className={`hud-chapter-pill ${active ? 'is-active' : ''}`}
                onMouseEnter={() => soundEngine.playHoverPing()}
                onClick={() => flyToChapter(ch.id)}
              >
                <span className="tabular-nums">{ch.index}</span>
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* CHAPTER 01: Split Command Dashboard (Left = TRINITY, Right = LTMMC & GH) */}
      <section id="chapter-dashboard" className="fly-chapter fly-chapter-dashboard">
        <div className="container">
          <div className="glass-split-grid">
            {/* Left Side: About TRINITY */}
            <motion.article
              className="glass-panel glass-panel-cyan"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
            >
              <div>
                <span className="spatial-badge spatial-badge-cyan">
                  <Activity size={14} strokeWidth={2} />
                  {CONFERENCE_META.edition} · {CONFERENCE_META.dates}
                </span>
                <h1 className="spatial-h1">TRINITY 2027</h1>
                <p className="spatial-motto">{CONFERENCE_META.motto}</p>
                <p className="spatial-copy">{TRINITY_LONGFORM.lead}</p>
              </div>

              <div className="spatial-stats-row tabular-nums">
                {TRINITY_LONGFORM.highlights.map((item) => (
                  <div key={item.label} className="spatial-stat">
                    <span className="spatial-stat-val">{item.value}</span>
                    <span className="spatial-stat-lbl">{item.label}</span>
                  </div>
                ))}
              </div>

              <XRayLensPhoto
                src="/images/trinity-colloquium.jpg"
                alt="Historic medical college amphitheater lecture hall prepared for TRINITY"
                telemetryTag="X-RAY LENS · AMPHITHEATER"
                blueprintLabel="AMPHITHEATER WIREFRAME · Z +22.0m"
              />

              <div className="spatial-actions">
                <button
                  type="button"
                  className="btn-spatial-primary"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => navigateWithSound('events')}
                >
                  Explore Events
                </button>
                <button
                  type="button"
                  className="btn-spatial-secondary"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => navigateWithSound('workshops')}
                >
                  Browse Workshops
                </button>
                <button
                  type="button"
                  className="btn-spatial-ghost"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => flyToChapter('chapter-mri')}
                >
                  MRI Scan Tour
                  <ArrowDown size={15} strokeWidth={2} />
                </button>
              </div>
            </motion.article>

            {/* Right Side: About LTMMC & GH */}
            <motion.article
              className="glass-panel glass-panel-brass"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
            >
              <div>
                <span className="spatial-badge spatial-badge-brass">
                  <Building2 size={14} strokeWidth={2} />
                  Host Institution · Sion, Mumbai
                </span>
                <h2 className="spatial-h2">
                  Lokmanya Tilak Municipal Medical College &amp; General Hospital
                </h2>
                <p className="spatial-copy">{LTMMC_LONGFORM.lead}</p>
              </div>

              <div className="spatial-stats-row tabular-nums">
                {LTMMC_LONGFORM.highlights.map((item) => (
                  <div key={item.label} className="spatial-stat">
                    <span className="spatial-stat-val">{item.value}</span>
                    <span className="spatial-stat-lbl">{item.label}</span>
                  </div>
                ))}
              </div>

              <XRayLensPhoto
                src="/images/ltmmc-campus.jpg"
                alt="Heritage stone facade of Lokmanya Tilak Municipal Medical College and Sion Hospital"
                telemetryTag="X-RAY LENS · SION 1947"
                blueprintLabel="STRUCTURAL BLUEPRINT · SION CAMPUS"
              />

              <div className="spatial-actions">
                <button
                  type="button"
                  className="btn-spatial-secondary"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => navigateWithSound('orations')}
                >
                  Eminent Orators
                </button>
                <button
                  type="button"
                  className="btn-spatial-secondary"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => navigateWithSound('tedx')}
                >
                  TEDx
                </button>
                <button
                  type="button"
                  className="btn-spatial-ghost"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => flyToChapter('chapter-ltmmc')}
                >
                  LTMMC Heritage
                  <ArrowDown size={15} strokeWidth={2} />
                </button>
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      {/* SIGNATURE FEATURE: Anatomical "X-Ray / MRI Slice" Scroll Scrubber + Spline Integration */}
      <section
        id="chapter-mri"
        ref={mriSectionRef}
        className="mri-scrubber-track"
        aria-label="Anatomical X-Ray and MRI Slice Scrubber"
      >
        <div className="mri-sticky-stage">
          <div className="container mri-stage-inner">
            <div className="mri-top-bar">
              <div>
                <span className="spatial-badge spatial-badge-cyan">
                  <ScanLine size={14} strokeWidth={2} />
                  ANATOMICAL MRI SLICE SCRUBBER · GLSL SHADERS
                </span>
                <h2 className="spatial-h2" style={{ marginTop: 10 }}>
                  Think · Testify · Triumph
                </h2>
              </div>

              <div className="mri-controls-right">
                <div className="mri-slice-readout tabular-nums">
                  <span>SLICE DEPTH</span>
                  <strong>{Math.round(mriProgress * 100)}%</strong>
                </div>
                <button
                  type="button"
                  className="hud-replay-btn"
                  onMouseEnter={() => soundEngine.playHoverPing()}
                  onClick={() => {
                    soundEngine.playShutterClick();
                    setShowSplineConfig((v) => !v);
                  }}
                >
                  <Box size={14} strokeWidth={2} />
                  {splineUrl ? 'Spline Active' : 'Spline 3D Slot'}
                </button>
              </div>
            </div>

            {showSplineConfig && (
              <motion.div
                className="spline-drawer"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              >
                <label htmlFor="spline-url-input">
                  Paste an exported Spline <code>.splinecode</code> URL to swap the center-stage 3D
                  model live (leave blank to use the custom GLSL MRI Shader model):
                </label>
                <div className="spline-input-row">
                  <input
                    id="spline-url-input"
                    type="url"
                    placeholder="https://prod.spline.design/.../scene.splinecode"
                    value={splineUrl}
                    onChange={(e) => setSplineUrl(e.target.value)}
                  />
                  {splineUrl && (
                    <button
                      type="button"
                      className="btn-spatial-secondary"
                      onClick={() => setSplineUrl('')}
                    >
                      Use GLSL MRI
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            <div className="mri-center-layout">
              {/* Center 3D Translucent Cranium & Thoracic MRI Model (or Spline Scene) */}
              <div className="mri-viewport-box">
                <SplineSceneSlot
                  sceneUrl={splineUrl}
                  fallback={
                    <AnatomicalMriCanvas
                      sliceProgressRef={mriSliceRef}
                      velocityRef={mriVelocityRef}
                    />
                  }
                />
                <div className="mri-axis-legend tabular-nums" aria-hidden="true">
                  <span className="legend-cyan">● NEURAL TRACTS</span>
                  <span className="legend-crimson">● VASCULAR ARTERIAL</span>
                </div>
              </div>

              {/* Clinical Milestone Callouts Locking onto Anatomical Planes */}
              <div className="mri-callouts-stack">
                {MRI_LANDMARKS.map((lm) => {
                  const isActive = mriProgress >= lm.range[0] && mriProgress <= lm.range[1];
                  return (
                    <motion.div
                      key={lm.id}
                      className={`mri-callout-card ${lm.posClass} ${isActive ? 'is-locked' : ''}`}
                      animate={{
                        scale: isActive ? 1.02 : 0.98,
                        opacity: isActive ? 1 : 0.52,
                        x: isActive ? 0 : 10,
                      }}
                      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    >
                      <div className="mri-leader-line" aria-hidden="true">
                        <span className="mri-leader-dot" />
                      </div>
                      <div className="mri-callout-content">
                        <div className="mri-callout-top">
                          <span className="mri-motto-tag">{lm.motto}</span>
                          <span className="mri-region-label">{lm.region}</span>
                        </div>
                        <p>{lm.summary}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 02: About TRINITY — Detailed Long-Form Fly-Through */}
      <section id="chapter-trinity" className="fly-chapter">
        <div className="container fly-corridor fly-corridor-left">
          <article className="glass-panel glass-panel-cyan fly-reveal-card fly-longform-panel">
            <div className="chapter-header-meta tabular-nums">
              <span className="chapter-code">CHAPTER 02 · Z -08</span>
              <span className="spatial-badge spatial-badge-cyan">
                <CalendarDays size={13} strokeWidth={2} />
                {TRINITY_LONGFORM.tagline}
              </span>
            </div>

            <h2 className="spatial-h2">
              From a Single-Day Gathering to a Six-Day International Medical Colloquium
            </h2>

            <div className="longform-prose">
              {TRINITY_LONGFORM.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="spatial-pill-grid">
              <span className="spatial-chip">By the Students, Of the Students, For the Students</span>
              <span className="spatial-chip">MBBS · Dentistry · Physiotherapy · OT</span>
              <span className="spatial-chip">8 Competitive Academic Arenas</span>
              <span className="spatial-chip">7 Hands-On Clinical Workshops</span>
            </div>

            <div className="spatial-actions">
              <button
                type="button"
                className="btn-spatial-primary"
                onMouseEnter={() => soundEngine.playHoverPing()}
                onClick={() => navigateWithSound('events')}
              >
                See All 8 Events
              </button>
              <button
                type="button"
                className="btn-spatial-secondary"
                onMouseEnter={() => soundEngine.playHoverPing()}
                onClick={() => navigateWithSound('orations')}
              >
                Explore Past Luminaries
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* CHAPTER 03: About LTMMC & GH, Sion — Detailed History & Interactive Chronicle */}
      <section id="chapter-ltmmc" className="fly-chapter">
        <div className="container fly-corridor fly-corridor-right">
          <article className="glass-panel glass-panel-brass fly-reveal-card fly-longform-panel">
            <div className="chapter-header-meta tabular-nums">
              <span className="chapter-code">CHAPTER 03 · Z -38</span>
              <span className="spatial-badge spatial-badge-brass">
                <ShieldCheck size={13} strokeWidth={2} />
                MUHS Nashik Affiliated · NMC Recognized
              </span>
            </div>

            <h2 className="spatial-h2">
              Sion Hospital: Eight Decades of Public Service &amp; Clinical Teaching
            </h2>

            <div className="longform-prose">
              {LTMMC_LONGFORM.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="spatial-chronicle">
              <div className="spatial-chronicle-tabs" role="tablist" aria-label="Historical milestones">
                {CHRONICLE_MILESTONES.map((item) => {
                  const isActive = item.year === activeMilestone.year;
                  return (
                    <button
                      key={item.year}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`spatial-year-btn tabular-nums ${isActive ? 'is-active' : ''}`}
                      onMouseEnter={() => soundEngine.playHoverPing()}
                      onClick={() => {
                        soundEngine.playShutterClick();
                        setActiveYear(item.year);
                      }}
                    >
                      <span>{item.year}</span>
                      <small>{item.entity}</small>
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={activeMilestone.year}
                className="spatial-chronicle-body"
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              >
                <h3>
                  <span className="tabular-nums">{activeMilestone.year}</span> —{' '}
                  {activeMilestone.title}
                </h3>
                <p>{activeMilestone.summary}</p>
                <p className="muted">{activeMilestone.detail}</p>
              </motion.div>
            </div>
          </article>
        </div>
      </section>

      {/* CHAPTER 04: Clinical Excellence & Bio-Telemetry Core */}
      <section id="chapter-clinical" className="fly-chapter">
        <div className="container fly-corridor fly-corridor-left">
          <article className="glass-panel glass-panel-cyan fly-reveal-card fly-longform-panel">
            <div className="chapter-header-meta tabular-nums">
              <span className="chapter-code">CHAPTER 04 · Z -68</span>
              <span className="spatial-badge spatial-badge-cyan">
                <HeartPulse size={13} strokeWidth={2} />
                Clinical Mastery &amp; Public Health Leadership
              </span>
            </div>

            <h2 className="spatial-h2">
              Where High-Acuity Clinical Reality Trains Future Physicians
            </h2>

            <div className="longform-prose">
              <p>
                Few teaching institutions match the sheer diagnostic breadth of LTMMC &amp; GH,
                Sion. Serving millions across Mumbai and Maharashtra as a public tertiary referral
                center, Sion Hospital stands at the forefront of <strong>Trauma Care</strong>,{' '}
                <strong>Neonatology</strong>, <strong>Emergency Medicine</strong>, and{' '}
                <strong>Mass Casualty &amp; Disaster Management</strong>.
              </p>
              <p>
                That clinical heritage directly shapes TRINITY’s hands-on curriculum. Rather than
                confining medical students to lecture slides, TRINITY bridges theoretical
                knowledge and bedside practice through seven intensive workshops—covering surgical
                suturing (<em>Stitch the Glitch</em>), pediatric emergencies (<em>Criticare</em>),
                Basic Life Support (<em>To the Rescue</em>), mock GI endoscopy (<em>Enterocam</em>),
                orthopedic fracture fixation (<em>Swift Fix</em>), interventional radiology (
                <em>Radio Logic</em>), and clinical empathy (<em>Psychology of Human Relationships</em>).
              </p>
            </div>

            <div className="clinical-pillars-mini">
              <div className="clinical-mini-box">
                <FlaskConical size={18} strokeWidth={1.8} />
                <div>
                  <strong>Asia’s First Human Milk Bank</strong>
                  <span>Pioneered at LTMMC &amp; GH in 1989 to save vulnerable neonates.</span>
                </div>
              </div>
              <div className="clinical-mini-box">
                <Stethoscope size={18} strokeWidth={1.8} />
                <div>
                  <strong>1,900+ Beds &amp; ~200 Annual MBBS Entrants</strong>
                  <span>Plus MD/MS and super-specialty DM/MCh training under MUHS Nashik.</span>
                </div>
              </div>
            </div>

            <div className="spatial-actions">
              <button
                type="button"
                className="btn-spatial-primary"
                onMouseEnter={() => soundEngine.playHoverPing()}
                onClick={() => navigateWithSound('workshops')}
              >
                Explore 7 Hands-on Workshops
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* CHAPTER 05: Programme Architecture & 6-Day Rhythm */}
      <section id="chapter-programme" className="fly-chapter">
        <div className="container fly-corridor fly-corridor-right">
          <article className="glass-panel glass-panel-cyan fly-reveal-card fly-longform-panel">
            <div className="chapter-header-meta tabular-nums">
              <span className="chapter-code">CHAPTER 05 · Z -98</span>
              <span className="spatial-badge spatial-badge-cyan">
                <BookOpen size={13} strokeWidth={2} />
                1 – 6 February 2027 · Provisional Rhythm
              </span>
            </div>

            <h2 className="spatial-h2">Programme Architecture &amp; Six-Day Rhythm</h2>

            <div className="spatial-pillars-grid">
              {PROGRAMME_PILLARS.map((pillar) => {
                const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? BookOpen;
                return (
                  <div
                    key={pillar.id}
                    className="spatial-pillar-card"
                    onMouseEnter={() => soundEngine.playHoverPing()}
                  >
                    <Icon size={18} strokeWidth={1.9} className="spatial-pillar-icon" />
                    <h3>{pillar.title}</h3>
                    <p>{pillar.description}</p>
                    <button
                      type="button"
                      className="btn-spatial-ghost"
                      onClick={() => navigateWithSound(pillar.route)}
                    >
                      {pillar.actionLabel}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="spatial-day-preview">
              <div className="days-selector-row" role="tablist" aria-label="Conference days">
                {DAY_BUTTONS.map((d) => {
                  const isSelected = selectedDay === d.day;
                  return (
                    <button
                      key={d.day}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`spatial-day-tab tabular-nums ${isSelected ? 'is-active' : ''}`}
                      onMouseEnter={() => soundEngine.playHoverPing()}
                      onClick={() => {
                        soundEngine.playShutterClick();
                        setSelectedDay(d.day);
                      }}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>

              <div className="spatial-agenda-list">
                {dayAgenda.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    className="spatial-agenda-row"
                    onMouseEnter={() => soundEngine.playHoverPing()}
                    onClick={() =>
                      navigateWithSound(slot.route, { day: slot.dayNumber, itemId: slot.itemId })
                    }
                  >
                    <div>
                      <span className="spatial-agenda-kind">{slot.kind}</span>
                      <strong>{slot.title}</strong>
                    </div>
                    <div className="spatial-agenda-time tabular-nums">
                      <span>
                        <Clock size={13} strokeWidth={2} />
                        {slot.time}
                      </span>
                      <small>{slot.venue}</small>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* CHAPTER 06: Scale, Glenmark Partnership & Sponsorship Contacts */}
      <section id="chapter-scale" className="fly-chapter">
        <div className="container">
          <div className="glass-split-grid fly-reveal-card">
            <article className="glass-panel glass-panel-cyan">
              <div className="chapter-header-meta tabular-nums">
                <span className="chapter-code">CHAPTER 06 · Z -128</span>
                <span className="spatial-badge spatial-badge-cyan">TRINITY by the Numbers</span>
              </div>
              <h2 className="spatial-h2">National Reach &amp; Institutional Scale</h2>

              <div className="spatial-metrics-3 tabular-nums">
                <div>
                  <span className="spatial-metric-big">{SCALE_STATS.expectedFootfall2027}</span>
                  <span className="spatial-stat-lbl">Expected 2027 footfall</span>
                </div>
                <div>
                  <span className="spatial-metric-big">{SCALE_STATS.previousFootfall}</span>
                  <span className="spatial-stat-lbl">Previous edition approx.</span>
                </div>
                <div>
                  <span className="spatial-metric-big">{SCALE_STATS.collegesOutreach}</span>
                  <span className="spatial-stat-lbl">Medical colleges outreach</span>
                </div>
              </div>

              <ul className="spatial-list">
                {SCALE_STATS.footfallIncludes.map((group) => (
                  <li key={group}>{group}</li>
                ))}
              </ul>

              <p className="spatial-footnote">{SCALE_STATS.disclaimer}</p>
            </article>

            <article className="glass-panel glass-panel-brass">
              <div className="chapter-header-meta">
                <span className="spatial-badge spatial-badge-brass">Partner Since 2011</span>
              </div>
              <h2 className="spatial-h2">Glenmark &amp; Sponsorship Contacts</h2>
              <p className="spatial-copy">
                For over a decade since TRINITY’s formative years in 2011,{' '}
                <strong>Glenmark</strong> has stood beside the conference as a trusted partner,
                helping grow a student initiative into a premier medical colloquium.
              </p>

              <ul className="spatial-list">
                {PARTNERSHIP_BENEFITS.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>

              <div className="spatial-contacts-grid">
                {PR_CONTACTS.map((person) => (
                  <div key={person.name} className="spatial-contact-card">
                    <div className="spatial-contact-name">{person.name}</div>
                    <a
                      className="spatial-contact-phone tabular-nums"
                      href={`tel:${person.phone.replace(/\s+/g, '')}`}
                      onClick={() => soundEngine.playShutterClick()}
                    >
                      <Phone size={13} strokeWidth={2} />
                      {person.phone}
                    </a>
                  </div>
                ))}
              </div>

              <p className="spatial-footnote">
                Follow <strong>{CONFERENCE_META.instagram}</strong> · Potential benefits depend on
                mutually agreed partnership terms.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
