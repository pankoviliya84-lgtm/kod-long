import { describe, expect, it, vi } from 'vitest';
import {
  LocalStorageAdapter,
  STORAGE_KEY,
  VK_VALUE_LIMIT,
  VkStorageAdapter,
  createStorageAdapter,
  type BridgeSend,
} from '../storage';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => [...map.keys()][index] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('LocalStorageAdapter', () => {
  it('get/set/remove работают', async () => {
    const adapter = new LocalStorageAdapter(memoryStorage());
    expect(await adapter.get('k')).toBeNull();
    await adapter.set('k', 'v');
    expect(await adapter.get('k')).toBe('v');
    await adapter.remove('k');
    expect(await adapter.get('k')).toBeNull();
  });
});

describe('VkStorageAdapter', () => {
  it('читает значение из VK, при пустом VK берёт локальную копию', async () => {
    const mirror = new LocalStorageAdapter(memoryStorage());
    await mirror.set(STORAGE_KEY, 'local-data');
    const send = vi.fn(async () => ({ keys: [{ key: STORAGE_KEY, value: '' }] }));
    const adapter = new VkStorageAdapter(send as unknown as BridgeSend, mirror);
    expect(await adapter.get(STORAGE_KEY)).toBe('local-data');

    send.mockResolvedValue({ keys: [{ key: STORAGE_KEY, value: 'vk-data' }] });
    expect(await adapter.get(STORAGE_KEY)).toBe('vk-data');
  });

  it('пишет в VK и в локальное зеркало', async () => {
    const mirror = new LocalStorageAdapter(memoryStorage());
    const send = vi.fn(async () => ({ result: true }));
    const adapter = new VkStorageAdapter(send as unknown as BridgeSend, mirror);
    await adapter.set(STORAGE_KEY, 'value');
    expect(send).toHaveBeenCalledWith('VKWebAppStorageSet', { key: STORAGE_KEY, value: 'value' });
    expect(await mirror.get(STORAGE_KEY)).toBe('value');
  });

  it('значение длиннее лимита не отправляется в VK, но остаётся локально', async () => {
    const mirror = new LocalStorageAdapter(memoryStorage());
    const send = vi.fn(async () => ({ result: true }));
    const adapter = new VkStorageAdapter(send as unknown as BridgeSend, mirror);
    const long = 'x'.repeat(VK_VALUE_LIMIT + 1);
    await expect(adapter.set(STORAGE_KEY, long)).rejects.toThrow('лимита');
    expect(send).not.toHaveBeenCalled();
    expect(await mirror.get(STORAGE_KEY)).toBe(long);
  });

  it('удаление шлёт пустую строку и чистит зеркало', async () => {
    const mirror = new LocalStorageAdapter(memoryStorage());
    await mirror.set(STORAGE_KEY, 'data');
    const send = vi.fn(async () => ({ result: true }));
    const adapter = new VkStorageAdapter(send as unknown as BridgeSend, mirror);
    await adapter.remove(STORAGE_KEY);
    expect(send).toHaveBeenCalledWith('VKWebAppStorageSet', { key: STORAGE_KEY, value: '' });
    expect(await mirror.get(STORAGE_KEY)).toBeNull();
  });
});

describe('createStorageAdapter', () => {
  it('вне VK — локальный режим с честным уведомлением', async () => {
    const local = new LocalStorageAdapter(memoryStorage());
    const send = vi.fn();
    const setup = await createStorageAdapter(send as unknown as BridgeSend, false, local);
    expect(setup.adapter.mode).toBe('local');
    expect(setup.notice).toContain('Деморежим');
    expect(send).not.toHaveBeenCalled();
  });

  it('в VK при доступном хранилище — режим vk', async () => {
    const local = new LocalStorageAdapter(memoryStorage());
    const send = vi.fn(async () => ({ keys: [] }));
    const setup = await createStorageAdapter(send as unknown as BridgeSend, true, local);
    expect(setup.adapter.mode).toBe('vk');
    expect(setup.notice).toBeNull();
  });

  it('в VK при отказе хранилища — локальный fallback с объяснением', async () => {
    const local = new LocalStorageAdapter(memoryStorage());
    const send = vi.fn(async () => {
      throw new Error('client_error');
    });
    const setup = await createStorageAdapter(send as unknown as BridgeSend, true, local);
    expect(setup.adapter.mode).toBe('local');
    expect(setup.notice).toContain('только на этом устройстве');
  });
});
