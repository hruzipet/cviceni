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

export type ProgramId = "taichi" | "burn" | "core" | "pushups" | "full" | "knees" | "neck" | "shoulders" | "lowback" | "ankles" | "desk";

export interface Program {
  id: ProgramId;
  physio?: boolean;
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

/** Physiotherapy programmes run warm-up, strengthening, stretching; volume comes from the sets of each exercise. */
const physio = (id: ProgramId, cover: string, warmUp: string[], main: string[], coolDown: string[]): Program => ({
  id,
  physio: true,
  cover,
  ids: [...warmUp, ...main, ...coolDown],
  rounds: { beginner: 1, intermediate: 1, advanced: 1 },
});

PROGRAMS.push(
  physio("knees", "half_squat", ["hip_circles", "taichi_heel_raise"], ["straight_leg_raise", "seated_leg_extension", "hamstring_curl", "side_leg_raise", "half_squat", "calf_raise_single"], ["quad_stretch", "hamstring_stretch", "desk_calf_stretch"]),
  physio("neck", "levator_stretch", ["arm_circles", "desk_shoulder_circles"], ["deep_neck_nod", "desk_chin_tucks", "neck_iso_front", "neck_iso_side", "neck_iso_back", "scapular_squeeze", "wall_angels"], ["desk_neck_side_stretch", "levator_stretch", "thoracic_extension"]),
  physio("shoulders", "shoulder_rotation", ["arm_circles", "pendulum"], ["shoulder_rotation", "scapular_squeeze", "ytw_raise", "wall_angels", "thread_needle"], ["cross_body_stretch", "open_book"]),
  physio("lowback", "bird_dog", ["diaphragm_breathing", "cat_cow"], ["pelvic_tilt", "curl_up", "side_plank", "bird_dog", "glute_bridge", "clamshell"], ["knee_to_chest", "childs_pose", "hip_flexor_stretch"]),
  physio("ankles", "single_leg_balance", ["hip_circles", "desk_ankle_circles"], ["taichi_heel_raise", "calf_raise_single", "tibialis_raise", "single_leg_balance", "half_squat"], ["desk_calf_stretch"]),
  physio("desk", "desk_chest_opener", ["arm_circles"], ["desk_chin_tucks", "scapular_squeeze", "desk_chest_opener", "thoracic_extension", "desk_wrist_stretch"], ["standing_back_extension", "desk_neck_side_stretch"]),
);

export function programIds(program: Program, level: Level): string[] {
  const ids = forLevel(program.ids, level);
  return Array.from({ length: program.rounds[level] }, () => ids).flat();
}
