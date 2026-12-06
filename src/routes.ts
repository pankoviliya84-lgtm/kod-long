import {
  createHashRouter,
  createPanel,
  createRoot,
  createView,
  RoutesConfig,
} from '@vkontakte/vk-mini-apps-router';

export const ROOT = 'main_root';
export const VIEW = 'main_view';

export const PANELS = {
  HOME: 'home',
  TODAY: 'today',
  SLEEP: 'sleep',
  SUPPLEMENTS: 'supplements',
  SUPPLEMENT_CARD: 'supplement_card',
  PROFILE: 'profile',
  NOT_FOUND: 'not_found',
} as const;

export type PanelId = (typeof PANELS)[keyof typeof PANELS];

export const routes = RoutesConfig.create([
  createRoot(ROOT, [
    createView(VIEW, [
      createPanel(PANELS.HOME, '/'),
      createPanel(PANELS.TODAY, '/today'),
      createPanel(PANELS.SLEEP, '/sleep'),
      createPanel(PANELS.SUPPLEMENTS, '/supplements'),
      createPanel(PANELS.SUPPLEMENT_CARD, '/supplements/:slug', [], ['slug'] as const),
      createPanel(PANELS.PROFILE, '/profile'),
      createPanel(PANELS.NOT_FOUND, '/404'),
    ]),
  ]),
]);

export function makeRouter() {
  return createHashRouter(routes.getRoutes());
}

export type SectionId = 'home' | 'today' | 'sleep' | 'supplements' | 'profile';

export function panelSection(panel: string): SectionId {
  switch (panel) {
    case PANELS.TODAY:
      return 'today';
    case PANELS.SLEEP:
      return 'sleep';
    case PANELS.SUPPLEMENTS:
    case PANELS.SUPPLEMENT_CARD:
      return 'supplements';
    case PANELS.PROFILE:
      return 'profile';
    default:
      return 'home';
  }
}
