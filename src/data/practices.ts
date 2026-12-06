export type PracticeId = 'calm-exhale' | 'own-rhythm' | 'quiet-pause';

export interface Practice {
  id: PracticeId;
  title: string;
  minutes: number;
  description: string;
  animated: boolean;
}

export const PRACTICES: Practice[] = [
  {
    id: 'calm-exhale',
    title: 'Спокойный выдох',
    minutes: 2,
    description:
      'Мягкая визуальная подсказка. Без задержки дыхания и обязательной частоты — следуйте за кругом, только если это комфортно.',
    animated: true,
  },
  {
    id: 'own-rhythm',
    title: 'В своём ритме',
    minutes: 3,
    description: 'Нейтральный таймер без навязанной частоты. Дышите так, как удобно именно вам.',
    animated: false,
  },
  {
    id: 'quiet-pause',
    title: 'Тихая пауза',
    minutes: 5,
    description: 'Пять минут спокойной паузы без анимации.',
    animated: false,
  },
];

export function practiceById(id: string): Practice | undefined {
  return PRACTICES.find((p) => p.id === id);
}

export function isPracticeId(id: unknown): id is PracticeId {
  return typeof id === 'string' && PRACTICES.some((p) => p.id === id);
}

export const SLEEP_QUALITIES = ['calm', 'mixed', 'hard'] as const;
export type SleepQuality = (typeof SLEEP_QUALITIES)[number];

export const SLEEP_QUALITY_LABELS: Record<SleepQuality, string> = {
  calm: 'спокойно',
  mixed: 'по-разному',
  hard: 'трудно',
};

export function isSleepQuality(v: unknown): v is SleepQuality {
  return typeof v === 'string' && (SLEEP_QUALITIES as readonly string[]).includes(v);
}
