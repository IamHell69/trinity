import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { ScheduleSlot } from '../data/trinityData';

interface MiniCalendarProps {
  sectionLabel: string;
  slots: ScheduleSlot[];
  selectedDay: number | null;
  selectedItemId: string | null;
  onSelectDay: (day: number | null) => void;
  onSelectSlot: (slot: ScheduleSlot) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// February 2027 starts on Monday (Feb 1, 2027) and has 28 days.
const FEB_2027_DAYS = Array.from({ length: 28 }, (_, idx) => idx + 1);

export function MiniCalendar({
  sectionLabel,
  slots,
  selectedDay,
  selectedItemId,
  onSelectDay,
  onSelectSlot,
}: MiniCalendarProps) {
  const activeDaysSet = new Set(slots.map((slot) => slot.dayNumber));
  const filteredSlots =
    selectedDay === null ? slots : slots.filter((slot) => slot.dayNumber === selectedDay);

  return (
    <aside className="calendar-panel" aria-label={`${sectionLabel} Calendar`}>
      <div className="calendar-head">
        <div>
          <h2 className="calendar-month">February 2027</h2>
          <span className="schedule-note">Conference window: Feb 1 – Feb 6</span>
        </div>
        {selectedDay !== null && (
          <button
            type="button"
            className="calendar-reset-btn"
            onClick={() => onSelectDay(null)}
          >
            All 6 days
          </button>
        )}
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="calendar-grid" role="grid" aria-label="February 2027 conference dates">
        {FEB_2027_DAYS.map((day) => {
          const isConferenceDay = day >= 1 && day <= 6;
          const hasSessions = activeDaysSet.has(day);
          const isSelected = selectedDay === day;

          if (!isConferenceDay) {
            return (
              <span key={day} className="calendar-cell tabular-nums">
                {day}
              </span>
            );
          }

          return (
            <button
              key={day}
              type="button"
              className={`calendar-cell tabular-nums is-conference-day ${
                isSelected ? 'is-active-day' : ''
              }`}
              aria-label={`February ${day}, 2027${hasSessions ? ' — scheduled sessions' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onSelectDay(isSelected ? null : day)}
            >
              <span>{day}</span>
              {hasSessions && <span className="calendar-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="schedule-list-wrap">
        <div className="schedule-list-heading">
          <h3>
            {selectedDay === null
              ? `${sectionLabel} Schedule`
              : `Feb ${selectedDay}, 2027`}
          </h3>
          <span className="schedule-note">Provisional times · IST</span>
        </div>

        <div className="schedule-slot-list">
          {filteredSlots.map((slot) => {
            const isHighlighted = selectedItemId === slot.itemId;
            return (
              <button
                key={slot.id}
                type="button"
                className={`schedule-slot-btn ${isHighlighted ? 'is-highlighted' : ''}`}
                onClick={() => onSelectSlot(slot)}
              >
                <div className="slot-date-time tabular-nums">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <CalendarDays size={13} strokeWidth={2} />
                    {slot.dayLabel}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={13} strokeWidth={2} />
                    {slot.time}
                  </span>
                </div>
                <div className="slot-title">{slot.title}</div>
                <div className="slot-venue">
                  <MapPin size={12} strokeWidth={2} style={{ display: 'inline', marginRight: 4 }} />
                  {slot.venue}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

