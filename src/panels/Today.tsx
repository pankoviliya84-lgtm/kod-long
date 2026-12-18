import {Notice} from '../components/Visual';
import { useEffect, useState, type FC } from 'react';
import {
  Panel,
  PanelHeader,
  Group,
  Header,
  Div,
  Button,
  Title,
  Text,
  Caption,
  CardGrid,
  Card,
  SimpleCell,
  NavIdProps,
} from '@vkontakte/vkui';
import { Icon28CheckCircleOutline, Icon28DoneOutline } from '@vkontakte/icons';

import { useAppData } from '../state/AppData';
import { GOALS, HABITS, habitById, type GoalId } from '../data/habits';
import {
  endWeek,
  startWeek,
  toggleMark,
  weekIsOver,
  weekMarkCount,
} from '../lib/store';
import { addDays, formatRu } from '../lib/dates';
import { WeekCalendar } from '../components/WeekCalendar';
import { analytics } from '../lib/analytics';

export const Today: FC<NavIdProps> = ({ id }) => {
  const { state, today, update } = useAppData();
  const [step, setStep] = useState<'goal' | 'habit'>('goal');
  const [goal, setGoal] = useState<GoalId | null>(null);

  const week = state.currentWeek;

  useEffect(() => {
    if (!week) {
      setStep('goal');
      setGoal(null);
    }
  }, [week]);

  if (!week) {
    return (
      <Panel id={id}>
        <PanelHeader>Мой код дня</PanelHeader><Notice/>
        {step === 'goal' ? (
          <Group header={<Header size="s">Шаг 1 из 2</Header>}>
            <Div>
              <Title level="2" className="kl-question">
                Что хотите поддержать?
              </Title>
              <Text className="kl-muted">
                Без возраста, веса и медицинских вопросов — просто направление.
              </Text>
            </Div>
            <CardGrid size="l">
              {GOALS.map((item) => (
                <Card
                  key={item.id}
                  mode="shadow"
                  className="kl-choice-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setGoal(item.id);
                    setStep('habit');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setGoal(item.id);
                      setStep('habit');
                    }
                  }}
                >
                  <Div>
                    <Title level="3">{item.title}</Title>
                  </Div>
                </Card>
              ))}
            </CardGrid>
          </Group>
        ) : (
          <Group
            header={
              <Header
                size="s"
                after={
                  <Button size="s" mode="tertiary" onClick={() => setStep('goal')}>
                    Назад
                  </Button>
                }
              />
            }
          >
            <Div>
              <Title level="2" className="kl-question">
                Начните с одного действия на семь дней
              </Title>
              <Text className="kl-muted">
                Привычку можно сменить в любой момент — прежние отметки останутся в истории.
              </Text>
            </Div>
            <CardGrid size="l">
              {HABITS.map((habit) => (
                <Card
                  key={habit.id}
                  mode="shadow"
                  className="kl-choice-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => update((s) => startWeek(s, habit.id, goal, today))}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      update((s) => startWeek(s, habit.id, goal, today));
                    }
                  }}
                >
                  <Div>
                    <Title level="3">{habit.title}</Title>
                    <Text className="kl-card-text">{habit.cardText}</Text>
                  </Div>
                </Card>
              ))}
            </CardGrid>
          </Group>
        )}
      </Panel>
    );
  }

  const habit = habitById(week.habitId);
  const markedToday = week.marks.includes(today);
  const over = weekIsOver(week, today);
  const count = weekMarkCount(week);

  const onMark = () => {
    if (!markedToday) {
      analytics.track('habit_mark', { habit: week.habitId });
    }
    update((s) => toggleMark(s, today));
  };

  return (
    <Panel id={id}>
      <PanelHeader>Мой код дня</PanelHeader><Notice/>

      {over ? (
        <Group header={<Header size="s">Неделя завершена</Header>}>
          <Div>
            <Title level="2" className="kl-question">
              За эту неделю вы отметили привычку {count} раз(а).
            </Title>
            <Text className="kl-card-text">
              Что было проще всего? Вы можете продолжить или выбрать другую.
            </Text>
          </Div>
          <Div className="kl-actions">
            <Button
              stretched
              size="l"
              className="kl-primary"
              onClick={() => update((s) => startWeek(s, week.habitId, s.goal, today))}
            >
              Продолжить эту привычку
            </Button>
            <Button stretched size="l" mode="secondary" onClick={() => update(endWeek)}>
              Выбрать другую
            </Button>
          </Div>
        </Group>
      ) : (
        <Group header={<Header size="s">Сегодня</Header>}>
          <Div>
            <Title level="2" className="kl-question">
              {habit?.title ?? 'Привычка'}
            </Title>
            <Text className="kl-card-text">{habit?.cardText}</Text>
          </Div>
          <Div>
            <Button
              stretched
              size="l"
              className={markedToday ? 'kl-marked' : 'kl-primary'}
              before={markedToday ? <Icon28DoneOutline /> : <Icon28CheckCircleOutline />}
              onClick={onMark}
            >
              {markedToday ? 'Отмечено сегодня' : 'Отметить'}
            </Button>
            <Caption className="kl-muted kl-after-mark">
              {markedToday
                ? `${habit?.afterMark ?? ''} Повторное нажатие отменит отметку.`
                : 'Одна отметка в день. Пропуск — не провал: неделя не обнуляется.'}
            </Caption>
          </Div>
          <Div>
            <WeekCalendar week={week} today={today} />
          </Div>
          <Div>
            <Button size="s" mode="tertiary" onClick={() => update(endWeek)}>
              Сменить привычку
            </Button>
          </Div>
        </Group>
      )}

      {state.history.length > 0 && (
        <Group header={<Header size="s">Прошлые недели</Header>}>
          {state.history.map((past, index) => {
            const pastHabit = habitById(past.habitId);
            return (
              <SimpleCell
                key={`${past.startDate}-${index}`}
                subtitle={`${formatRu(past.startDate)} — ${formatRu(addDays(past.startDate, 6))}`}
                after={
                  <Caption className="kl-muted">
                    {weekMarkCount(past)}/7
                  </Caption>
                }
              >
                {pastHabit?.title ?? past.habitId}
              </SimpleCell>
            );
          })}
        </Group>
      )}
    </Panel>
  );
};
