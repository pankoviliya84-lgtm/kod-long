import { useCallback, useEffect, useRef, useState } from 'react';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface PracticeTimer {
  status: TimerStatus;
  remainingSeconds: number;
  totalSeconds: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

const TICK_MS = 250;

export function usePracticeTimer(
  totalSeconds: number,
  onComplete?: (seconds: number) => void,
): PracticeTimer {
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [remainingMs, setRemainingMs] = useState(totalSeconds * 1000);
  const statusRef = useRef<TimerStatus>('idle');
  const endAtRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  const totalMs = totalSeconds * 1000;

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const changeStatus = useCallback((next: TimerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const clearTick = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const run = useCallback(
    (ms: number) => {
      clearTick();
      endAtRef.current = Date.now() + ms;
      intervalRef.current = setInterval(() => {
        const left = Math.max(0, endAtRef.current - Date.now());
        setRemainingMs(left);
        if (left <= 0) {
          clearTick();
          changeStatus('finished');
          onCompleteRef.current?.(totalSeconds);
        }
      }, TICK_MS);
      changeStatus('running');
    },
    [clearTick, changeStatus, totalSeconds],
  );

  const start = useCallback(() => {
    setRemainingMs(totalMs);
    run(totalMs);
  }, [run, totalMs]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') {
      return;
    }
    const left = Math.max(0, endAtRef.current - Date.now());
    clearTick();
    setRemainingMs(left);
    changeStatus('paused');
  }, [clearTick, changeStatus]);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') {
      return;
    }
    run(remainingMs);
  }, [run, remainingMs]);

  const stop = useCallback(() => {
    clearTick();
    setRemainingMs(totalMs);
    changeStatus('idle');
  }, [clearTick, changeStatus, totalMs]);

  useEffect(() => clearTick, [clearTick]);

  useEffect(() => {
    clearTick();
    changeStatus('idle');
    setRemainingMs(totalMs);
  }, [totalMs, clearTick, changeStatus]);

  return {
    status,
    remainingSeconds: Math.ceil(remainingMs / 1000),
    totalSeconds,
    start,
    pause,
    resume,
    stop,
  };
}
