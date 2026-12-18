import {Notice} from '../components/Visual';
import { useRef, useState, type FC } from 'react';
import {
  Panel,
  PanelHeader,
  Group,
  Header,
  Div,
  Button,
  Text,
  Caption,
  Switch,
  Alert,
  Link,
  NavIdProps,
} from '@vkontakte/vkui';
import {
  Icon28DownloadOutline,
  Icon28UploadOutline,
  Icon28DeleteOutline,
  Icon28CopyOutline,
  Icon28LinkOutline,
} from '@vkontakte/icons';

import { useAppData } from '../state/AppData';
import { makeExport, parseImport, setAnimation } from '../lib/store';
import { COMMUNITY_URL } from '../data/community';

import { analytics } from '../lib/analytics';

export const Profile: FC<NavIdProps> = ({ id }) => {
  const { resolveConflict,state, storageMode, storageNotice, saveError, replaceState, resetAll, update } = useAppData();
  const [showJson, setShowJson] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingImport, setPendingImport] = useState<ReturnType<typeof parseImport> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const legacy=(()=>{try{return new URLSearchParams(location.search).has('vk_user_id')&&!!localStorage.getItem('kod-long:v1')}catch{return false}})();
  const exportJson = makeExport(state);

  const downloadJson = () => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'kod-dolgoletiya-export.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setMessage('Файл экспорта подготовлен.');
    setError(null);
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setMessage('JSON скопирован в буфер обмена.');
      setError(null);
    } catch {
      setError('Не удалось скопировать автоматически. Выделите текст ниже вручную.');
    }
  };

  const onImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseImport(text);
      setPendingImport(imported);
      setError(null);
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'Не удалось прочитать файл.');
      setMessage(null);
    }
  };

  return (
    <Panel id={id}>
      <PanelHeader>Профиль</PanelHeader><Notice/>

      <Group header={<Header size="s">Хранение данных</Header>}>
        <Div>
          <Text className="kl-card-text">
            {storageMode === 'vk'
              ? 'Записи сохраняются в небольшом хранилище VK и дублируются на этом устройстве.'
              : 'Записи хранятся локально на этом устройстве.'}
          </Text>
          {saveError?.startsWith('Есть изменения')&&<div className="kl-actions">
            <Button onClick={()=>{if(window.confirm('Заменить местные записи версией из ВК?'))resolveConflict(true)}}>Взять из ВК</Button>
            <Button onClick={()=>{if(window.confirm('Заменить записи ВК местной версией?'))resolveConflict(false)}}>Взять с устройства</Button>
          </div>}
          {storageNotice && <Caption className="kl-muted kl-after-mark">{storageNotice}</Caption>}
          {saveError && <Caption className="kl-error kl-after-mark">{saveError}</Caption>}
          <Caption className="kl-muted kl-after-mark">
            Без синхронизации история может быть недоступна на другом устройстве. Приложение не
            собирает диагнозы, лекарства, фото анализов и другие чувствительные данные.
          </Caption>
        </Div>
      </Group>

      <Group header={<Header size="s">Настройки</Header>}>
        <Div className="kl-switch-row">
          <Switch
            checked={state.animation}
            onChange={(event) => update((s) => setAnimation(s, event.target.checked))}
          >
            Анимация дыхания
          </Switch>
        </Div>
      </Group>

      <Group header={<Header size="s">Мои записи</Header>}>
        <Div className="kl-actions">
          <Button size="l" mode="secondary" stretched before={<Icon28DownloadOutline />} onClick={downloadJson}>
            Экспорт JSON
          </Button>
          <Button size="l" mode="secondary" stretched before={<Icon28CopyOutline />} onClick={copyJson}>
            Скопировать JSON
          </Button>
          <Button
            size="l"
            mode="secondary"
            stretched
            before={<Icon28UploadOutline />}
            onClick={() => fileRef.current?.click()}
          >
            Импорт записей
          </Button>
          {legacy&&<Button size="l" mode="secondary" stretched onClick={()=>{
            try{setPendingImport(parseImport(localStorage.getItem('kod-long:v1')||''))}
            catch{setError('Старая копия не прошла проверку.')}
          }}>Перенести мои записи из версии 1.0</Button>}
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                void onImportFile(file);
              }
              event.target.value = '';
            }}
          />
          <Button
            size="l"
            mode="secondary"
            appearance="negative"
            stretched
            before={<Icon28DeleteOutline />}
            onClick={() => setConfirmDelete(true)}
          >
            Удалить мои записи
          </Button>
          <Button size="s" mode="tertiary" onClick={() => setShowJson((value) => !value)}>
            {showJson ? 'Скрыть JSON' : 'Показать JSON'}
          </Button>
        </Div>
        {message && (
          <Div>
            <Caption className="kl-muted">{message}</Caption>
          </Div>
        )}
        {error && (
          <Div>
            <Caption className="kl-error">{error}</Caption>
          </Div>
        )}
        {showJson && (
          <Div>
            <pre className="kl-json" tabIndex={0} aria-label="JSON ваших записей">
              {exportJson}
            </pre>
          </Div>
        )}
      </Group>

      <Group header={<Header size="s">О приложении</Header>}>
        <Div>
          <Text className="kl-card-text">
            «Код долголетия» — спокойный научно-популярный помощник: одна привычка на неделю,
            упражнения, практики дыхания и образовательные карточки о веществах. Версия 2.1.0.
          </Text>
        </Div>
        <Div>
          <Link
            href={COMMUNITY_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => analytics.track('community_link_click', { place: 'profile' })}
          >
            <Icon28LinkOutline className="kl-inline-icon" /> Сообщество «Код долголетия»
          </Link>
        </Div>
      </Group>

      

      {confirmDelete && (
        <Alert
          title="Удалить все записи?"
          description="Отметки привычек, записи о сне, практики и избранное будут удалены без возможности восстановления. Сначала можно сделать экспорт."
          onClose={() => setConfirmDelete(false)}
          onClosed={() => {}}
          actions={[
            {
              title: 'Удалить',
              mode: 'destructive',
              action: () => {
                resetAll();
                setConfirmDelete(false);
                setMessage('Все записи удалены.');
              },
            },
            { title: 'Отмена', mode: 'cancel', action: () => setConfirmDelete(false) },
          ]}
        />
      )}

      {pendingImport && (
        <Alert
          title="Заменить записи импортом?"
          description="Данные на всех синхронизированных устройствах будут заменены. Сначала сохраните экспорт."
          onClose={() => setPendingImport(null)}
          onClosed={() => {}}
          actions={[
            {
              title: 'Заменить',
              mode: 'default',
              action: () => {
                replaceState(pendingImport);
                setPendingImport(null);
                setMessage('Записи импортированы.');
              },
            },
            { title: 'Отмена', mode: 'cancel', action: () => setPendingImport(null) },
          ]}
        />
      )}
    </Panel>
  );
};
