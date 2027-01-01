export type Category = "taichi" | "strength" | "power" | "cardio" | "desk" | "physio";
export type Level = "beginner" | "intermediate" | "advanced";

export interface LevelParams {
  /** repeated rounds of the same exercise, with rest between */
  sets?: number;
  /** seconds to hold a static pose */
  holdSec?: number;
  /** number of full loop repetitions */
  reps?: number;
  /** seconds of continuous flow (tai chi style) */
  durationSec?: number;
}

export interface LocalizedText {
  en: string;
  cs: string;
}

/** What a physiotherapist or trainer adds to the plain instructions. */
export interface ProInfo {
  goal?: LocalizedText;
  mistakes?: LocalizedText;
  breathing?: LocalizedText;
  progression?: LocalizedText;
  frequency?: LocalizedText;
  stop?: LocalizedText;
}

export interface Exercise {
  pro?: ProInfo;
  id: string;
  category: Category;
  name: LocalizedText;
  muscles: LocalizedText;
  cues: { en: string[]; cs: string[] };
  safetyNote?: LocalizedText;
  prop?: "mat" | "chair" | null;
  levels: Record<Level, LevelParams>;
}

export interface DayPlan {
  dayOfCycle: number; // 0-29
  taichi: string[];
  strength: string[];
  desk: string[];
  /** hard block on top; the level decides how much of it is done */
  intense: string[];
  isRecoveryDay: boolean;
}
