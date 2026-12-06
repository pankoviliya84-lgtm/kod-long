import { useEffect, type FC } from 'react';
import {
  Panel,
  PanelHeader,
  PanelHeaderButton,
  Group,
  Header,
  Div,
  Button,
  Title,
  Text,
  Caption,
  Link,
  Placeholder,
  NavIdProps,
} from '@vkontakte/vkui';
import {
  Icon28ChevronBack,
  Icon28FavoriteOutline,
  Icon28Favorite,
  Icon28LinkOutline,
} from '@vkontakte/icons';
import {
  useParams,
  useRouteNavigator,
  useFirstPageCheck,
} from '@vkontakte/vk-mini-apps-router';

import { useAppData } from '../state/AppData';
import { supplementBySlug } from '../data/supplements';
import { toggleFavorite } from '../lib/store';
import { formatRuWithYear } from '../lib/dates';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { analytics } from '../lib/analytics';

export const SupplementCard: FC<NavIdProps> = ({ id }) => {
  const params = useParams<'slug'>();
  const slug = params?.slug ?? '';
  const card = supplementBySlug(slug);
  const { state, update } = useAppData();
  const routeNavigator = useRouteNavigator();
  const isFirstPage = useFirstPageCheck();

  useEffect(() => {
    if (card) {
      analytics.track('card_open', { slug: card.slug });
    }
  }, [card]);

  if (!card) {
    return (
      <Panel id={id}>
        <PanelHeader>Карточка</PanelHeader>
        <Placeholder
          title="Карточка не найдена"
          stretched
          action={
            <Button size="l" mode="secondary" onClick={() => routeNavigator.push('/supplements')}>
              Ко всем карточкам
            </Button>
          }
        />
      </Panel>
    );
  }

  const favorite = state.favorites.includes(card.slug);

  return (
    <Panel id={id}>
      <PanelHeader
        before={
          <PanelHeaderButton
            aria-label="Назад"
            onClick={() => (isFirstPage ? routeNavigator.push('/supplements') : routeNavigator.back())}
          >
            <Icon28ChevronBack />
          </PanelHeaderButton>
        }
      >
        Карточка вещества
      </PanelHeader>

      <Group>
        <Div>
          <Title level="2" className="kl-question">
            {card.title}
          </Title>
          <Text className="kl-card-text">{card.summary}</Text>
          <Caption className="kl-muted">
            Дата проверки карточки: {formatRuWithYear(card.reviewedAt)}
          </Caption>
        </Div>
        <Div className="kl-actions">
          <Button
            size="l"
            mode="secondary"
            stretched
            before={favorite ? <Icon28Favorite /> : <Icon28FavoriteOutline />}
            onClick={() => update((s) => toggleFavorite(s, card.slug))}
          >
            {favorite ? 'В избранном' : 'Сохранить в избранное'}
          </Button>
          {card.relatedPostUrl !== null && (
            <Button
              size="l"
              mode="secondary"
              stretched
              before={<Icon28LinkOutline />}
              href={card.relatedPostUrl}
              target="_blank"
              onClick={() => analytics.track('community_link_click', { slug: card.slug })}
            >
              Читать материал в группе
            </Button>
          )}
        </Div>
      </Group>

      <Group header={<Header size="s">Что это и где встречается в пище?</Header>}>
        <Div>
          <Text>{card.foodSources}</Text>
        </Div>
      </Group>

      <Group header={<Header size="s">Когда это бывает полезно?</Header>}>
        <Div>
          <Text>{card.whereUseful}</Text>
          <Caption className="kl-muted kl-after-mark">
            Формулировка «может быть полезно при определённых показаниях» означает, что решение
            принимается индивидуально со специалистом.
          </Caption>
        </Div>
      </Group>

      <Group header={<Header size="s">Что пока не доказано?</Header>}>
        <Div>
          <Text>{card.whatIsNotProven}</Text>
        </Div>
      </Group>

      <Group header={<Header size="s">Что обсудить со специалистом?</Header>}>
        <Div>
          <Text>{card.discussWithProfessional}</Text>
        </Div>
      </Group>

      <Group header={<Header size="s">Источники</Header>}>
        {card.references.map((reference) => (
          <Div key={reference.url}>
            <Link href={reference.url} target="_blank" rel="noopener noreferrer">
              {reference.title}
            </Link>
            <Caption className="kl-muted">{reference.publisher}</Caption>
          </Div>
        ))}
        <Div>
          <Caption className="kl-muted">
            Материалы основаны на обзорных документах NIH ODS. Доказательность различается для
            разных показаний; карточка не содержит дозировок и индивидуальных назначений.
          </Caption>
        </Div>
      </Group>

      <MedicalDisclaimer />
    </Panel>
  );
};
