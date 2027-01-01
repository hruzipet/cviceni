import type { LimbAngles, UprightPose } from "./UprightCharacter";
import type { AllFoursPose } from "./AllFours";
import type { PronePose } from "./Prone";
import { SUPINE_BENT_LEG, SUPINE_KNEE_TO_CHEST, SUPINE_REST_LEG, SUPINE_TABLETOP_LEG, type SupinePose } from "./Supine";
import type { SidePlankPose } from "./SidePlank";
import type { FoldedKneelingPose } from "./FoldedKneeling";

export type IllustrationSpec =
  | { kind: "upright"; prop?: "chair" | null; keyframes: [UprightPose, UprightPose] }
  | { kind: "allFours"; keyframes: [AllFoursPose, AllFoursPose] }
  | { kind: "prone"; keyframes: [PronePose, PronePose] }
  | { kind: "supine"; keyframes: [SupinePose, SupinePose] }
  | { kind: "sidePlank"; keyframes: [SidePlankPose, SidePlankPose] }
  | { kind: "foldedKneeling"; keyframes: [FoldedKneelingPose, FoldedKneelingPose] };

const ARM_UP: LimbAngles = { rot1: 175, rot2: -5 };
const ARM_REST: LimbAngles = { rot1: 6, rot2: 8 };

