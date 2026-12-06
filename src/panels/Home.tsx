import type { FC } from 'react';
import {
  Panel,
  PanelHeader,
  Group,
  Header,
  Div,
  CardGrid,
  Card,
  Title,
  Text,
  Caption,
  Link,
  NavIdProps,
} from '@vkontakte/vkui';
import {
  Icon28CheckCircleOutline,
  Icon28MoonOutline,
  Icon28BookOutline,
  Icon28LinkOutline,
} from '@vkontakte/icons';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';

import { BrandHero } from '../components/BrandHero';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { COMMUNITY_URL } from '../data/community';
import { analytics } from '../lib/analytics';

interface SectionCard {
  path: string;
  title: string;
  text: string;
  icon: React.ReactNode;
}

const SECTIONS: SectionCard[] = [
  {
    path: '/today',
    title: 'Мой код дня',
    text: 'Одна небольшая привычка и семь спокойных дней. Отмечайте её в удобном темпе.',
    icon: <Icon28CheckCircleOutline className="kl-card-icon" />,
  },
  {
    path: '/sleep',
    title: 'Сон и дыхание',
    text: 'Практики на 2–5 минут и короткие записи о сне. Без диагнозов и оценок.',
    icon: <Icon28MoonOutline className="kl-card-icon" />,
  },
  {
    path: '/supplements',
    title: 'Навигатор по БАДам',
    text: 'Спокойный разбор веществ: что известно, что не доказано, что обсудить со специалистом.',
    icon: <Icon28BookOutline className="kl-card-icon" />,
  },
];

export const Home: FC<NavIdProps> = ({ id }) => {
  const routeNavigator = useRouteNavigator();

  return (
    <Panel id={id}>
      <PanelHeader>Код долголетия</PanelHeader>
      <Div>
        <BrandHero />
      </Div>
      <Group header={<Header size="s">Три инструмента — один спокойный ритм</Header>}>
        <CardGrid size="l">
          {SECTIONS.map((section) => (
            <Card
              key={section.path}
              mode="shadow"
              className="kl-section-card"
              role="button"
              tabIndex={0}
              onClick={() => routeNavigator.push(section.path)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  routeNavigator.push(section.path);
                }
              }}
            >
              <Div>
                {section.icon}
                <Title level="3" className="kl-card-title">
                  {section.title}
                </Title>
                <Text className="kl-card-text">{section.text}</Text>
              </Div>
            </Card>
          ))}
        </CardGrid>
      </Group>
      <Div>
        <Link
          href={COMMUNITY_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => analytics.track('community_link_click', { place: 'home' })}
        >
          <Icon28LinkOutline className="kl-inline-icon" /> Сообщество «Код долголетия»
        </Link>
      </Div>
      <MedicalDisclaimer />
      <Div>
        <Caption className="kl-muted">
          Подписка, репосты и уведомления — только по желанию. Основные функции доступны без них.
        </Caption>
      </Div>
    </Panel>
  );
};
