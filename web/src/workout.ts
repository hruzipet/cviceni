/** How long each exercise of a day takes at a given level. */
import { loopSeconds, MOTIONS, TWO_SIDED, variant } from "./body/exercises";
import { bodyParts, BODY_PARTS, type BodyPart } from "./bodyParts";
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

export interface Wish {
  parts: BodyPart[];
  minutes: number;
  /** leave out everything done lying or kneeling on a mat */
  noFloor: boolean;
  /** changes which exercises are picked first */
  variety: number;
}

const ORDER = { taichi: 0, strength: 1, desk: 2 };
const MAX_ROUNDS = 5;

/** Picks exercises for the wished body parts in turn until the time is filled; returns ids, repeated for further rounds. */
export function buildWorkout(exercises: Exercise[], level: Level, wish: Wish): string[] {
  const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
  const allowed = exercises.filter((e) => !wish.noFloor || !/mat/i.test(MOTIONS[e.id].prop ?? ""));
  const pools = (wish.parts.length ? wish.parts : BODY_PARTS).map((part) => {
    const pool = allowed.filter((e) => bodyParts(e.id).includes(part));
    const shift = pool.length ? (wish.variety * 2) % pool.length : 0;
    return [...pool.slice(shift), ...pool.slice(0, shift)];
  });
  const long = (ids: string[]) => dayMinutes(stepsFor(ids, byId, level)) >= wish.minutes;

  const chosen: string[] = [];
  const longest = Math.max(0, ...pools.map((pool) => pool.length));
  for (let i = 0; i < longest && !long(chosen); i++) {
    for (const pool of pools) {
      const id = pool[i]?.id;
      if (id && !chosen.includes(id) && !long(chosen)) chosen.push(id);
    }
  }
  // warm up with tai chi, then strength, then stretches
  chosen.sort((a, b) => ORDER[byId[a].category] - ORDER[byId[b].category]);

  const plan = [...chosen];
  for (let i = 0; chosen.length && !long(plan) && i < chosen.length * (MAX_ROUNDS - 1); i++) plan.push(chosen[i % chosen.length]);
  return plan;
}