export const ILLUSTRATIONS: Record<string, IllustrationSpec> = {
  // --- tai chi ---
  taichi_hold_heavens: { kind: "upright", keyframes: [{ armL: ARM_REST, armR: ARM_REST }, { armL: ARM_UP, armR: ARM_UP }] },
  taichi_archer: {
    kind: "upright",
    keyframes: [
      { armR: { rot1: 95, rot2: 5 }, armL: { rot1: 60, rot2: 95 }, headTurn: 25 },
      { armL: { rot1: 95, rot2: 5 }, armR: { rot1: 60, rot2: 95 }, headTurn: -25 },
    ],
  },
  taichi_separate_heaven_earth: {
    kind: "upright",
    keyframes: [{ armR: ARM_UP, armL: ARM_REST }, { armL: ARM_UP, armR: ARM_REST }],
  },
  taichi_look_back: {
    kind: "upright",
    keyframes: [{ headTurn: 40, headTilt: 6 }, { headTurn: -40, headTilt: -6 }],
  },
  taichi_sway_tail: {
    kind: "upright",
    keyframes: [
      { torsoLean: 16, armL: { rot1: 25, rot2: 70 }, armR: { rot1: 25, rot2: 70 } },
      { torsoLean: -16, armL: { rot1: 25, rot2: 70 }, armR: { rot1: 25, rot2: 70 } },
    ],
  },
  taichi_clench_fists: {
    kind: "upright",
    keyframes: [
      { crouch: 0.55, armR: { rot1: 70, rot2: 90 }, armL: { rot1: 70, rot2: 90 } },
      { crouch: 0.55, armR: { rot1: 35, rot2: 15 }, armL: { rot1: 70, rot2: 90 } },
    ],
  },
  taichi_heel_raise: { kind: "upright", keyframes: [{ crouch: 0 }, { crouch: -0.3 }] },
  taichi_toe_touch: {
    kind: "upright",
    keyframes: [
      { torsoLean: 0, armL: ARM_REST, armR: ARM_REST },
      { torsoLean: 42, armL: { rot1: 168, rot2: -5 }, armR: { rot1: 168, rot2: -5 } },
    ],
  },

  // --- strength / back ---
  cat_cow: { kind: "allFours", keyframes: [{ spineArch: 1 }, { spineArch: -1 }] },
  bird_dog: { kind: "allFours", keyframes: [{ armLift: 0, legLift: 0 }, { armLift: 1, legLift: 1 }] },
  dead_bug: {
    kind: "supine",
    keyframes: [
      { legL: SUPINE_TABLETOP_LEG, legR: SUPINE_TABLETOP_LEG, armL: ARM_UP, armR: ARM_UP },
      { legL: SUPINE_TABLETOP_LEG, legR: { rot1: 140, rot2: -15 }, armL: { rot1: 195, rot2: 10 }, armR: ARM_UP },
    ],
  },
  glute_bridge: {
    kind: "supine",
    keyframes: [{ legL: SUPINE_BENT_LEG, legR: SUPINE_BENT_LEG, hipLift: 0 }, { legL: SUPINE_BENT_LEG, legR: SUPINE_BENT_LEG, hipLift: 0.85 }],
  },
  side_plank: { kind: "sidePlank", keyframes: [{ hipHeight: 0.1 }, { hipHeight: 1, topArmUp: true }] },
  curl_up: {
    kind: "supine",
    keyframes: [
      { legL: SUPINE_REST_LEG, legR: SUPINE_BENT_LEG, headLift: 0 },
      { legL: SUPINE_REST_LEG, legR: SUPINE_BENT_LEG, headLift: 1 },
    ],
  },
  plank: { kind: "prone", keyframes: [{ supportArms: true, chestLift: 0 }, { supportArms: true, chestLift: 0.05 }] },
  superman: {
    kind: "prone",
    keyframes: [{ armsForward: true, chestLift: 0, legLift: 0 }, { armsForward: true, chestLift: 0.9, legLift: 0.9 }],
  },
  childs_pose: { kind: "foldedKneeling", keyframes: [{ reach: 0.5 }, { reach: 0.65 }] },
  cobra_stretch: { kind: "prone", keyframes: [{ supportArms: true, chestLift: 0 }, { supportArms: true, chestLift: 0.8 }] },
  knee_to_chest: {
    kind: "supine",
    keyframes: [{ legL: SUPINE_REST_LEG, legR: SUPINE_REST_LEG }, { legL: SUPINE_KNEE_TO_CHEST, legR: SUPINE_KNEE_TO_CHEST }],
  },
  standing_back_extension: { kind: "upright", keyframes: [{ torsoLean: 0 }, { torsoLean: -18 }] },
  pelvic_tilt: {
    kind: "supine",
    keyframes: [{ legL: SUPINE_BENT_LEG, legR: SUPINE_BENT_LEG, hipLift: 0.05 }, { legL: SUPINE_BENT_LEG, legR: SUPINE_BENT_LEG, hipLift: 0.25 }],
  },
  wall_angels: {
    kind: "upright",
    keyframes: [
      { armL: { rot1: 80, rot2: -85 }, armR: { rot1: 80, rot2: -85 } },
      { armL: { rot1: 150, rot2: -85 }, armR: { rot1: 150, rot2: -85 } },
    ],
  },
  standing_side_bend: {
    kind: "upright",
    keyframes: [
      { torsoLean: 22, armR: ARM_UP, armL: ARM_REST },
      { torsoLean: -22, armL: ARM_UP, armR: ARM_REST },
    ],
  },

  // --- desk breaks ---
  desk_neck_side_stretch: { kind: "upright", prop: "chair", keyframes: [{ seated: true, headTilt: 22 }, { seated: true, headTilt: -22 }] },
  desk_chin_tucks: { kind: "upright", prop: "chair", keyframes: [{ seated: true, headTilt: 8 }, { seated: true, headTilt: -14 }] },
  desk_shoulder_shrugs: {
    kind: "upright",
    prop: "chair",
    keyframes: [
      { seated: true, armL: { rot1: 16, rot2: 10 }, armR: { rot1: 16, rot2: 10 } },
      { seated: true, armL: { rot1: -8, rot2: 4 }, armR: { rot1: -8, rot2: 4 } },
    ],
  },
  desk_shoulder_circles: {
    kind: "upright",
    prop: "chair",
    keyframes: [
      { seated: true, armL: { rot1: 20, rot2: 15 }, armR: { rot1: 20, rot2: 15 } },
      { seated: true, armL: { rot1: 60, rot2: -20 }, armR: { rot1: 60, rot2: -20 } },
    ],
  },
  desk_chest_opener: {
    kind: "upright",
    prop: "chair",
    keyframes: [
      { seated: true, armL: { rot1: 60, rot2: 85 }, armR: { rot1: 60, rot2: 85 } },
      { seated: true, armL: { rot1: -20, rot2: 60 }, armR: { rot1: -20, rot2: 60 }, torsoLean: -8 },
    ],
  },
  desk_seated_twist: { kind: "upright", prop: "chair", keyframes: [{ seated: true, headTurn: 32 }, { seated: true, headTurn: -32 }] },
  desk_wrist_stretch: {
    kind: "upright",
    prop: "chair",
    keyframes: [
      { seated: true, armL: { rot1: 80, rot2: 5 }, armR: { rot1: 80, rot2: 5 } },
      { seated: true, armL: { rot1: 80, rot2: 14 }, armR: { rot1: 80, rot2: 14 } },
    ],
  },
  desk_figure_4: { kind: "upright", prop: "chair", keyframes: [{ seated: true, torsoLean: 0 }, { seated: true, torsoLean: 14 }] },
  desk_ankle_circles: { kind: "upright", prop: "chair", keyframes: [{ seated: true, headTilt: 2 }, { seated: true, headTilt: -2 }] },
  desk_calf_stretch: { kind: "upright", keyframes: [{ torsoLean: 0 }, { torsoLean: 12 }] },
};
