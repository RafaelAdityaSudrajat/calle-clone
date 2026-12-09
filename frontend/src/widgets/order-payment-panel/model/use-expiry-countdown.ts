import { useEffect, useRef, useState } from "react";

export interface ExpiryCountdownState {
  remainingMs: number;
  isExpired: boolean;
  formatted: string;
}

const formatDuration = (ms: number): string => {
  if (ms <= 0) return "00:00";

  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");

  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
};

export const useExpiryCountdown = (
  expiresAtIso: string,
  enabled: boolean,
  onExpire?: () => void,
): ExpiryCountdownState => {
  const expiresAtMs = new Date(expiresAtIso).getTime();
  const hasTriggeredExpireRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    hasTriggeredExpireRef.current = false;
  }, [expiresAtIso]);

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);

      if (current >= expiresAtMs && !hasTriggeredExpireRef.current) {
        hasTriggeredExpireRef.current = true;
        onExpireRef.current?.();
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [enabled, expiresAtMs]);

  const remainingMs = Math.max(0, expiresAtMs - nowMs);
  const isExpired = remainingMs <= 0;

  return {
    remainingMs,
    isExpired,
    formatted: formatDuration(remainingMs),
  };
};