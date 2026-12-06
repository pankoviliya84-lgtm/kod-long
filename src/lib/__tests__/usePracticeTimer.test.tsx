import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePracticeTimer } from '../usePracticeTimer';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('usePracticeTimer', () => {
  it('старт, пауза, продолжение и финиш', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => usePracticeTimer(120, onComplete));

    expect(result.current.status).toBe('idle');
    expect(result.current.remainingSeconds).toBe(120);

    act(() => result.current.start());
    expect(result.current.status).toBe('running');

    act(() => vi.advanceTimersByTime(30_000));
    expect(result.current.remainingSeconds).toBe(90);

    act(() => result.current.pause());
    expect(result.current.status).toBe('paused');
    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current.remainingSeconds).toBe(90); // на паузе время не идёт

    act(() => result.current.resume());
    expect(result.current.status).toBe('running');
    act(() => vi.advanceTimersByTime(90_000));
    expect(result.current.status).toBe('finished');
    expect(result.current.remainingSeconds).toBe(0);
    expect(onComplete).toHaveBeenCalledWith(120);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('стоп сбрасывает таймер, значения не уходят в минус', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => usePracticeTimer(60, onComplete));

    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(10_000));
    act(() => result.current.stop());
    expect(result.current.status).toBe('idle');
    expect(result.current.remainingSeconds).toBe(60);

    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(600_000)); // сильно больше длительности
    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.status).toBe('finished');
  });

  it('пауза и продолжение вне своих состояний ничего не ломают', () => {
    const { result } = renderHook(() => usePracticeTimer(60));
    act(() => result.current.pause());
    expect(result.current.status).toBe('idle');
    act(() => result.current.resume());
    expect(result.current.status).toBe('idle');
  });

  it('размонтирование очищает интервал и не вызывает onComplete', () => {
    const onComplete = vi.fn();
    const { result, unmount } = renderHook(() => usePracticeTimer(30, onComplete));
    act(() => result.current.start());
    unmount();
    act(() => vi.advanceTimersByTime(60_000));
    expect(onComplete).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
