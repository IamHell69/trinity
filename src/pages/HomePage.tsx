import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Activity,
  ArrowDown,
  Award,
  BookOpen,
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
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { IntroSequence } from '../components/IntroSequence';
import { TrinityWorldCanvas } from '../components/TrinityWorldCanvas';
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

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface HomePageProps {
  onNavigate: (route: PageRoute, options?: { day?: number; itemId?: string }) => void;
  showIntro: boolean;
  onIntroComplete: () => void;
  onReplayIntro: () => void;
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

export function HomePage({
  onNavigate,
  showIntro,
  onIntroComplete,
  onReplayIntro,
}: HomePageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [flightPercent, setFlightPercent] = useState(0);
  const [activeYear, setActiveYear] = useState<string>(CHRONICLE_MILESTONES[0].year);
  const [selectedDay, setSelectedDay] = useState<number>(1);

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

  // Lock page scroll while the ECG -> Split -> Shatter intro is active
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

  // GSAP ScrollTrigger driving 3D camera flight progress & spatial card entrances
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
    const el = document.getElementById(chapterId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -72, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div ref={containerRef} className="flythrough-root">
      {showIntro && <IntroSequence onComplete={onIntroComplete} />}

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
            onClick={onReplayIntro}
            title="Replay ECG Shockwave & Glass Shatter Intro"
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
            <article className="glass-panel glass-panel-cyan">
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

              <div className="spatial-photo-frame">
                <img
                  src="/images/trinity-colloquium.jpg"
                  alt="Historic medical college amphitheater lecture hall prepared for TRINITY"
                />
              </div>

              <div className="spatial-actions">
                <button
                  type="button"
                  className="btn-spatial-primary"
                  onClick={() => onNavigate('events')}
                >
                  Explore Events
                </button>
                <button
                  type="button"
                  className="btn-spatial-secondary"
                  onClick={() => onNavigate('workshops')}
                >
                  Browse Workshops
                </button>
                <button
                  type="button"
                  className="btn-spatial-ghost"
                  onClick={() => flyToChapter('chapter-trinity')}
                >
                  Begin Fly-Through
                  <ArrowDown size={15} strokeWidth={2} />
                </button>
              </div>
            </article>

            {/* Right Side: About LTMMC & GH */}
            <article className="glass-panel glass-panel-brass">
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

              <div className="spatial-photo-frame">
                <img
                  src="/images/ltmmc-campus.jpg"
                  alt="Heritage stone facade of Lokmanya Tilak Municipal Medical College and Sion Hospital"
                />
              </div>

              <div className="spatial-actions">
                <button
                  type="button"
                  className="btn-spatial-secondary"
                  onClick={() => onNavigate('orations')}
                >
                  Eminent Orators
                </button>
                <button
                  type="button"
                  className="btn-spatial-secondary"
                  onClick={() => onNavigate('tedx')}
                >
                  TEDx
                </button>
                <button
                  type="button"
                  className="btn-spatial-ghost"
                  onClick={() => flyToChapter('chapter-ltmmc')}
                >
                  LTMMC Heritage
                  <ArrowDown size={15} strokeWidth={2} />
                </button>
              </div>
            </article>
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
                onClick={() => onNavigate('events')}
              >
                See All 8 Events
              </button>
              <button
                type="button"
                className="btn-spatial-secondary"
                onClick={() => onNavigate('orations')}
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

            {/* Interactive Chronicle inside the 3D chapter */}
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
                      onClick={() => setActiveYear(item.year)}
                    >
                      <span>{item.year}</span>
                      <small>{item.entity}</small>
                    </button>
                  );
                })}
              </div>

              <div className="spatial-chronicle-body" role="tabpanel">
                <h3>
                  <span className="tabular-nums">{activeMilestone.year}</span> — {activeMilestone.title}
                </h3>
                <p>{activeMilestone.summary}</p>
                <p className="muted">{activeMilestone.detail}</p>
              </div>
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
                onClick={() => onNavigate('workshops')}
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
                  <div key={pillar.id} className="spatial-pillar-card">
                    <Icon size={18} strokeWidth={1.9} className="spatial-pillar-icon" />
                    <h3>{pillar.title}</h3>
                    <p>{pillar.description}</p>
                    <button
                      type="button"
                      className="btn-spatial-ghost"
                      onClick={() => onNavigate(pillar.route)}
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
                      onClick={() => setSelectedDay(d.day)}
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
                    onClick={() =>
                      onNavigate(slot.route, { day: slot.dayNumber, itemId: slot.itemId })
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
