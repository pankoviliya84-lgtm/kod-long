export const STORAGE_KEY = 'kod-long:v1';

// Документированный лимит VKWebAppStorageSet: значение ключа ≤ 4096 символов,
// всего ≤ 1000 ключей, ~1000 вызовов в час на пользователя.
export const VK_VALUE_LIMIT = 4096;

export interface StorageAdapter {
  readonly mode: 'vk' | 'local';
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export class LocalStorageAdapter implements StorageAdapter {
  readonly mode = 'local' as const;

  constructor(private backend: Storage) {}

  async get(key: string): Promise<string | null> {
    return this.backend.getItem(key);
  }

  async set(key: string, value: string): Promise<void> {
    this.backend.setItem(key, value);
  }

  async remove(key: string): Promise<void> {
    this.backend.removeItem(key);
  }
}

export type BridgeSend = (method: string, params: Record<string, unknown>) => Promise<unknown>;

interface StorageGetResult {
  keys?: Array<{ key: string; value: string }>;
}

// VK Bridge storage не умеет удалять ключи: пустая строка означает «удалено».
export class VkStorageAdapter implements StorageAdapter {
  readonly mode = 'vk' as const;

  constructor(
    private send: BridgeSend,
    private mirror: StorageAdapter,
  ) {}

  async get(key: string): Promise<string | null> {
    const result = (await this.send('VKWebAppStorageGet', { keys: [key] })) as StorageGetResult;
    const value = result?.keys?.find((k) => k.key === key)?.value;
    if (value) {
      return value;
    }
    return this.mirror.get(key);
  }

  async set(key: string, value: string): Promise<void> {
    await this.mirror.set(key, value);
    if (value.length > VK_VALUE_LIMIT) {
      throw new Error(`Значение длиннее лимита VK storage (${VK_VALUE_LIMIT} символов).`);
    }
    await this.send('VKWebAppStorageSet', { key, value });
  }

  async remove(key: string): Promise<void> {
    await this.mirror.remove(key);
    await this.send('VKWebAppStorageSet', { key, value: '' });
  }
}

export interface StorageSetup {
  adapter: StorageAdapter;
  notice: string | null;
}

export async function createStorageAdapter(
  send: BridgeSend,
  isWebView: boolean,
  local: StorageAdapter,
): Promise<StorageSetup> {
  if (!isWebView) {
    return {
      adapter: local,
      notice: 'Деморежим: VK Bridge недоступен, записи хранятся только в этом браузере.',
    };
  }
  try {
    await send('VKWebAppStorageGet', { keys: [STORAGE_KEY] });
    return { adapter: new VkStorageAdapter(send, local), notice: null };
  } catch {
    return {
      adapter: local,
      notice:
        'Хранилище VK недоступно. Записи сохраняются только на этом устройстве и могут быть недоступны на другом.',
    };
  }
}
