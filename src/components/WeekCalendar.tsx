import type { HabitWeek } from '../lib/store';
import { formatRu, weekDateKeys, weekdayShort } from '../lib/dates';

export interface WeekCalendarProps {
  week: HabitWeek;
  today: string;
}

export function WeekCalendar({ week, today }: WeekCalendarProps) {
  const days = weekDateKeys(week.startDate);
  return (
    <div className="kl-week" role="list" aria-label="Календарь семи дней">
      {days.map((day) => {
        const marked = week.marks.includes(day);
        const isToday = day === today;
        const isFuture = day > today;
        const state = marked ? 'отмечено' : isFuture ? 'впереди' : 'без отметки';
        const className = [
          'kl-week-day',
          marked ? 'kl-week-day--done' : '',
          isToday ? 'kl-week-day--today' : '',
          isFuture ? 'kl-week-day--future' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <div
            key={day}
            role="listitem"
            className={className}
            aria-label={`${formatRu(day)}, ${state}${isToday ? ', сегодня' : ''}`}
          >
            <span className="kl-week-weekday">{weekdayShort(day)}</span>
            <span className="kl-week-number">{Number(day.slice(8, 10))}</span>
            <span className="kl-week-dot" aria-hidden="true">
              {marked ? '✓' : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}
