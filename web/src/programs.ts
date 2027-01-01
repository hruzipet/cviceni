/** Ready-made trainings and the swaps that make hard moves manageable for beginners. */
import type { Level } from "./types";

const EASIER: Record<string, string> = {
  pushup: "knee_pushup",
  wide_pushup: "knee_pushup",
  diamond_pushup: "knee_pushup",
  pike_pushup: "knee_pushup",
  burpee: "squat",
  jump_squat: "squat",
};

export const forLevel = (ids: string[], level: Level): string[] =>
  level === "beginner" ? [...new Set(ids.map((id) => EASIER[id] ?? id))] : ids;

export type ProgramId = "taichi" | "burn" | "core" | "pushups" | "full";

export interface Program {
  id: ProgramId;
  /** picture on the program card */
  cover: string;
  ids: string[];
  rounds: Record<Level, number>;
}

export const PROGRAMS: Program[] = [
  {
    id: "taichi",
    cover: "taichi_archer",
    ids: ["taichi_hold_heavens", "taichi_archer", "taichi_separate_heaven_earth", "taichi_look_back", "taichi_sway_tail", "taichi_clench_fists", "taichi_toe_touch", "taichi_heel_raise"],
    rounds: { beginner: 1, intermediate: 1, advanced: 2 },
  },
  {
    id: "burn",
    cover: "high_knees",
    ids: ["jumping_jack", "squat", "high_knees", "mountain_climber", "lunge", "skater", "burpee", "boxing", "jump_squat", "butt_kicks"],
    rounds: { beginner: 2, intermediate: 2, advanced: 3 },
  },
  {
    id: "core",
    cover: "bicycle_crunch",
    ids: ["crunch", "superman", "leg_raise", "swimmer", "bicycle_crunch", "reverse_angel", "russian_twist", "bird_dog", "plank", "flutter_kicks", "side_plank", "glute_bridge"],
    rounds: { beginner: 1, intermediate: 1, advanced: 2 },
  },
  {
    id: "pushups",
    cover: "pushup",
    ids: ["knee_pushup", "pushup", "shoulder_tap", "wide_pushup", "plank", "diamond_pushup", "superman", "pike_pushup"],
    rounds: { beginner: 3, intermediate: 2, advanced: 3 },
  },
  {
    id: "full",
    cover: "burpee",
    ids: ["jumping_jack", "pushup", "squat", "bicycle_crunch", "mountain_climber", "swimmer", "jump_squat", "plank", "burpee", "russian_twist"],
    rounds: { beginner: 2, intermediate: 2, advanced: 3 },
  },
];

export function programIds(program: Program, level: Level): string[] {
  const ids = forLevel(program.ids, level);
  return Array.from({ length: program.rounds[level] }, () => ids).flat();
}
