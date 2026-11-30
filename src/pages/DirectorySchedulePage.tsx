import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { MiniCalendar } from '../components/MiniCalendar';
import type { ScheduleSlot } from '../data/trinityData';
import { soundEngine } from '../utils/soundEngine';

export interface DirectoryEntry {
  id: string;
  indexLabel?: string;
  title: string;
  tag?: string;
  description: string;
  note?: string;
  filterGroup?: string;
}

interface FilterTab {
  key: string;
  label: string;
}

interface DirectorySchedulePageProps {
  title: string;
  subtitle: string;
  sectionLabel: string;
  items: DirectoryEntry[];
  slots: ScheduleSlot[];
  filters?: FilterTab[];
  initialDay?: number | null;
  initialItemId?: string | null;
}

export function DirectorySchedulePage({
  title,
  subtitle,
  sectionLabel,
  items,
  slots,
  filters,
  initialDay = null,
  initialItemId = null,
}: DirectorySchedulePageProps) {
  const [selectedDay, setSelectedDay] = useState<number | null>(initialDay);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    initialItemId ?? items[0]?.id ?? null,
  );
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const visibleItems =
    activeFilter === 'all'
      ? items
      : items.filter((item) => item.filterGroup === activeFilter);

  const handleSelectItem = (itemId: string) => {
    soundEngine.playShutterClick();
    setSelectedItemId(itemId);
    const matchingSlot = slots.find((s) => s.itemId === itemId);
    if (matchingSlot) {
      setSelectedDay(matchingSlot.dayNumber);
    }
  };

  const handleSelectSlot = (slot: ScheduleSlot) => {
    soundEngine.playShutterClick();
    setSelectedItemId(slot.itemId);
    setActiveFilter('all');
    const targetEl = document.getElementById(`item-${slot.itemId}`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="home-enter">
      <section className="page-header-band">
        <div className="container">
          <div className="page-header-inner">
            <div>
              <h1 className="page-h1">{title}</h1>
              <p className="page-subtitle">{subtitle}</p>
            </div>
            <div className="pane-badge tabular-nums">
              <CalendarDays size={14} strokeWidth={2} />
              1 – 6 February 2027 · LTMMC &amp; GH, Sion
            </div>
          </div>

          {filters && filters.length > 0 && (
            <div className="filter-row" role="tablist" aria-label={`Filter ${sectionLabel}`}>
              {filters.map((f) => {
                const isSelected = activeFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`day-tab-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setActiveFilter(f.key)}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="directory-calendar-section">
        <div className="container">
          <div className="directory-calendar-grid">
            {/* Left Side: Detailed List */}
            <div className="directory-list" aria-label={`${sectionLabel} list`}>
              {visibleItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                const itemSlot = slots.find((s) => s.itemId === item.id);

                return (
                  <button
                    key={item.id}
                    id={`item-${item.id}`}
                    type="button"
                    className={`directory-item ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectItem(item.id)}
                  >
                    <div className="directory-item-top">
                      <div className="directory-item-title-group">
                        {item.indexLabel && (
                          <span className="directory-index tabular-nums">{item.indexLabel}</span>
                        )}
                        <h2 className="directory-title">{item.title}</h2>
                      </div>
                      {item.tag && <span className="directory-tag">{item.tag}</span>}
                    </div>

                    <p className="directory-summary">{item.description}</p>
                    {item.note && (
                      <p className="footnote-text" style={{ marginTop: 8 }}>
                        {item.note}
                      </p>
                    )}

                    {itemSlot && (
                      <div className="directory-schedule-hint tabular-nums">
                        <span>
                          <CalendarDays size={14} strokeWidth={2} />
                          {itemSlot.dayLabel}, 2027
                        </span>
                        <span>
                          <Clock size={14} strokeWidth={2} />
                          {itemSlot.time}
                        </span>
                        <span>
                          <MapPin size={14} strokeWidth={2} />
                          {itemSlot.venue}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Side: Small Calendar + Dates & Times */}
            <MiniCalendar
              sectionLabel={sectionLabel}
              slots={slots}
              selectedDay={selectedDay}
              selectedItemId={selectedItemId}
              onSelectDay={setSelectedDay}
              onSelectSlot={handleSelectSlot}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
