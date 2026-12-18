import {Notice} from '../components/Visual';
import { useEffect, useState, type FC } from 'react';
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
  CardGrid,
  Card,
  Switch,
  FormItem,
  Input,
  Chip,
  SimpleCell,
  NavIdProps,
} from '@vkontakte/vkui';
import { Icon28ChevronBack, Icon28PlayOutline, Icon28PauseOutline, Icon28StopCircleOutline } from '@vkontakte/icons';

import { useAppData } from '../state/AppData';
import {
  PRACTICES,
  SLEEP_QUALITIES,
  SLEEP_QUALITY_LABELS,
  practiceById,
  type PracticeId,
  type SleepQuality,
} from '../data/practices';
import { addPracticeRun, addSleepEntry, setAnimation } from '../lib/store';
import { usePracticeTimer } from '../lib/usePracticeTimer';
import { formatRu } from '../lib/dates';
import { BreathCircle } from '../components/BreathCircle';
import { analytics } from '../lib/analytics';

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export interface SleepProps extends NavIdProps {
  active: boolean;
}

export const Sleep: FC<SleepProps> = ({ id, active }) => {
  const { state, today, update } = useAppData();
  const [selected, setSelected] = useState<PracticeId | null>(null);
  const practice = selected ? practiceById(selected) : undefined;

  const timer = usePracticeTimer((practice?.minutes ?? 2) * 60, (seconds) => {
    if (!selected) {
      return;
    }
    update((s) =>
      addPracticeRun(s, { date: today, practiceId: selected, seconds, completed: true }),
    );
    analytics.track('practice_complete', { practice: selected });
  });

  const { stop } = timer;
  useEffect(() => {
    if (!active) {
      stop();
    }
  }, [active, stop]);

  const todayEntry = state.sleep.find((e) => e.date === today);
  const [bedtime, setBedtime] = useState(todayEntry?.bedtime ?? '');
  const [quality, setQuality] = useState<SleepQuality | null>(todayEntry?.quality ?? null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setBedtime(todayEntry?.bedtime ?? '');
    setQuality(todayEntry?.quality ?? null);
  }, [todayEntry?.bedtime, todayEntry?.quality]);

  const saveCheckin = () => {
    update((s) =>
      addSleepEntry(s, {
        date: today,
        bedtime: bedtime || null,
        quality,
      }),
    );
    setSaved(true);
  };

  if (practice) {
    const { status, remainingSeconds } = timer;
    return (
      <Panel id={id}>
        <PanelHeader
          before={
            <PanelHeaderButton
              aria-label="Назад к выбору практики"
              onClick={() => {
                stop();
                setSelected(null);
              }}
            >
              <Icon28ChevronBack />
            </PanelHeaderButton>
          }
        >
          {practice.title}
        </PanelHeader><Notice/>
        <Group>
          <Div className="kl-practice">
            {practice.animated && <BreathCircle animated={state.animation} />}
            <Title level="1" className="kl-timer" aria-live="off">
              {formatClock(remainingSeconds)}
            </Title>
            <Text className="kl-muted kl-practice-hint">
              Дышите спокойно, без усилия. При дискомфорте остановитесь и вернитесь к обычному
              дыханию.
            </Text>
            {status === 'finished' && (
              <Text className="kl-practice-done">Практика завершена. Запись сохранена.</Text>
            )}
          </Div>
          <Div className="kl-actions">
            {status === 'idle' && (
              <Button
                stretched
                size="l"
                className="kl-primary"
                before={<Icon28PlayOutline />}
                onClick={() => {
                  analytics.track('practice_start', { practice: practice.id });
                  timer.start();
                }}
              >
                Начать
              </Button>
            )}
            {status === 'running' && (
              <Button stretched size="l" mode="secondary" before={<Icon28PauseOutline />} onClick={timer.pause}>
                Пауза
              </Button>
            )}
            {status === 'paused' && (
              <Button stretched size="l" className="kl-primary" before={<Icon28PlayOutline />} onClick={timer.resume}>
                Продолжить
              </Button>
            )}
            {(status === 'running' || status === 'paused') && (
              <Button stretched size="l" mode="secondary" before={<Icon28StopCircleOutline />} onClick={timer.stop}>
                Стоп
              </Button>
            )}
            {status === 'finished' && (
              <Button
                stretched
                size="l"
                mode="secondary"
                onClick={() => {
                  stop();
                  setSelected(null);
                }}
              >
                Вернуться к выбору
              </Button>
            )}
          </Div>
          <Div className="kl-switch-row">
            <Switch
              checked={state.animation}
              onChange={(event) => update((s) => setAnimation(s, event.target.checked))}
            >
              Показывать анимацию дыхания
            </Switch>
          </Div>
        </Group>
      </Panel>
    );
  }

  return (
    <Panel id={id}>
      <PanelHeader>Сон и дыхание</PanelHeader><Notice/>

      <Group header={<Header size="s">Вечерняя практика</Header>}>
        <Div>
          <Text className="kl-card-text">
            Выберите удобную практику. Дышите спокойно, без усилия. Она может помочь переключить
            внимание, но не гарантирует сон.
          </Text>
        </Div>
        <CardGrid size="l">
          {PRACTICES.slice(0,3).map((item) => (
            <Card
              key={item.id}
              mode="shadow"
              className="kl-choice-card"
              role="button"
              tabIndex={0}
              onClick={() => setSelected(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(item.id);
                }
              }}
            >
              <Div>
                <Title level="3">
                  {item.title} · {item.minutes} мин
                </Title>
                <Text className="kl-card-text">{item.description}</Text>
              </Div>
            </Card>
          ))}
        </CardGrid>
        <Div className="kl-switch-row">
          <Switch
            checked={state.animation}
            onChange={(event) => update((s) => setAnimation(s, event.target.checked))}
          >
            Показывать анимацию дыхания
          </Switch>
        </Div>
      </Group>

      <Group header={<Header size="s">Утренний чек-ин (необязательно)</Header>}>
        <FormItem top="Во сколько примерно легли?">
          <Input
            type="time"
            value={bedtime}
            onChange={(event) => {
              setBedtime(event.target.value);
              setSaved(false);
            }}
            aria-label="Примерное время отхода ко сну"
          />
        </FormItem>
        <FormItem top="Как спалось?">
          <div className="kl-chips">
            {SLEEP_QUALITIES.map((value) => (
              <Chip
                key={value}
                value={value}
                removable={false}
                onClick={() => {
                  setQuality((current) => (current === value ? null : value));
                  setSaved(false);
                }}
                className={quality === value ? 'kl-chip kl-chip--active' : 'kl-chip'}
              >
                {SLEEP_QUALITY_LABELS[value]}
              </Chip>
            ))}
          </div>
        </FormItem>
        <Div>
          <Button
            size="l"
            mode="secondary"
            stretched
            disabled={!bedtime && !quality}
            onClick={saveCheckin}
          >
            Сохранить запись
          </Button>
          {saved && <Caption className="kl-muted kl-after-mark">Запись сохранена.</Caption>}
        </Div>
      </Group>

      <Group header={<Header size="s">Ваши записи</Header>}>
        {state.sleep.length === 0 && state.practices.length === 0 ? (
          <Div>
            <Text className="kl-muted">
              Пока записей нет. Первая появится после утреннего чек-ина или завершённой практики.
            </Text>
          </Div>
        ) : (
          <>
            {state.sleep.slice(0, 7).map((entry) => (
              <SimpleCell
                key={entry.date}
                subtitle={entry.bedtime ? `легли примерно в ${entry.bedtime}` : 'время не указано'}
                after={
                  entry.quality ? (
                    <Caption className="kl-muted">{SLEEP_QUALITY_LABELS[entry.quality]}</Caption>
                  ) : undefined
                }
              >
                {formatRu(entry.date)}
              </SimpleCell>
            ))}
            {state.practices.length > 0 && (
              <Div>
                <Caption className="kl-muted">
                  Завершённые практики: {state.practices.filter((p) => p.completed).length} из{' '}
                  {state.practices.length} записанных.
                </Caption>
              </Div>
            )}
            <Div>
              <Caption className="kl-muted">
                Это только ваша последовательность записей. Приложение не делает выводов о том,
                что повлияло на сон.
              </Caption>
            </Div>
          </>
        )}
      </Group>
    </Panel>
  );
};
