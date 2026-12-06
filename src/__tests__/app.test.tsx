import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppConfig } from '../AppConfig';
import { STORAGE_KEY } from '../lib/storage';
import { todayKey } from '../lib/dates';

function renderAt(hash: string) {
  window.location.hash = hash;
  return render(<AppConfig />);
}

function clickCard(text: string | RegExp) {
  const card = screen
    .getAllByText(text)
    .map((element) => element.closest('[role="button"]'))
    .find((element) => element !== null);
  expect(card).toBeTruthy();
  fireEvent.click(card!);
}

describe('прямые маршруты', () => {
  it('главная открывается по /', async () => {
    renderAt('#/');
    expect(await screen.findByText('Три инструмента — один спокойный ритм')).toBeTruthy();
  });

  it('/today открывает онбординг привычки', async () => {
    renderAt('#/today');
    expect(await screen.findByText('Что хотите поддержать?')).toBeTruthy();
  });

  it('/sleep открывает практики', async () => {
    renderAt('#/sleep');
    expect(await screen.findByText('Вечерняя практика')).toBeTruthy();
    expect(screen.getByText('Спокойный выдох · 2 мин')).toBeTruthy();
  });

  it('/supplements открывает навигатор', async () => {
    renderAt('#/supplements');
    expect(await screen.findByText('Карточки веществ')).toBeTruthy();
  });

  it('/profile открывается', async () => {
    renderAt('#/profile');
    expect(await screen.findByText('Хранение данных')).toBeTruthy();
  });

  it('/supplements/:slug открывает карточку сразу', async () => {
    renderAt('#/supplements/vitamin-d');
    expect(await screen.findByText('Витамин D: кости и показания')).toBeTruthy();
    expect(screen.getByText('Что пока не доказано?')).toBeTruthy();
    expect(screen.getByText('Vitamin D — Health Professional Fact Sheet')).toBeTruthy();
  });

  it('неизвестный адрес ведёт на 404-панель', async () => {
    renderAt('#/no-such-page');
    expect(await screen.findByText('Страница не найдена')).toBeTruthy();
  });

  it('неизвестный slug карточки не ломает приложение', async () => {
    renderAt('#/supplements/unknown-slug');
    expect(await screen.findByText('Карточка не найдена')).toBeTruthy();
  });
});

describe('ссылки на посты', () => {
  it('кнопка «Читать материал в группе» скрыта при null URL', async () => {
    renderAt('#/supplements/vitamin-d');
    await screen.findByText('Витамин D: кости и показания');
    expect(screen.queryByText('Читать материал в группе')).toBeNull();
  });
});

describe('отметка привычки', () => {
  it('онбординг, отметка, отмена и сохранение после перезагрузки', async () => {
    const { unmount } = renderAt('#/today');
    await screen.findByText('Что хотите поддержать?');

    clickCard('Сон');
    await screen.findByText('Начните с одного действия на семь дней');
    clickCard('Подготовиться ко сну');

    const markButton = await screen.findByRole('button', { name: /Отметить/ });
    fireEvent.click(markButton);
    expect(await screen.findByRole('button', { name: /Отмечено сегодня/ })).toBeTruthy();

    // запись действительно сохранилась (debounce 400 мс)
    await waitFor(
      () => {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        expect(raw).not.toBeNull();
        expect(raw!).toContain(todayKey());
      },
      { timeout: 3000 },
    );

    // повторное нажатие отменяет отметку, дубликата нет
    fireEvent.click(screen.getByRole('button', { name: /Отмечено сегодня/ }));
    expect(await screen.findByRole('button', { name: /^Отметить$/ })).toBeTruthy();

    // ставим отметку снова и «перезагружаем» приложение
    fireEvent.click(screen.getByRole('button', { name: /^Отметить$/ }));
    await waitFor(
      () => {
        const raw = window.localStorage.getItem(STORAGE_KEY) ?? '';
        const parsed = JSON.parse(raw) as { currentWeek: { marks: string[] } };
        expect(parsed.currentWeek.marks).toContain(todayKey());
      },
      { timeout: 3000 },
    );
    unmount();

    renderAt('#/today');
    expect(await screen.findByRole('button', { name: /Отмечено сегодня/ })).toBeTruthy();
  });
});
