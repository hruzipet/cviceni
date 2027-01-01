/** How long each exercise of a day takes at a given level. */
import { loopSeconds, MOTIONS, TWO_SIDED, variant } from "./body/exercises";
import type { CycleDay, Exercise, Level } from "./types";

const BREAK_SECONDS = 10;

export interface Step {
  exercise: Exercise;
  /** false for the first and only side, true for the mirrored repeat */
  mirrored: boolean;
  /** seconds of one animation loop */
  loop: number;
  seconds: number;
  reps?: number;
  hold?: number;
}

export function step(exercise: Exercise, level: Level, mirrored = false): Step {
  const { reps, holdSec: hold } = exercise.levels[level];
  const loop = loopSeconds(variant(MOTIONS[exercise.id], { hold }));
  return { exercise, mirrored, loop, seconds: loop * (reps ?? 1), reps, hold };
}

export const dayIds = (day: CycleDay) => [...day.taichi, ...day.strength, ...day.desk];

export const daySteps = (day: CycleDay, byId: Record<string, Exercise>, level: Level) => stepsFor(dayIds(day), byId, level);

export function stepsFor(ids: string[], byId: Record<string, Exercise>, level: Level): Step[] {
  return ids.flatMap((id) => {
    const exercise = byId[id];
    if (!exercise) return [];
    return TWO_SIDED.has(id) ? [step(exercise, level), step(exercise, level, true)] : [step(exercise, level)];
  });
}

export const dayMinutes = (steps: Step[]) => Math.round(steps.reduce((sum, s) => sum + s.seconds + BREAK_SECONDS, 0) / 60);

export function repsLine(s: Step, t: (key: "viewer_reps" | "viewer_hold" | "side_note", vars?: Record<string, number>) => string): string {
  const parts: string[] = [];
  if (s.reps) parts.push(t("viewer_reps", { count: s.reps }));
  if (s.hold) parts.push(t("viewer_hold", { sec: s.hold }));
  if (TWO_SIDED.has(s.exercise.id)) parts.push(t("side_note"));
  return parts.join(" · ");
}
