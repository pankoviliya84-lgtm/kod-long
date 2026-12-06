export type GoalId = 'sleep' | 'movement' | 'nutrition' | 'calm';

export interface Goal {
  id: GoalId;
  title: string;
}

export const GOALS: Goal[] = [
  { id: 'sleep', title: 'Сон' },
  { id: 'movement', title: 'Движение' },
  { id: 'nutrition', title: 'Питание' },
  { id: 'calm', title: 'Спокойная пауза' },
];

export type HabitId = 'walk10' | 'move2' | 'bedtime' | 'dinner' | 'breathe2';

export interface Habit {
  id: HabitId;
  title: string;
  cardText: string;
  afterMark: string;
}

export const HABITS: Habit[] = [
  {
    id: 'walk10',
    title: 'Пройтись 10 минут',
    cardText: 'Найдите удобные 10 минут для прогулки.',
    afterMark: 'Готово. Как вы себя чувствуете после прогулки?',
  },
  {
    id: 'move2',
    title: 'Размяться 2 минуты',
    cardText: 'Встаньте и мягко подвигайтесь после долгого сидения.',
    afterMark: 'Короткая пауза тоже считается.',
  },
  {
    id: 'bedtime',
    title: 'Подготовиться ко сну',
    cardText: 'Выберите спокойное время начала вечернего ритуала.',
    afterMark: 'Отметили ритуал. Завтра можно повторить.',
  },
  {
    id: 'dinner',
    title: 'Продумать ужин',
    cardText: 'Решите заранее, что будет удобно съесть вечером.',
    afterMark: 'План готов. Он может быть простым.',
  },
  {
    id: 'breathe2',
    title: 'Сделать паузу',
    cardText: 'Уделите две минуты спокойному дыханию без усилия.',
    afterMark: 'Пауза завершена. Продолжайте день в своём темпе.',
  },
];

export function habitById(id: string): Habit | undefined {
  return HABITS.find((h) => h.id === id);
}

export function isHabitId(id: unknown): id is HabitId {
  return typeof id === 'string' && HABITS.some((h) => h.id === id);
}

export function isGoalId(id: unknown): id is GoalId {
  return typeof id === 'string' && GOALS.some((g) => g.id === id);
}
