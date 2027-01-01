import { COLORS, Head, Limb } from "./primitives";
import type { LimbAngles } from "./UprightCharacter";

export interface SupinePose {
  legL?: LimbAngles;
  legR?: LimbAngles;
  armL?: LimbAngles;
  armR?: LimbAngles;
  hipLift?: number; // 0-1
  headLift?: number; // 0-1
}

export const SUPINE_REST_LEG: LimbAngles = { rot1: 92, rot2: 3 };
export const SUPINE_BENT_LEG: LimbAngles = { rot1: 135, rot2: -110 };
export const SUPINE_TABLETOP_LEG: LimbAngles = { rot1: 178, rot2: -95 };
export const SUPINE_KNEE_TO_CHEST: LimbAngles = { rot1: 205, rot2: -110 };
const REST_LEG = SUPINE_REST_LEG;
const REST_ARM: LimbAngles = { rot1: 100, rot2: 15 };
const GROUND_Y = 172;
const SHOULDER = { x: 150, y: GROUND_Y - 14 };

export function Supine({ pose }: { pose: SupinePose }) {
  const hipLift = pose.hipLift ?? 0;
  const headLift = pose.headLift ?? 0;
  const hip = { x: 100, y: GROUND_Y - 14 - hipLift * 26 };

  return (
    <svg viewBox="0 0 240 200" width="100%" height="100%">
      <rect x={15} y={GROUND_Y} width={210} height={14} rx={7} fill={COLORS.mat} />

      <Limb x={hip.x - 6} y={hip.y} rot1={(pose.legL ?? REST_LEG).rot1} rot2={(pose.legL ?? REST_LEG).rot2} len1={34} len2={32} thickness={19} color={COLORS.pants} endCircle={COLORS.shoe} />
      <Limb x={hip.x + 6} y={hip.y} rot1={(pose.legR ?? REST_LEG).rot1} rot2={(pose.legR ?? REST_LEG).rot2} len1={34} len2={32} thickness={19} color={COLORS.pants} endCircle={COLORS.shoe} />

      {/* torso bridges between hip and shoulder */}
      <line x1={hip.x} y1={hip.y} x2={SHOULDER.x} y2={SHOULDER.y} stroke={COLORS.shirt} strokeWidth={30} strokeLinecap="round" />

      <Limb x={SHOULDER.x + 4} y={SHOULDER.y - 6} rot1={(pose.armR ?? REST_ARM).rot1} rot2={(pose.armR ?? REST_ARM).rot2} len1={32} len2={28} thickness={14} color={COLORS.shirtDark} endCircle={COLORS.skin} />
      <Limb x={SHOULDER.x - 2} y={SHOULDER.y - 10} rot1={(pose.armL ?? REST_ARM).rot1} rot2={(pose.armL ?? REST_ARM).rot2} len1={32} len2={28} thickness={14} color={COLORS.shirtDark} endCircle={COLORS.skin} />

      <Head x={SHOULDER.x + 16} y={SHOULDER.y - headLift * 15} tilt={-8 - headLift * 15} />
    </svg>
  );
}
