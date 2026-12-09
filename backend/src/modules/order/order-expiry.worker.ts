import { expireOverdueOrdersBatch } from "./order.service";

const SWEEP_INTERVAL_MS = 5 * 60 * 1000; // 5 menit
const INITIAL_DELAY_MS = 10 * 1000; // 10 detik setelah server menyala
const BATCH_SIZE = 50;

let intervalTimer: NodeJS.Timeout | null = null;
let initialTimer: NodeJS.Timeout | null = null;
let isSweepRunning = false;

async function runSweepCycle(): Promise<void> {
  if (isSweepRunning) {
    return;
  }

  isSweepRunning = true;
  try {
    const { expiredCount } = await expireOverdueOrdersBatch(BATCH_SIZE);
    if (expiredCount > 0) {
      console.info(
        `[order-expiry-worker] Expired ${expiredCount} overdue order(s) and restored stock.`,
      );
    }
  } catch (error) {
    console.error("[order-expiry-worker] Sweep failed:", error);
  } finally {
    isSweepRunning = false;
  }
}

export function startOrderExpiryWorker(): void {
  if (intervalTimer) {
    return;
  }

  initialTimer = setTimeout(() => {
    void runSweepCycle();
  }, INITIAL_DELAY_MS);
  initialTimer.unref();

  intervalTimer = setInterval(() => {
    void runSweepCycle();
  }, SWEEP_INTERVAL_MS);
  intervalTimer.unref();
}

export function stopOrderExpiryWorker(): void {
  if (initialTimer) {
    clearTimeout(initialTimer);
    initialTimer = null;
  }
  if (intervalTimer) {
    clearInterval(intervalTimer);
    intervalTimer = null;
  }
}