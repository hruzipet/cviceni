export type Category = "taichi" | "strength" | "power" | "cardio" | "desk";
export type Level = "beginner" | "intermediate" | "advanced";
export type Locale = "en" | "cs";

export interface LevelParams {
  holdSec?: number;
  reps?: number;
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
  dayOfCycle: number;
  taichi: string[];
  strength: string[];
  desk: string[];
  /** hard block on top; the level decides how much of it is done */
  intense: string[];
  isRecoveryDay: boolean;
  cycleLength: number;
}

export type CycleDay = Omit<DayPlan, "cycleLength">;

export interface Profile {
  id: string;
  name: string;
  color: string;
  level: Level;
  locale: Locale;
  is_child: 0 | 1;
}

export interface Completion {
  exercise_id: string;
  date: string;
}
