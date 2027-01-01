import { TAICHI_IDS, STRENGTH_IDS, DESK_IDS, POWER_IDS, CARDIO_IDS } from "./exercises.js";
import type { DayPlan } from "./types.js";

const CYCLE_LENGTH = 30;

/** Pick `count` ids starting at `offset`, wrapping around the list. */
function rotatingSlice(ids: string[], offset: number, count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(ids[(offset + i) % ids.length]);
  return out;
}

/**
 * Four-week progression within the fixed 30-day cycle: each week adds one more
 * move per category, days 29-30 are an active-recovery pair before it repeats.
 */
function countsForDay(dayOfCycle: number): { taichi: number; strength: number; isRecoveryDay: boolean } {
  if (dayOfCycle >= 28) return { taichi: 2, strength: 2, isRecoveryDay: true };
  const week = Math.floor(dayOfCycle / 7);
  return { taichi: 3 + week, strength: 3 + week, isRecoveryDay: false };
}

export function getDayPlan(dayOfCycle: number): DayPlan {
  const day = ((dayOfCycle % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH;
  const { taichi, strength, isRecoveryDay } = countsForDay(day);
  return {
    dayOfCycle: day,
    taichi: rotatingSlice(TAICHI_IDS, day, taichi),
    strength: rotatingSlice(STRENGTH_IDS, day, strength),
    desk: rotatingSlice(DESK_IDS, day * 3, 3),
    // cardio and strength take turns, so a shorter selection still has both
    intense: isRecoveryDay ? [] : rotatingSlice(CARDIO_IDS, day * 2, 2).flatMap((id, i) => [id, POWER_IDS[(day * 2 + i) % POWER_IDS.length]]),
    isRecoveryDay,
  };
}

/** Day-of-cycle for a given calendar date, anchored to a fixed epoch so it's stable across restarts. */
export function dayOfCycleForDate(date: Date): number {
  const epoch = Date.UTC(2026, 0, 1); // arbitrary stable anchor, before this app existed
  const days = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - epoch) / 86_400_000);
  return ((days % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH;
}

export { CYCLE_LENGTH };
