/** Groups exercises by body part: from the main muscles, or stated where a joint is the point. */
import { MOTIONS } from "./body/exercises";
import type { Muscle } from "./body/muscles";

export const BODY_PARTS = ["back", "neck", "shoulders", "arms", "core", "hips", "knees", "ankles"] as const;
export type BodyPart = (typeof BODY_PARTS)[number];

export const PART_MUSCLES: Record<BodyPart, Muscle[]> = {
  back: ["upperBack", "lowerBack"],
  neck: ["neck", "traps"],
  shoulders: ["shoulders"],
  arms: ["chest", "biceps", "triceps", "forearms"],
  core: ["abs", "obliques"],
  hips: ["glutes", "hipFlexors"],
  knees: ["quads", "hamstrings"],
  ankles: ["calves", "shins"],
};

const STATED: Record<string, BodyPart[]> = {
  clamshell: ["hips", "knees"],
  side_leg_raise: ["hips", "knees"],
  prone_leg_raise: ["hips", "knees"],
  straight_leg_raise: ["knees"],
  hamstring_stretch: ["knees", "back"],
  calf_raise_single: ["ankles", "knees"],
  single_leg_balance: ["ankles"],
  scapular_squeeze: ["back", "neck"],
  ytw_raise: ["back", "shoulders"],
  thread_needle: ["back", "shoulders"],
  hip_circles: ["hips", "back"],
  thoracic_extension: ["back"],
  open_book: ["back"],
};

export function bodyParts(exerciseId: string): BodyPart[] {
  const stated = STATED[exerciseId];
  if (stated) return stated;
  const primary = MOTIONS[exerciseId]?.primary ?? [];
  return BODY_PARTS.filter((part) => PART_MUSCLES[part].some((m) => primary.includes(m)));
}
