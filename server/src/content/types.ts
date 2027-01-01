export type Category = "taichi" | "strength" | "power" | "cardio" | "desk";
export type Level = "beginner" | "intermediate" | "advanced";

export interface LevelParams {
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

export interface Exercise {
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
