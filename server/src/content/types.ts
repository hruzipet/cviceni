export type Category = "taichi" | "strength" | "desk";
export type Level = "beginner" | "intermediate" | "advanced";
export type Orientation = "standing" | "kneeling" | "prone" | "supine" | "seated" | "sideLying";

export type JointName =
  | "neck"
  | "spine"
  | "shoulderL"
  | "shoulderR"
  | "elbowL"
  | "elbowR"
  | "hipL"
  | "hipR"
  | "kneeL"
  | "kneeR"
  | "ankleL"
  | "ankleR"
  | "wristL"
  | "wristR";

export interface Angles {
  x?: number;
  y?: number;
  z?: number;
}

/** A single pose: joint deltas on top of its orientation's base stance, plus a small root offset. */
export interface Pose {
  orientation: Orientation;
  rootYOffset?: number;
  rootTiltX?: number;
  rootTiltZ?: number;
  joints?: Partial<Record<JointName, Angles>>;
}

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
  /** sequence of pose ids (from poses.ts), interpolated in order and looped */
  poses: string[];
  /** total seconds for one pass through `poses` before it loops */
  loopSeconds: number;
  levels: Record<Level, LevelParams>;
}

export interface DayPlan {
  dayOfCycle: number; // 0-29
  taichi: string[];
  strength: string[];
  isRecoveryDay: boolean;
}
