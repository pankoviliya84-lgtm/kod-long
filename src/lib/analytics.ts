// Аналитика выключена по умолчанию. Разрешены только агрегированные события
// без пользовательских записей, текстов и идентификаторов.
export type AnalyticsEvent =
  | 'section_open'
  | 'practice_start'
  | 'practice_complete'
  | 'habit_mark'
  | 'card_open'
  | 'community_link_click';

export type AnalyticsParams = Record<string, string | number | boolean>;

export interface AnalyticsAdapter {
  track(event: AnalyticsEvent, params?: AnalyticsParams): void;
}

export const noopAnalytics: AnalyticsAdapter = {
  track() {
    // намеренно пусто: безопасная реализация по умолчанию
  },
};

export const analytics: AnalyticsAdapter = noopAnalytics;
