import { COLORS, Head } from "./primitives";

export interface PronePose {
  chestLift?: number; // 0-1
  legLift?: number; // 0-1
  armsForward?: boolean; // superman: arms stretched forward in line with the body
  supportArms?: boolean; // plank/cobra: forearms propping the chest up
}

const HIP = { x: 95, y: 158 };
const TORSO_LEN = 68;
const GROUND_Y = 170;

export function Prone({ pose }: { pose: PronePose }) {
  const chestLift = pose.chestLift ?? 0;
  const legLift = pose.legLift ?? 0;
  const torsoAngle = -chestLift * 26;
  const rad = (torsoAngle * Math.PI) / 180;
  const shoulderX = HIP.x + TORSO_LEN * Math.cos(rad);
  const shoulderY = HIP.y + TORSO_LEN * Math.sin(rad);

  return (
    <svg viewBox="0 0 240 200" width="100%" height="100%">
      <rect x={15} y={GROUND_Y} width={210} height={14} rx={7} fill={COLORS.mat} />

      {/* legs, lying along the ground, lifting for superman */}
      <g transform={`translate(${HIP.x},${HIP.y}) rotate(${90 + legLift * 65})`}>
        <rect x={-10} y={0} width={20} height={58} rx={10} fill={COLORS.pants} />
        <circle cx={0} cy={58} r={9} fill={COLORS.shoe} />
      </g>

      {/* support forearm for plank / cobra */}
      {pose.supportArms && (
        <g transform={`translate(${shoulderX - 8},${shoulderY + 6}) rotate(${12 - chestLift * 20})`}>
          <rect x={-8} y={0} width={16} height={GROUND_Y - shoulderY - 4} rx={8} fill={COLORS.shirtDark} />
        </g>
      )}

      {/* torso */}
      <g transform={`translate(${HIP.x},${HIP.y}) rotate(${torsoAngle})`}>
        <rect x={0} y={-15} width={TORSO_LEN} height={30} rx={15} fill={COLORS.shirt} />
      </g>

      <Head x={shoulderX + 14} y={shoulderY - 4 - chestLift * 4} tilt={-8 - chestLift * 12} />

      {/* arm stretched forward for superman */}
      {pose.armsForward && (
        <g transform={`translate(${shoulderX + 4},${shoulderY - 2}) rotate(${torsoAngle - 8})`}>
          <rect x={0} y={-6} width={42} height={12} rx={6} fill={COLORS.shirtDark} />
          <circle cx={42} cy={0} r={8} fill={COLORS.skin} />
        </g>
      )}
    </svg>
  );
}
