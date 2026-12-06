import { describe, expect, it } from 'vitest';
import {
  MAX_HISTORY_WEEKS,
  addPracticeRun,
  addSleepEntry,
  emptyState,
  endWeek,
  makeExport,
  parseImport,
  parseState,
  serializeState,
  startWeek,
  toggleFavorite,
  toggleMark,
  weekIsOver,
  weekMarkCount,
} from '../store';
import { addDays } from '../dates';

const TODAY = '2026-12-06';

function weekStarted() {
  return startWeek(emptyState(), 'walk10', 'movement', TODAY);
}

describe('привычка: отметки', () => {
  it('одна отметка в день, повторное нажатие отменяет, а не дублирует', () => {
    let state = weekStarted();
    state = toggleMark(state, TODAY);
    expect(state.currentWeek?.marks).toEqual([TODAY]);
    state = toggleMark(state, TODAY);
    expect(state.currentWeek?.marks).toEqual([]);
    state = toggleMark(state, TODAY);
    state = toggleMark(state, TODAY);
    expect(state.currentWeek?.marks).toEqual([]);
  });

  it('разные дни дают разные отметки без дубликатов', () => {
    let state = weekStarted();
    state = toggleMark(state, TODAY);
    state = toggleMark(state, addDays(TODAY, 1));
    state = toggleMark(state, addDays(TODAY, 1)); // отмена
    state = toggleMark(state, addDays(TODAY, 1));
    expect(state.currentWeek?.marks).toEqual([TODAY, addDays(TODAY, 1)]);
    expect(weekMarkCount(state.currentWeek!)).toBe(2);
  });

  it('отметка вне текущей недели игнорируется', () => {
    let state = weekStarted();
    state = toggleMark(state, addDays(TODAY, 7));
    state = toggleMark(state, addDays(TODAY, -1));
    expect(state.currentWeek?.marks).toEqual([]);
  });

  it('неделя завершается на 8-й день, пропуски не обнуляют отметки', () => {
    let state = weekStarted();
    state = toggleMark(state, TODAY);
    state = toggleMark(state, addDays(TODAY, 3));
    expect(weekIsOver(state.currentWeek!, addDays(TODAY, 6))).toBe(false);
    expect(weekIsOver(state.currentWeek!, addDays(TODAY, 7))).toBe(true);
    expect(weekMarkCount(state.currentWeek!)).toBe(2);
  });

  it('смена привычки сохраняет прошлую неделю в истории', () => {
    let state = weekStarted();
    state = toggleMark(state, TODAY);
    state = startWeek(state, 'breathe2', 'calm', addDays(TODAY, 1));
    expect(state.currentWeek?.habitId).toBe('breathe2');
    expect(state.history).toHaveLength(1);
    expect(state.history[0].marks).toEqual([TODAY]);
    expect(state.history[0].habitId).toBe('walk10');
  });

  it('endWeek архивирует неделю и открывает онбординг', () => {
    let state = weekStarted();
    state = toggleMark(state, TODAY);
    state = endWeek(state);
    expect(state.currentWeek).toBeNull();
    expect(state.history).toHaveLength(1);
  });

  it('пустая неделя не засоряет историю, история ограничена', () => {
    let state = weekStarted();
    state = endWeek(state);
    expect(state.history).toHaveLength(0);

    for (let i = 0; i < MAX_HISTORY_WEEKS + 3; i += 1) {
      const day = addDays(TODAY, i * 7);
      state = startWeek(state, 'walk10', 'movement', day);
      state = toggleMark(state, day);
    }
    state = endWeek(state);
    expect(state.history.length).toBeLessThanOrEqual(MAX_HISTORY_WEEKS);
  });
});

describe('сон и практики', () => {
  it('запись сна за день заменяется, а не дублируется', () => {
    let state = emptyState();
    state = addSleepEntry(state, { date: TODAY, bedtime: '23:00', quality: 'calm' });
    state = addSleepEntry(state, { date: TODAY, bedtime: '23:30', quality: 'mixed' });
    expect(state.sleep).toHaveLength(1);
    expect(state.sleep[0]).toEqual({ date: TODAY, bedtime: '23:30', quality: 'mixed' });
  });

  it('практики накапливаются', () => {
    let state = emptyState();
    state = addPracticeRun(state, {
      date: TODAY,
      practiceId: 'calm-exhale',
      seconds: 120,
      completed: true,
    });
    expect(state.practices).toHaveLength(1);
  });

  it('избранное переключается', () => {
    let state = emptyState();
    state = toggleFavorite(state, 'vitamin-d');
    expect(state.favorites).toEqual(['vitamin-d']);
    state = toggleFavorite(state, 'vitamin-d');
    expect(state.favorites).toEqual([]);
  });
});

describe('сериализация и валидация', () => {
  it('сохранение и загрузка дают то же состояние', () => {
    let state = weekStarted();
    state = toggleMark(state, TODAY);
    state = addSleepEntry(state, { date: TODAY, bedtime: '22:30', quality: 'hard' });
    state = toggleFavorite(state, 'iron');
    const restored = parseState(JSON.parse(serializeState(state)));
    expect(restored).toEqual(state);
  });

  it('повреждённые данные отвергаются', () => {
    expect(parseState(null)).toBeNull();
    expect(parseState({})).toBeNull();
    expect(parseState({ ...emptyState(), version: 2 })).toBeNull();
    expect(parseState({ ...emptyState(), animation: 'yes' })).toBeNull();
    expect(parseState({ ...emptyState(), currentWeek: { habitId: 'unknown', startDate: TODAY, marks: [] } })).toBeNull();
    expect(parseState({ ...emptyState(), currentWeek: { habitId: 'walk10', startDate: TODAY, marks: ['не дата'] } })).toBeNull();
    expect(parseState({ ...emptyState(), sleep: [{ date: TODAY, bedtime: '25:00', quality: null }] })).toBeNull();
    expect(parseState({ ...emptyState(), favorites: ['no-such-slug'] })).toBeNull();
  });

  it('отметка вне недели отвергается при загрузке', () => {
    const state = weekStarted();
    const broken = {
      ...state,
      currentWeek: { ...state.currentWeek!, marks: [addDays(TODAY, 9)] },
    };
    expect(parseState(broken)).toBeNull();
  });

  it('импорт принимает файл экспорта и голое состояние', () => {
    const state = weekStarted();
    const exported = makeExport(state);
    expect(parseImport(exported)).toEqual(state);
    expect(parseImport(serializeState(state))).toEqual(state);
  });

  it('импорт отклоняет мусор с понятной ошибкой', () => {
    expect(() => parseImport('не json')).toThrow('JSON');
    expect(() => parseImport('{"version": 99}')).toThrow();
    const badExport = JSON.stringify({ app: 'kod-dolgoletiya', schemaVersion: 99, data: emptyState() });
    expect(() => parseImport(badExport)).toThrow('версия');
  });

  it('сериализованное состояние типовой недели помещается в лимит VK storage', () => {
    let state = weekStarted();
    for (let i = 0; i < 7; i += 1) {
      state = toggleMark(state, addDays(TODAY, i));
    }
    for (let i = 0; i < 21; i += 1) {
      state = addSleepEntry(state, { date: addDays(TODAY, -i), bedtime: '23:00', quality: 'calm' });
      state = addPracticeRun(state, { date: addDays(TODAY, -i), practiceId: 'quiet-pause', seconds: 300, completed: true });
    }
    expect(serializeState(state).length).toBeLessThanOrEqual(4096);
  });
});
