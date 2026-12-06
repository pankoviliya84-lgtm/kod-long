import { afterEach, describe, expect, it } from 'vitest';
import {
  addDays,
  isDateKey,
  isWeekOver,
  isWithinWeek,
  toDateKey,
  todayKey,
  weekDateKeys,
} from '../dates';

const ORIGINAL_TZ = process.env.TZ;

afterEach(() => {
  process.env.TZ = ORIGINAL_TZ;
});

describe('dates', () => {
  it('форматирует локальную дату, а не UTC', () => {
    process.env.TZ = 'Pacific/Kiritimati'; // UTC+14
    const date = new Date('2026-12-06T10:00:00Z'); // здесь уже 7 декабря
    expect(toDateKey(date)).toBe('2026-12-07');

    process.env.TZ = 'Pacific/Midway'; // UTC-11
    expect(toDateKey(date)).toBe('2026-12-05');
  });

  it('todayKey совпадает с локальной датой', () => {
    process.env.TZ = 'Asia/Vladivostok';
    expect(todayKey()).toBe(toDateKey(new Date()));
  });

  it('addDays переходит через границы месяца и года', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29'); // високосный
    expect(addDays('2026-12-06', -6)).toBe('2026-11-30');
  });

  it('addDays устойчив к переходу на летнее время', () => {
    process.env.TZ = 'America/New_York';
    expect(addDays('2026-03-07', 1)).toBe('2026-03-08'); // весна: -1 час
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02'); // осень: +1 час
  });

  it('неделя содержит ровно 7 локальных дат', () => {
    const week = weekDateKeys('2026-12-06');
    expect(week).toHaveLength(7);
    expect(week[0]).toBe('2026-12-06');
    expect(week[6]).toBe('2026-12-12');
    expect(isWithinWeek('2026-12-12', '2026-12-06')).toBe(true);
    expect(isWithinWeek('2026-12-13', '2026-12-06')).toBe(false);
    expect(isWeekOver('2026-12-06', '2026-12-12')).toBe(false);
    expect(isWeekOver('2026-12-06', '2026-12-13')).toBe(true);
  });

  it('валидирует ключи дат', () => {
    expect(isDateKey('2026-12-06')).toBe(true);
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('2026-13-01')).toBe(false);
    expect(isDateKey('06.12.2026')).toBe(false);
    expect(isDateKey(20261206)).toBe(false);
  });
});
