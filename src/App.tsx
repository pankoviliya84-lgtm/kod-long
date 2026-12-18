import {Activity} from './panels/Activity';import {Breath} from './panels/Breath';
import { useEffect } from 'react';
import {
  SplitLayout,
  SplitCol,
  View,
  Root,
  Epic,
  Tabbar,
  TabbarItem,
  ScreenSpinner,
  useAdaptivity,
  ViewWidth,
  Group,
  Cell,
  Div,
  Title,
} from '@vkontakte/vkui';
import {
  Icon28CheckCircleOutline,
  Icon28MoonOutline,
  Icon28BookOutline,
  Icon28UserOutline,
  Icon28SunOutline,
} from '@vkontakte/icons';
import { useActiveVkuiLocation, useRouteNavigator } from '@vkontakte/vk-mini-apps-router';

import { PANELS, ROOT, VIEW, panelSection, type SectionId } from './routes';
import { AppDataProvider, useAppData } from './state/AppData';
import { analytics } from './lib/analytics';
import { Home } from './panels/Home';
import { Today } from './panels/Today';
import { Sleep } from './panels/Sleep';
import { Supplements } from './panels/Supplements';
import { SupplementCard } from './panels/SupplementCard';
import { Profile } from './panels/Profile';
import { NotFound } from './panels/NotFound';

const NAV_ITEMS: Array<{ section: SectionId; path: string; title: string; icon: React.ReactNode }> = [
  { section:'home',path:'/',title:'Главная',icon:<Icon28SunOutline/> },
  { section:'supplements',path:'/supplements',title:'БАДы',icon:<Icon28BookOutline/> },
  { section:'activity',path:'/activity',title:'Активность',icon:<Icon28CheckCircleOutline/> },
  { section:'breath',path:'/breath',title:'Дыхание',icon:<Icon28MoonOutline/> },
  { section: 'profile', path: '/profile', title: 'Профиль', icon: <Icon28UserOutline /> },
];

function AppShell() {
  const { panel: activePanel = PANELS.HOME, panelsHistory } = useActiveVkuiLocation();
  const { viewWidth } = useAdaptivity();
  const routeNavigator = useRouteNavigator();
  const { ready } = useAppData();
  const isDesktop = viewWidth !== undefined && viewWidth >= ViewWidth.SMALL_TABLET;
  const section = panelSection(activePanel);

  useEffect(() => {
    analytics.track('section_open', { section });
  }, [section]);

  if (!ready) return <ScreenSpinner/>;
  const view = (
    <View
      nav={VIEW}
      activePanel={activePanel}
      history={panelsHistory}
      onSwipeBack={() => routeNavigator.back()}
    >
      <Home id={PANELS.HOME} />
      <Activity id={PANELS.ACTIVITY} active={activePanel===PANELS.ACTIVITY}/>
      <Breath id={PANELS.BREATH} active={activePanel===PANELS.BREATH}/>
      <Today id={PANELS.TODAY} />
      <Sleep id={PANELS.SLEEP} active={activePanel === PANELS.SLEEP} />
      <Supplements id={PANELS.SUPPLEMENTS} />
      <SupplementCard id={PANELS.SUPPLEMENT_CARD} />
      <Profile id={PANELS.PROFILE} />
      <NotFound id={PANELS.NOT_FOUND} />
    </View>
  );

  if (isDesktop) {
    return (
      <div className="kl-brand">
        <SplitLayout popout={!ready ? <ScreenSpinner /> : undefined}>
          <SplitCol width={212} maxWidth={212} fixed>
            <Div>
              <Title level="2" className="kl-side-title">
                <Icon28SunOutline className="kl-side-logo" /> Код долголетия
              </Title>
            </Div>
            <Group>
              {NAV_ITEMS.map((item) => (
                <Cell
                  key={item.section}
                  activated={section === item.section}
                  onClick={() => routeNavigator.push(item.path)}
                  before={item.icon}
                >
                  {item.title}
                </Cell>
              ))}
            </Group>
          </SplitCol>
          <SplitCol>{view}</SplitCol>
        </SplitLayout>
      </div>
    );
  }

  const tabbar = (
    <Tabbar>
      {NAV_ITEMS.map((item) => (
        <TabbarItem
          key={item.section}
          selected={section === item.section}
          onClick={() => routeNavigator.push(item.path)}
          label={item.title}
        >
          {item.icon}
        </TabbarItem>
      ))}
    </Tabbar>
  );

  return (
    <div className="kl-brand">
      <SplitLayout popout={!ready ? <ScreenSpinner /> : undefined}>
        <SplitCol>
          <Epic activeStory={ROOT} tabbar={tabbar}>
            <Root nav={ROOT} activeView={VIEW}>
              {view}
            </Root>
          </Epic>
        </SplitCol>
      </SplitLayout>
    </div>
  );
}

export function App() {
  return (
    <AppDataProvider>
      <AppShell />
    </AppDataProvider>
  );
}
