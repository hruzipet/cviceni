import { COLORS, Head } from "./primitives";

export interface FoldedKneelingPose {
  reach?: number; // 0-1, how far the arms stretch forward
}

const GROUND_Y = 172;

export function FoldedKneeling({ pose }: { pose: FoldedKneelingPose }) {
  const reach = pose.reach ?? 0.6;
  const hip = { x: 165, y: GROUND_Y - 30 };
  const head = { x: 55 - reach * 10, y: GROUND_Y - 14 };

  return (
    <svg viewBox="0 0 240 200" width="100%" height="100%">
      <rect x={15} y={GROUND_Y} width={210} height={14} rx={7} fill={COLORS.mat} />

      {/* legs folded under, sitting on heels */}
      <rect x={150} y={GROUND_Y - 34} width={55} height={34} rx={14} fill={COLORS.pants} />
      <rect x={196} y={GROUND_Y - 40} width={18} height={40} rx={9} fill={COLORS.pants} />

      {/* torso folded forward over the thighs */}
      <line x1={hip.x} y1={hip.y} x2={head.x + 14} y2={head.y + 4} stroke={COLORS.shirt} strokeWidth={30} strokeLinecap="round" />

      {/* arms reaching forward along the ground */}
      <line x1={hip.x - 20} y1={hip.y + 6} x2={20 + reach * 6} y2={GROUND_Y - 8} stroke={COLORS.shirtDark} strokeWidth={13} strokeLinecap="round" />

      <Head x={head.x} y={head.y} tilt={20} />
    </svg>
  );
}
