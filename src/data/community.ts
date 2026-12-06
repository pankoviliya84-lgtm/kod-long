export const COMMUNITY_URL: string =
  import.meta.env.VITE_COMMUNITY_URL ?? 'https://vk.ru/kodlong';

// URL постов сообщества для кнопок «Читать материал в группе».
// null означает, что ссылки ещё нет: кнопка скрывается, мёртвых ссылок не остаётся.
export const COMMUNITY_POSTS: Record<string, string | null> = {
  eveningRitual: null,
  vitaminD: null,
  breathing: null,
};
