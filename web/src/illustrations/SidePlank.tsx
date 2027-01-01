import { COLORS, Head } from "./primitives";

export interface SidePlankPose {
  hipHeight?: number; // 0 (resting) - 1 (fully lifted, straight line)
  topArmUp?: boolean;
}

const GROUND_Y = 172;
const HIP = { x: 70, y: GROUND_Y - 10 };

export function SidePlank({ pose }: { pose: SidePlankPose }) {
  const lift = pose.hipHeight ?? 0;
  const shoulder = { x: 185, y: GROUND_Y - 14 - lift * 22 };
  const hipY = HIP.y - lift * 16;

  return (
    <svg viewBox="0 0 240 200" width="100%" height="100%">
      <rect x={15} y={GROUND_Y} width={210} height={14} rx={7} fill={COLORS.mat} />

      {/* legs, stacked, resting on the ground */}
      <rect x={15} y={GROUND_Y - 22} width={90} height={18} rx={9} fill={COLORS.pants} />
      <rect x={20} y={GROUND_Y - 30} width={85} height={16} rx={8} fill={COLORS.pants} opacity={0.85} />

      {/* torso, a straight line from hip to shoulder */}
      <line x1={HIP.x} y1={hipY} x2={shoulder.x} y2={shoulder.y} stroke={COLORS.shirt} strokeWidth={28} strokeLinecap="round" />

      {/* supporting forearm down to the ground */}
      <line x1={shoulder.x - 6} y1={shoulder.y + 6} x2={shoulder.x - 22} y2={GROUND_Y - 6} stroke={COLORS.shirtDark} strokeWidth={14} strokeLinecap="round" />

      {/* top arm: resting on the hip, or raised for the fuller hold */}
      {pose.topArmUp ? (
        <line x1={(HIP.x + shoulder.x) / 2} y1={(hipY + shoulder.y) / 2 - 4} x2={shoulder.x + 14} y2={shoulder.y - 34} stroke={COLORS.shirtDark} strokeWidth={13} strokeLinecap="round" />
      ) : (
        <line x1={(HIP.x + shoulder.x) / 2} y1={(hipY + shoulder.y) / 2 - 4} x2={HIP.x + 10} y2={hipY - 14} stroke={COLORS.shirtDark} strokeWidth={13} strokeLinecap="round" />
      )}

      <Head x={shoulder.x + 14} y={shoulder.y - 2} tilt={-6} />
    </svg>
  );
}
