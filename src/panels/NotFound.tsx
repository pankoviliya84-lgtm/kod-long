import type { FC } from 'react';
import { Panel, PanelHeader, Placeholder, Button, NavIdProps } from '@vkontakte/vkui';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';

export const NotFound: FC<NavIdProps> = ({ id }) => {
  const routeNavigator = useRouteNavigator();
  return (
    <Panel id={id}>
      <PanelHeader>Не найдено</PanelHeader>
      <Placeholder
        title="Страница не найдена"
        stretched
        action={
          <Button size="l" mode="secondary" onClick={() => routeNavigator.push('/')}>
            На главную
          </Button>
        }
      >
        Проверьте адрес или вернитесь на главную.
      </Placeholder>
    </Panel>
  );
};
