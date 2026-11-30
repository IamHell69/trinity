import {
  ArrowDown,
  Award,
  BookOpen,
  CalendarDays,
  Clock,
  FileText,
  FlaskConical,
  Mic,
  Phone,
  Stethoscope,
} from 'lucide-react';
import { useState } from 'react';
import {
  CHRONICLE_MILESTONES,
  CONFERENCE_META,
  EVENT_SCHEDULE,
  ORATION_SCHEDULE,
  PARTNERSHIP_BENEFITS,
  PR_CONTACTS,
  PROGRAMME_PILLARS,
  SCALE_STATS,
  WORKSHOP_SCHEDULE,
  type PageRoute,
} from '../data/trinityData';

interface HomePageProps {
  onNavigate: (route: PageRoute, options?: { day?: number; itemId?: string }) => void;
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

export function HomePage({ onNavigate }: HomePageProps) {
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

  const scrollToChronicle = () => {
    document.getElementById('chronicle-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="home-enter">
      {/* Opening Split: Left = About TRINITY, Right = About LTMMC & GH */}
      <section className="split-hero" aria-label="About TRINITY and LTMMC">
        <div className="container">
          <div className="split-hero-grid">
            {/* Left Side: About TRINITY */}
            <div className="split-pane split-pane-left">
              <div>
                <span className="pane-badge">
                  <CalendarDays size={14} strokeWidth={2} />
                  {CONFERENCE_META.edition} · {CONFERENCE_META.dates}
                </span>
                <h1 className="hero-h1">TRINITY 2027</h1>
                <p className="lead-copy">
                  The official annual fest and flagship international medical students’
                  conference of LTMMC &amp; GH, Mumbai. Guided by the motto{' '}
                  <strong>Think · Testify · Triumph</strong>, what began in 2011 as a modest
                  one-day gathering has grown into India’s premier six-day Medical Colloquium—uniting
                  keynote orations, competitive academic arenas, original research, and hands-on
                  clinical workshops.
                </p>
              </div>

              <div className="fact-strip tabular-nums">
                <div>
                  <span className="fact-item-value">2011</span>
                  <span className="fact-item-label">First edition</span>
                </div>
                <div>
                  <span className="fact-item-value">6 Days</span>
                  <span className="fact-item-label">1–6 February 2027</span>
                </div>
                <div>
                  <span className="fact-item-value">~4,000</span>
                  <span className="fact-item-label">Expected footfall</span>
                </div>
              </div>

              <div className="photo-frame">
                <img
                  src="/images/trinity-colloquium.jpg"
                  alt="Historic medical college amphitheater lecture hall prepared for an academic colloquium"
                />
              </div>

              <div className="pane-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('events')}
                >
                  Explore Events
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigate('workshops')}
                >
                  Browse Workshops
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={scrollToChronicle}
                >
                  Scroll Heritage
                  <ArrowDown size={16} strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Right Side: About LTMMC & GH */}
            <div className="split-pane split-pane-right">
              <div>
                <span className="pane-badge pane-badge-warm">
                  <FlaskConical size={14} strokeWidth={2} />
                  Host Institution · Sion, Mumbai
                </span>
                <h2 className="hero-h2">
                  Lokmanya Tilak Municipal Medical College &amp; General Hospital
                </h2>
                <p className="lead-copy">
                  Popularly known as <strong>Sion Hospital</strong> and affiliated with the{' '}
                  <strong>{CONFERENCE_META.affiliation}</strong>, the institution began in 1947
                  as a 10-bed hospital before establishing its medical college in 1964 in honor of
                  Lokmanya Bal Gangadhar Tilak. Today, it stands among India’s foremost public
                  teaching hospitals—renowned for trauma care, neonatology, emergency medicine,
                  disaster management, and pioneering Asia’s first Human Milk Bank.
                </p>
              </div>

              <div className="fact-strip tabular-nums">
                <div>
                  <span className="fact-item-value">1947</span>
                  <span className="fact-item-label">Established in Mumbai</span>
                </div>
                <div>
                  <span className="fact-item-value">1,900+</span>
                  <span className="fact-item-label">Hospital beds</span>
                </div>
                <div>
                  <span className="fact-item-value">1st in Asia</span>
                  <span className="fact-item-label">Human Milk Bank</span>
                </div>
              </div>

              <div className="photo-frame">
                <img
                  src="/images/ltmmc-campus.jpg"
                  alt="Heritage stone and plaster facade of a Mumbai public medical college and teaching hospital framed by rain trees"
                />
              </div>

              <div className="pane-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigate('orations')}
                >
                  Past Eminent Orators
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onNavigate('tedx')}
                >
                  TEDx Status
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrollable Section 1: Interactive Chronicle of LTMMC & TRINITY */}
      <section id="chronicle-section" className="home-section home-section-tinted">
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Eight Decades of Sion Hospital &amp; TRINITY</h2>
            </div>
            <p className="section-subcopy">
              Select a milestone to trace how a 10-bed post-independence municipal hospital became
              home to India’s first international medical students’ colloquium.
            </p>
          </div>

          <div className="chronicle-layout">
            <div className="chronicle-rail" role="tablist" aria-label="Historical milestones">
              {CHRONICLE_MILESTONES.map((item) => {
                const isActive = item.year === activeMilestone.year;
                return (
                  <button
                    key={item.year}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`chronicle-step-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveYear(item.year)}
                  >
                    <span className="chronicle-year tabular-nums">{item.year}</span>
                    <span className="chronicle-entity">{item.entity}</span>
                  </button>
                );
              })}
            </div>

            <div className="chronicle-detail-panel" role="tabpanel">
              <span className="chronicle-detail-year tabular-nums">{activeMilestone.year}</span>
              <h3 className="chronicle-detail-title">{activeMilestone.title}</h3>
              <p className="chronicle-detail-lead">{activeMilestone.summary}</p>
              <p className="chronicle-detail-body">{activeMilestone.detail}</p>

              <div className="specialty-pills" aria-label="Institutional strengths">
                <span className="specialty-pill">Trauma Care</span>
                <span className="specialty-pill">Neonatology</span>
                <span className="specialty-pill">Emergency Medicine</span>
                <span className="specialty-pill">Mass Casualty Management</span>
                <span className="specialty-pill">MUHS Nashik Affiliated</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrollable Section 2: Programme in Focus */}
      <section className="home-section home-section-white">
        <div className="container">
          <div className="section-header-row">
            <h2 className="section-title">The Programme in Focus</h2>
            <p className="section-subcopy">
              Built by students, of students, for students across medicine, dentistry,
              physiotherapy, and allied health disciplines.
            </p>
          </div>

          <div className="pillars-grid">
            {PROGRAMME_PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? BookOpen;
              return (
                <article key={pillar.id} className="pillar-cell">
                  <div>
                    <span className="pillar-icon-wrap" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <h3 className="pillar-title">{pillar.title}</h3>
                    <p className="pillar-desc">{pillar.description}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onNavigate(pillar.route)}
                  >
                    {pillar.actionLabel}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scrollable Section 3: Six-Day Colloquium Interactive Schedule Preview */}
      <section className="home-section home-section-tinted">
        <div className="container">
          <div className="section-header-row">
            <h2 className="section-title">Six Days at LTMMC &amp; GH, Sion</h2>
            <p className="section-subcopy">
              Preview the provisional 1–6 February 2027 rhythm by day, or click any session to open
              its dedicated page and calendar.
            </p>
          </div>

          <div className="days-selector-row" role="tablist" aria-label="Conference days">
            {DAY_BUTTONS.map((d) => {
              const isSelected = selectedDay === d.day;
              return (
                <button
                  key={d.day}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`day-tab-btn tabular-nums ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setSelectedDay(d.day)}
                >
                  {d.label}
                </button>
              );
            })}
          </div>

          <div className="day-agenda-grid">
            {dayAgenda.map((slot) => (
              <button
                key={slot.id}
                type="button"
                className="agenda-card"
                onClick={() =>
                  onNavigate(slot.route, { day: slot.dayNumber, itemId: slot.itemId })
                }
              >
                <div>
                  <span className="agenda-type-tag">{slot.kind}</span>
                  <h3 className="agenda-title">{slot.title}</h3>
                </div>
                <div className="agenda-meta tabular-nums">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} strokeWidth={1.8} />
                    {slot.dayLabel} · {slot.time}
                  </span>
                  <span>{slot.venue}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Scrollable Section 4: Scale, Partners & Contacts */}
      <section className="home-section home-section-white">
        <div className="container">
          <div className="scale-partner-grid">
            <div className="info-panel">
              <h3>TRINITY by the Numbers</h3>
              <div className="metrics-row tabular-nums">
                <div>
                  <div className="metric-num">{SCALE_STATS.expectedFootfall2027}</div>
                  <div className="metric-desc">2027 expected footfall</div>
                </div>
                <div>
                  <div className="metric-num">{SCALE_STATS.previousFootfall}</div>
                  <div className="metric-desc">Previous edition approx.</div>
                </div>
                <div>
                  <div className="metric-num">{SCALE_STATS.collegesOutreach}</div>
                  <div className="metric-desc">Medical colleges outreach</div>
                </div>
              </div>

              <ul className="clean-list">
                {SCALE_STATS.footfallIncludes.map((group) => (
                  <li key={group}>{group}</li>
                ))}
              </ul>

              <p className="footnote-text">{SCALE_STATS.disclaimer}</p>
            </div>

            <div className="info-panel">
              <h3>Partnerships &amp; Sponsorship Contacts</h3>
              <p className="lead-copy" style={{ marginTop: 12, fontSize: '0.96rem' }}>
                For over a decade since TRINITY’s formative years in 2011, <strong>Glenmark</strong>{' '}
                has stood beside the conference as a trusted partner, supporting its growth into a
                premier medical colloquium.
              </p>

              <ul className="clean-list">
                {PARTNERSHIP_BENEFITS.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>

              <div className="contacts-grid">
                {PR_CONTACTS.map((person) => (
                  <div key={person.name} className="contact-card">
                    <div className="contact-name">{person.name}</div>
                    <a
                      className="contact-phone tabular-nums"
                      href={`tel:${person.phone.replace(/\s+/g, '')}`}
                    >
                      <Phone size={13} strokeWidth={2} style={{ display: 'inline', marginRight: 5 }} />
                      {person.phone}
                    </a>
                  </div>
                ))}
              </div>
              <p className="footnote-text">
                Follow updates at <strong>{CONFERENCE_META.instagram}</strong>. Potential
                partnership benefits depend on mutually agreed terms.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

