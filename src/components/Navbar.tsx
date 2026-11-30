import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import type { PageRoute } from '../data/trinityData';
import { soundEngine } from '../utils/soundEngine';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  theme?: 'dark' | 'light';
  isMuted: boolean;
  onToggleMute: () => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'events', label: 'Events' },
  { route: 'workshops', label: 'Workshops' },
  { route: 'orations', label: 'Orations' },
  { route: 'tedx', label: 'TEDx' },
];

export function Navbar({
  currentRoute,
  onNavigate,
  theme = 'light',
  isMuted,
  onToggleMute,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: PageRoute) => {
    soundEngine.playShutterClick();
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className={`site-header ${theme === 'dark' ? 'is-dark-header' : ''}`}>
      <div className="container nav-inner">
        <button
          type="button"
          className="brand-btn"
          onMouseEnter={() => soundEngine.playHoverPing()}
          onClick={() => handleSelect('home')}
          aria-label="TRINITY 2027 Home"
        >
          <svg
            className="brand-mark"
            viewBox="0 0 34 34"
            fill="none"
            aria-hidden="true"
          >
            <rect
              width="34"
              height="34"
              rx="7"
              fill={theme === 'dark' ? '#0B2233' : '#0D1F2D'}
              stroke={theme === 'dark' ? '#22D3EE' : 'none'}
              strokeOpacity="0.4"
            />
            <path d="M17 7L26.5 24.5H7.5L17 7Z" stroke="#FFFFFF" strokeWidth="1.75" />
            <circle cx="17" cy="19" r="2.5" fill={theme === 'dark' ? '#22D3EE' : '#965915'} />
          </svg>
          <span className="brand-text">
            <span className="brand-title">TRINITY 2027</span>
            <span className="brand-sub">LTMMC &amp; GH, Sion · 13th Edition</span>
          </span>
        </button>

        <div className="nav-right-cluster">
          <nav aria-label="Primary Navigation">
            <ul className="nav-links">
              {NAV_ITEMS.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <li key={item.route}>
                    <button
                      type="button"
                      className={`nav-link-btn ${active ? 'is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      onMouseEnter={() => soundEngine.playHoverPing()}
                      onClick={() => handleSelect(item.route)}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            className="audio-toggle-btn"
            aria-label={isMuted ? 'Unmute UI sound effects' : 'Mute UI sound effects'}
            aria-pressed={!isMuted}
            onClick={() => {
              onToggleMute();
            }}
            title={isMuted ? 'Enable surgical theater audio' : 'Mute UI audio'}
          >
            {isMuted ? (
              <VolumeX size={16} strokeWidth={2} />
            ) : (
              <Volume2 size={16} strokeWidth={2} />
            )}
            <span className="audio-toggle-label">{isMuted ? 'Muted' : 'Audio'}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => {
              soundEngine.playShutterClick();
              setMobileOpen((prev) => !prev);
            }}
          >
            {mobileOpen ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}
      >
        <ul className="mobile-nav-list">
          <li>
            <button
              type="button"
              className={`nav-link-btn ${currentRoute === 'home' ? 'is-active' : ''}`}
              aria-current={currentRoute === 'home' ? 'page' : undefined}
              onClick={() => handleSelect('home')}
            >
              Home
            </button>
          </li>
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <li key={item.route}>
                <button
                  type="button"
                  className={`nav-link-btn ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleSelect(item.route)}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}
