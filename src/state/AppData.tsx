import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import bridge from '@vkontakte/vk-bridge';
import {
  AppState,
  emptyState,
  parseState,
  serializeState,
} from '../lib/store';
import {
  STORAGE_KEY,
  LocalStorageAdapter,
  createStorageAdapter,
  type StorageAdapter,
  type BridgeSend,
} from '../lib/storage';
import { todayKey } from '../lib/dates';

export interface AppDataContextValue {
  ready: boolean;
  state: AppState;
  today: string;
  storageMode: 'vk' | 'local';
  storageNotice: string | null;
  saveError: string | null;
  update: (fn: (state: AppState) => AppState) => void;
  replaceState: (state: AppState) => void;
  resetAll: () => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const bridgeSend: BridgeSend = async (method, params) => {
  if (method === 'VKWebAppStorageGet') {
    return bridge.send('VKWebAppStorageGet', params as { keys: string[] });
  }
  if (method === 'VKWebAppStorageSet') {
    return bridge.send('VKWebAppStorageSet', params as { key: string; value: string });
  }
  throw new Error(`Неизвестный метод хранилища: ${method}`);
};

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(todayKey);
  const [storageMode, setStorageMode] = useState<'vk' | 'local'>('local');
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const adapterRef = useRef<StorageAdapter | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local = new LocalStorageAdapter(window.localStorage);
      const setup = await createStorageAdapter(bridgeSend, bridge.isWebView(), local);
      adapterRef.current = setup.adapter;

      let loaded: AppState | null = null;
      let loadNotice = setup.notice;
      try {
        const raw = await setup.adapter.get(STORAGE_KEY);
        if (raw) {
          loaded = parseState(JSON.parse(raw));
          if (!loaded) {
            loadNotice = 'Сохранённые записи повреждены. Приложение начало с чистого листа.';
          }
        }
      } catch {
        loadNotice = 'Не удалось прочитать сохранённые записи. Приложение начало с чистого листа.';
      }

      if (cancelled) {
        return;
      }
      if (loaded) {
        setState(loaded);
      }
      setStorageMode(setup.adapter.mode);
      setStorageNotice(loadNotice);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    const timer = setTimeout(() => {
      const adapter = adapterRef.current;
      if (!adapter) {
        return;
      }
      adapter
        .set(STORAGE_KEY, serializeState(state))
        .then(() => setSaveError(null))
        .catch(() =>
          setSaveError(
            'Не удалось сохранить записи в хранилище VK. Они остались только на этом устройстве.',
          ),
        );
    }, 400);
    return () => clearTimeout(timer);
  }, [state, ready]);

  useEffect(() => {
    const refresh = () => setToday(todayKey());
    const interval = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const update = useCallback((fn: (state: AppState) => AppState) => {
    setState((current) => fn(current));
  }, []);

  const replaceState = useCallback((next: AppState) => {
    setState(next);
  }, []);

  const resetAll = useCallback(() => {
    setState(emptyState());
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      ready,
      state,
      today,
      storageMode,
      storageNotice,
      saveError,
      update,
      replaceState,
      resetAll,
    }),
    [ready, state, today, storageMode, storageNotice, saveError, update, replaceState, resetAll],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData должен вызываться внутри AppDataProvider');
  }
  return context;
}
