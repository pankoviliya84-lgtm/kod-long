import { type HabitId, type GoalId, isHabitId, isGoalId } from '../data/habits';
import { type PracticeId, type SleepQuality, isPracticeId, isSleepQuality } from '../data/practices';
import { SUPPLEMENTS } from '../data/supplements';
import { addDays, isDateKey, isWithinWeek, weekDateKeys } from './dates';

export const SCHEMA_VERSION = 1;

// Ограничения подобраны под лимит VK Bridge storage (значение ≤ 4096 символов).
export const MAX_HISTORY_WEEKS = 8;
export const MAX_SLEEP_ENTRIES = 21;
export const MAX_PRACTICE_RUNS = 21;

export interface HabitWeek {
  habitId: HabitId;
  startDate: string;
  marks: string[];
}

export interface SleepEntry {
  date: string;
  bedtime: string | null;
  quality: SleepQuality | null;
}

export interface PracticeRun {
  date: string;
  practiceId: PracticeId;
  seconds: number;
  completed: boolean;
}

export interface AppState {
  version: typeof SCHEMA_VERSION;
  goal: GoalId | null;
  currentWeek: HabitWeek | null;
  history: HabitWeek[];
  sleep: SleepEntry[];
  practices: PracticeRun[];
  favorites: string[];
  animation: boolean;
  moves?: string[];
  saved?: string[];
  recent?: string[];
  sound?: boolean;
  duration?: number;
}

export function emptyState(): AppState {
  return {
    version: SCHEMA_VERSION,
    goal: null,
    currentWeek: null,
    history: [],
    sleep: [],
    practices: [],
    favorites: [],
    animation: true,
  };
}

function archiveWeek(state: AppState, week: HabitWeek | null): HabitWeek[] {
  if (!week || week.marks.length === 0) {
    return state.history;
  }
  return [week, ...state.history].slice(0, MAX_HISTORY_WEEKS);
}

export function startWeek(
  state: AppState,
  habitId: HabitId,
  goal: GoalId | null,
  today: string,
): AppState {
  return {
    ...state,
    goal,
    currentWeek: { habitId, startDate: today, marks: [] },
    history: archiveWeek(state, state.currentWeek),
  };
}

export function endWeek(state: AppState): AppState {
  return {
    ...state,
    currentWeek: null,
    history: archiveWeek(state, state.currentWeek),
  };
}

export function toggleMark(state: AppState, today: string): AppState {
  const week = state.currentWeek;
  if (!week || !isWithinWeek(today, week.startDate)) {
    return state;
  }
  const marks = week.marks.includes(today)
    ? week.marks.filter((m) => m !== today)
    : [...week.marks, today].sort();
  return { ...state, currentWeek: { ...week, marks } };
}

export function weekMarkCount(week: HabitWeek): number {
  return week.marks.length;
}

export function weekIsOver(week: HabitWeek, today: string): boolean {
  return today > addDays(week.startDate, 6);
}

export function addSleepEntry(state: AppState, entry: SleepEntry): AppState {
  const rest = state.sleep.filter((e) => e.date !== entry.date);
  const sleep = [entry, ...rest]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, MAX_SLEEP_ENTRIES);
  return { ...state, sleep };
}

export function addPracticeRun(state: AppState, run: PracticeRun): AppState {
  const practices = [run, ...state.practices].slice(0, MAX_PRACTICE_RUNS);
  return { ...state, practices };
}

export function toggleFavorite(state: AppState, slug: string): AppState {
  const favorites = state.favorites.includes(slug)
    ? state.favorites.filter((s) => s !== slug)
    : [...state.favorites, slug];
  return { ...state, favorites };
}

export function setAnimation(state: AppState, animation: boolean): AppState {
  return { ...state, animation };
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state);
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const KNOWN_SLUGS = new Set(SUPPLEMENTS.map((s) => s.slug));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseWeek(value: unknown): HabitWeek | null {
  if (!isRecord(value) || !isHabitId(value.habitId) || !isDateKey(value.startDate)) {
    return null;
  }
  if (!Array.isArray(value.marks)) {
    return null;
  }
  const week = weekDateKeys(value.startDate);
  const marks: string[] = [];
  for (const mark of value.marks) {
    if (!isDateKey(mark) || !week.includes(mark) || marks.includes(mark)) {
      return null;
    }
    marks.push(mark);
  }
  return { habitId: value.habitId, startDate: value.startDate, marks: marks.sort() };
}

