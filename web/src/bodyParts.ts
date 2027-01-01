/** Groups exercises by the part of the body their main muscles belong to. */
import { MOTIONS } from "./body/exercises";
import type { Muscle } from "./body/muscles";

export type BodyPart = "back" | "core" | "shoulders" | "legs" | "arms";

export const BODY_PARTS: BodyPart[] = ["back", "core", "shoulders", "legs", "arms"];

export const PART_MUSCLES: Record<BodyPart, Muscle[]> = {
  back: ["upperBack", "lowerBack", "traps"],
  core: ["abs", "obliques"],
  shoulders: ["shoulders", "neck"],
  legs: ["quads", "hamstrings", "calves", "shins", "glutes", "hipFlexors"],
  arms: ["chest", "biceps", "triceps", "forearms"],
};

export function bodyParts(exerciseId: string): BodyPart[] {
  const primary = MOTIONS[exerciseId]?.primary ?? [];
  return BODY_PARTS.filter((part) => PART_MUSCLES[part].some((m) => primary.includes(m)));
}
