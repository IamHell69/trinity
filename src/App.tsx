import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import {
  CONFERENCE_META,
  EVENTS_LIST,
  EVENT_SCHEDULE,
  ORATORS_LIST,
  ORATION_SCHEDULE,
  WORKSHOPS_LIST,
  WORKSHOP_SCHEDULE,
  type PageRoute,
} from './data/trinityData';
import { DirectorySchedulePage, type DirectoryEntry } from './pages/DirectorySchedulePage';
import { HomePage } from './pages/HomePage';
import { TedxPage } from './pages/TedxPage';
import { soundEngine } from './utils/soundEngine';

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'events' || hash === 'workshops' || hash === 'orations' || hash === 'tedx') {
    return hash;
  }
  return 'home';
}

const EVENT_ENTRIES: DirectoryEntry[] = EVENTS_LIST.map((ev) => ({
  id: ev.id,
  indexLabel: ev.number,
  title: ev.name,
  tag: ev.category,
  description: ev.summary,
  note: ev.brochureNote,
}));

const WORKSHOP_ENTRIES: DirectoryEntry[] = WORKSHOPS_LIST.map((ws) => ({
  id: ws.id,
  indexLabel: ws.number,
  title: ws.name,
  tag: ws.subtitle,
  description: ws.summary,
}));

const ORATION_ENTRIES: DirectoryEntry[] = ORATORS_LIST.map((orator) => ({
  id: orator.id,
  title: orator.name,
  tag: orator.honorific,
  description: orator.role,
  filterGroup: orator.group,
}));

const ORATION_FILTERS = [
  { key: 'all', label: `All Orators (${ORATORS_LIST.length})` },
  { key: 'distinguished', label: 'Keynote Luminaries' },
  { key: 'padma', label: 'Padma Awardees' },
  { key: 'clinical', label: 'Researchers & Armed Forces' },
];

export function App() {
  const [route, setRoute] = useState<PageRoute>(parseHashRoute);
  const [routeDay, setRouteDay] = useState<number | null>(null);
  const [routeItemId, setRouteItemId] = useState<string | null>(null);
  const [showIntro, setShowIntro] = useState<boolean>(() => parseHashRoute() === 'home');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) {
        soundEngine.playShutterClick();
      }
      return next;
    });
  };

  const handleNavigate = (
    nextRoute: PageRoute,
    options?: { day?: number; itemId?: string },
  ) => {
    setRoute(nextRoute);
    setRouteDay(options?.day ?? null);
    setRouteItemId(options?.itemId ?? null);
    window.location.hash = nextRoute === 'home' ? '/' : `/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const isHomeDark = route === 'home';

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Navbar
        currentRoute={route}
        onNavigate={(r) => handleNavigate(r)}
        theme={isHomeDark ? 'dark' : 'light'}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      <main id="main-content">
        {route === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            showIntro={showIntro}
            onIntroComplete={() => setShowIntro(false)}
            onReplayIntro={() => {
              window.scrollTo({ top: 0, behavior: 'auto' });
              setShowIntro(true);
            }}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        )}

        {route === 'events' && (
          <DirectorySchedulePage
            key={`events-${routeDay ?? 'all'}-${routeItemId ?? 'default'}`}
            title="The Events of TRINITY"
            subtitle="Eight competitive academic events designed to encourage scientific inquiry, sharpen diagnostic reasoning, and foster meaningful exchange across medical disciplines."
            sectionLabel="Events"
            items={EVENT_ENTRIES}
            slots={EVENT_SCHEDULE}
            initialDay={routeDay}
            initialItemId={routeItemId}
          />
        )}

        {route === 'workshops' && (
          <DirectorySchedulePage
            key={`workshops-${routeDay ?? 'all'}-${routeItemId ?? 'default'}`}
            title="Hands-on Workshops"
            subtitle="Seven meticulously curated practical training modules bridging theoretical medical knowledge and clinical practice under expert faculty mentorship."
            sectionLabel="Workshops"
            items={WORKSHOP_ENTRIES}
            slots={WORKSHOP_SCHEDULE}
            initialDay={routeDay}
            initialItemId={routeItemId}
          />
        )}

        {route === 'orations' && (
          <DirectorySchedulePage
            key={`orations-${routeDay ?? 'all'}-${routeItemId ?? 'default'}`}
            title="Orations & Eminent Orators"
            subtitle="Keynote addresses and orations delivered by distinguished statesmen, Padma awardees, clinician-scientists, and humanitarian pioneers from previous TRINITY editions, alongside 2027 keynote calendar slots."
            sectionLabel="Orations"
            items={ORATION_ENTRIES}
            slots={ORATION_SCHEDULE}
            filters={ORATION_FILTERS}
            initialDay={routeDay}
            initialItemId={routeItemId}
          />
        )}

        {route === 'tedx' && <TedxPage />}
      </main>

      <footer className={`site-footer ${isHomeDark ? 'is-dark-footer' : ''}`}>
        <div className="container footer-inner">
          <div>
            <strong>{CONFERENCE_META.name}</strong> · {CONFERENCE_META.edition} ·{' '}
            {CONFERENCE_META.institution} ({CONFERENCE_META.affiliation})
          </div>
          <div className="footer-nav" aria-label="Footer navigation">
            <button type="button" className="footer-link-btn" onClick={() => handleNavigate('home')}>
              Home
            </button>
            <button type="button" className="footer-link-btn" onClick={() => handleNavigate('events')}>
              Events
            </button>
            <button type="button" className="footer-link-btn" onClick={() => handleNavigate('workshops')}>
              Workshops
            </button>
            <button type="button" className="footer-link-btn" onClick={() => handleNavigate('orations')}>
              Orations
            </button>
            <button type="button" className="footer-link-btn" onClick={() => handleNavigate('tedx')}>
              TEDx
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