function parseSleepEntry(value: unknown): SleepEntry | null {
  if (!isRecord(value) || !isDateKey(value.date)) {
    return null;
  }
  const bedtime = value.bedtime;
  if (bedtime !== null && (typeof bedtime !== 'string' || !TIME_RE.test(bedtime))) {
    return null;
  }
  const quality = value.quality;
  if (quality !== null && !isSleepQuality(quality)) {
    return null;
  }
  return { date: value.date, bedtime, quality };
}

function parsePracticeRun(value: unknown): PracticeRun | null {
  if (
    !isRecord(value) ||
    !isDateKey(value.date) ||
    !isPracticeId(value.practiceId) ||
    typeof value.seconds !== 'number' ||
    !Number.isInteger(value.seconds) ||
    value.seconds < 0 ||
    value.seconds > 3600 ||
    typeof value.completed !== 'boolean'
  ) {
    return null;
  }
  return {
    date: value.date,
    practiceId: value.practiceId,
    seconds: value.seconds,
    completed: value.completed,
  };
}

export function parseState(raw: unknown): AppState | null {
  if (!isRecord(raw) || raw.version !== SCHEMA_VERSION) {
    return null;
  }
  if (raw.goal !== null && !isGoalId(raw.goal)) {
    return null;
  }
  if (typeof raw.animation !== 'boolean') {
    return null;
  }

  let currentWeek: HabitWeek | null = null;
  if (raw.currentWeek !== null) {
    currentWeek = parseWeek(raw.currentWeek);
    if (!currentWeek) {
      return null;
    }
  }

  if (!Array.isArray(raw.history) || !Array.isArray(raw.sleep) || !Array.isArray(raw.practices) || !Array.isArray(raw.favorites)) {
    return null;
  }

  const history: HabitWeek[] = [];
  for (const item of raw.history) {
    const week = parseWeek(item);
    if (!week) {
      return null;
    }
    history.push(week);
  }

  const sleep: SleepEntry[] = [];
  for (const item of raw.sleep) {
    const entry = parseSleepEntry(item);
    if (!entry) {
      return null;
    }
    sleep.push(entry);
  }

  const practices: PracticeRun[] = [];
  for (const item of raw.practices) {
    const run = parsePracticeRun(item);
    if (!run) {
      return null;
    }
    practices.push(run);
  }

  const favorites: string[] = [];
  for (const item of raw.favorites) {
    if (typeof item !== 'string' || !KNOWN_SLUGS.has(item)) {
      return null;
    }
    if (!favorites.includes(item)) {
      favorites.push(item);
    }
  }

  return {
    version: SCHEMA_VERSION,
    goal: raw.goal,
    currentWeek,
    history: history.slice(0, MAX_HISTORY_WEEKS),
    sleep: sleep.slice(0, MAX_SLEEP_ENTRIES),
    practices: practices.slice(0, MAX_PRACTICE_RUNS),
    favorites,
    animation: raw.animation,
    ...(Array.isArray(raw.moves)?{moves:raw.moves.filter(x=>typeof x==='string' && /^\d{4}-\d{2}-\d{2}:(?:[0-9]|1[0-9])$/.test(x)).slice(0,30)}:{}),
    ...(Array.isArray(raw.saved)?{saved:raw.saved.filter(x=>typeof x==='string' && /^[a-z0-9-]{1,16}$/.test(x)).slice(0,28)}:{}),
    ...(Array.isArray(raw.recent)?{recent:raw.recent.filter(x=>typeof x==='string' && KNOWN_SLUGS.has(x)).slice(0,7)}:{}),
    ...(typeof raw.sound==='boolean'?{sound:raw.sound}:{}),
    ...(typeof raw.duration==='number' && [1,2,3,5].includes(raw.duration)?{duration:raw.duration}:{}),
  };
}

export interface ExportFile {
  app: 'kod-dolgoletiya';
  schemaVersion: typeof SCHEMA_VERSION;
  exportedAt: string;
  data: AppState;
}

export function makeExport(state: AppState): string {
  const file: ExportFile = {
    app: 'kod-dolgoletiya',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  return JSON.stringify(file, null, 2);
}

export function parseImport(text: string): AppState {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Файл не является корректным JSON.');
  }
  if (isRecord(raw) && raw.app === 'kod-dolgoletiya') {
    if (raw.schemaVersion !== SCHEMA_VERSION) {
      throw new Error('Неподдерживаемая версия схемы данных.');
    }
    raw = raw.data;
  }
  const state = parseState(raw);
  if (!state) {
    throw new Error('Записи не прошли проверку: структура или значения повреждены.');
  }
  return state;
}
