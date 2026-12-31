export type Category = "taichi" | "strength" | "desk";
export type Level = "beginner" | "intermediate" | "advanced";
export type Locale = "en" | "cs";
export type Orientation = "standing" | "kneeling" | "prone" | "supine" | "seated" | "sideLying";

export type JointName =
  | "neck" | "spine"
  | "shoulderL" | "shoulderR" | "elbowL" | "elbowR" | "wristL" | "wristR"
  | "hipL" | "hipR" | "kneeL" | "kneeR" | "ankleL" | "ankleR";

export interface Angles {
  x?: number;
  y?: number;
  z?: number;
}

export interface Pose {
  orientation: Orientation;
  rootYOffset?: number;
  rootTiltX?: number;
  rootTiltZ?: number;
  joints?: Partial<Record<JointName, Angles>>;
}

export interface OrientationBase {
  rootY: number;
  rotX: number;
  rotZ: number;
  joints: Record<JointName, Angles>;
}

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
  poses: string[];
  loopSeconds: number;
  levels: Record<Level, LevelParams>;
}

export interface DayPlan {
  dayOfCycle: number;
  taichi: string[];
  strength: string[];
  isRecoveryDay: boolean;
  deskAlwaysAvailable: string[];
  cycleLength: number;
}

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
