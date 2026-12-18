export type PracticeId = 'calm-exhale' | 'own-rhythm' | 'quiet-pause' | 'bed' | 'ease' | 'focus' | 'dawn' | 'desk';

export interface Practice {
  id: PracticeId;
  title: string;
  minutes: number;
  description: string;
  animated: boolean;
  rhythm?:[number,number];
}

export const PRACTICES: Practice[] = [
  {
    id: 'calm-exhale',rhythm:[3,3],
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
    description: 'Отдохните в тишине без счёта, анимации и звуковых подсказок.',
    animated: false,
  },
 {id:'bed',title:'Перед сном',minutes:5,animated:true,rhythm:[4,6],description:'Устройтесь лёжа или сидя. Расслабьте челюсть и плечи. Мягко отпускайте воздух, не стараясь выдохнуть до конца.'},
 {id:'ease',title:'Чтобы успокоиться',minutes:2,animated:true,rhythm:[3,4],description:'Поставьте стопы на пол. Почувствуйте опору. На выдохе отпустите напряжение в плечах.'},
 {id:'focus',title:'Перед важным делом',minutes:2,animated:true,rhythm:[4,4],description:'Выберите одну точку перед собой. Считайте выдохи до пяти и начинайте счёт заново. Если отвлеклись, вернитесь к одному.'},
 {id:'dawn',title:'После пробуждения',minutes:1,animated:true,rhythm:[2,3],description:'Сядьте удобно, выпрямитесь без усилия. Дышите тихо. Заметьте, как двигаются нижние рёбра.'},
 {id:'desk',title:'Перерыв за компьютером',minutes:3,animated:true,rhythm:[3,5],description:'Отведите взгляд от экрана. Опустите плечи, разожмите пальцы. Можно включить звук и следовать сигналам, не глядя на круг.'},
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
