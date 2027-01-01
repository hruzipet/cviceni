/** How long each exercise of a day takes at a given level. */
import { loopSeconds, MOTIONS, TWO_SIDED, variant } from "./body/exercises";
import { bodyParts, BODY_PARTS, type BodyPart } from "./bodyParts";
import { forLevel } from "./programs";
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
  duration?: number;
  set: number;
  sets: number;
}

export function step(exercise: Exercise, level: Level, mirrored = false, set = 1): Step {
  const { reps, holdSec: hold, durationSec, sets = 1 } = exercise.levels[level];
  const loop = loopSeconds(variant(MOTIONS[exercise.id], { hold }));
  return { exercise, mirrored, loop, seconds: durationSec ?? loop * (reps ?? 1), reps, hold, duration: durationSec, set, sets };
}

/** How many exercises of the hard block each level does. */
const INTENSE: Record<Level, number> = { beginner: 2, intermediate: 3, advanced: 4 };

export const dayIntense = (day: CycleDay, level: Level) => forLevel(day.intense.slice(0, INTENSE[level]), level);

export const dayIds = (day: CycleDay, level: Level) => [...new Set([...day.taichi, ...day.strength, ...dayIntense(day, level), ...day.desk])];

export const daySteps = (day: CycleDay, byId: Record<string, Exercise>, level: Level) => stepsFor(dayIds(day, level), byId, level);

export function stepsFor(ids: string[], byId: Record<string, Exercise>, level: Level): Step[] {
  return ids.flatMap((id) => {
    const exercise = byId[id];
    if (!exercise) return [];
    const sides = TWO_SIDED.has(id) ? [false, true] : [false];
    return Array.from({ length: exercise.levels[level].sets ?? 1 }, (_, i) => sides.map((mirrored) => step(exercise, level, mirrored, i + 1))).flat();
  });
}

export const dayMinutes = (steps: Step[]) => Math.round(steps.reduce((sum, s) => sum + s.seconds + BREAK_SECONDS, 0) / 60);

export function repsLine(s: Step, t: (key: "viewer_reps" | "viewer_sets" | "viewer_hold" | "viewer_duration" | "side_note", vars?: Record<string, number>) => string): string {
  const parts: string[] = [];
  if (s.reps) parts.push(s.sets > 1 ? t("viewer_sets", { sets: s.sets, count: s.reps }) : t("viewer_reps", { count: s.reps }));
  if (s.hold) parts.push(t("viewer_hold", { sec: s.hold }));
  if (s.duration) parts.push(t("viewer_duration", { sec: s.duration }));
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

const ORDER = { taichi: 0, cardio: 1, power: 2, strength: 3, physio: 4, desk: 5 };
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
  // warm up first, hard work in the middle, stretches last
  chosen.sort((a, b) => ORDER[byId[a].category] - ORDER[byId[b].category]);

  const plan = [...chosen];
  for (let i = 0; chosen.length && !long(plan) && i < chosen.length * (MAX_ROUNDS - 1); i++) plan.push(chosen[i % chosen.length]);
  return plan;
}
