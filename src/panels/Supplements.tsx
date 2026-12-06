import { useMemo, useState, type FC } from 'react';
import {
  Panel,
  PanelHeader,
  Group,
  Header,
  Div,
  Search,
  CardGrid,
  Card,
  Title,
  Text,
  Button,
  Placeholder,
  NavIdProps,
} from '@vkontakte/vkui';
import { Icon28FavoriteOutline, Icon28Favorite } from '@vkontakte/icons';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';

import { useAppData } from '../state/AppData';
import { SUPPLEMENTS, SUPPLEMENT_TAGS, type SupplementTag } from '../data/supplements';
import { toggleFavorite } from '../lib/store';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';

type Filter = SupplementTag | 'all' | 'favorites';

export const Supplements: FC<NavIdProps> = ({ id }) => {
  const { state, update } = useAppData();
  const routeNavigator = useRouteNavigator();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPLEMENTS.filter((card) => {
      if (filter === 'favorites' && !state.favorites.includes(card.slug)) {
        return false;
      }
      if (filter !== 'all' && filter !== 'favorites' && !card.tags.includes(filter)) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        card.title.toLowerCase().includes(q) ||
        card.summary.toLowerCase().includes(q) ||
        card.slug.includes(q)
      );
    });
  }, [query, filter, state.favorites]);

  const filters: Array<{ value: Filter; label: string }> = [
    { value: 'all', label: 'Все' },
    ...SUPPLEMENT_TAGS.map((tag) => ({ value: tag as Filter, label: tag })),
    { value: 'favorites', label: 'Избранное' },
  ];

  return (
    <Panel id={id}>
      <PanelHeader>Навигатор по БАДам</PanelHeader>
      <Group>
        <Search
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск: витамин D, железо, магний…"
          aria-label="Поиск по карточкам БАДов"
        />
        <Div className="kl-chips kl-chips--scroll">
          {filters.map((item) => (
            <Button
              key={item.value}
              size="s"
              mode={filter === item.value ? 'primary' : 'outline'}
              className={filter === item.value ? 'kl-primary' : undefined}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </Div>
      </Group>

      {items.length === 0 ? (
        <Placeholder title="Ничего не найдено" stretched>
          Попробуйте другой запрос или снимите фильтр.
        </Placeholder>
      ) : (
        <Group header={<Header size="s">Карточки веществ</Header>}>
          <CardGrid size="l">
            {items.map((card) => {
              const favorite = state.favorites.includes(card.slug);
              return (
                <Card
                  key={card.slug}
                  mode="shadow"
                  className="kl-section-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => routeNavigator.push(`/supplements/${card.slug}`)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      routeNavigator.push(`/supplements/${card.slug}`);
                    }
                  }}
                >
                  <Div>
                    <div className="kl-card-head">
                      <Title level="3" className="kl-card-title">
                        {card.title}
                      </Title>
                      <Button
                        size="s"
                        mode="tertiary"
                        aria-label={favorite ? 'Убрать из избранного' : 'В избранное'}
                        aria-pressed={favorite}
                        before={favorite ? <Icon28Favorite /> : <Icon28FavoriteOutline />}
                        onClick={(event) => {
                          event.stopPropagation();
                          update((s) => toggleFavorite(s, card.slug));
                        }}
                      />
                    </div>
                    <Text className="kl-card-text">{card.summary}</Text>
                  </Div>
                </Card>
              );
            })}
          </CardGrid>
        </Group>
      )}
      <MedicalDisclaimer compact />
    </Panel>
  );
};
