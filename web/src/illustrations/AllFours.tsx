import { COLORS, Head, Limb } from "./primitives";

export interface AllFoursPose {
  spineArch?: number; // -1 (cow, sags down) .. 1 (cat, arches up)
  armLift?: number; // 0-1, front support arm lifts & reaches forward
  legLift?: number; // 0-1, rear support leg lifts & reaches backward
}

const HIP = { x: 75, y: 102 };
const SHOULDER = { x: 190, y: 92 };

export function AllFours({ pose }: { pose: AllFoursPose }) {
  const arch = pose.spineArch ?? 0;
  const armLift = pose.armLift ?? 0;
  const legLift = pose.legLift ?? 0;
  const midX = (HIP.x + SHOULDER.x) / 2;
  const midY = (HIP.y + SHOULDER.y) / 2 - arch * 22;

  return (
    <svg viewBox="0 0 240 200" width="100%" height="100%">
      <rect x={20} y={172} width={200} height={14} rx={7} fill={COLORS.mat} />

      {/* rear support leg */}
      <Limb x={HIP.x - 8} y={HIP.y + 6} rot1={-5 + legLift * 115} rot2={10 - legLift * 15} len1={34} len2={32} thickness={19} color={COLORS.pants} endCircle={COLORS.shoe} />

      {/* spine (quadratic curve from hip to shoulder) */}
      <path
        d={`M ${HIP.x} ${HIP.y} Q ${midX} ${midY} ${SHOULDER.x} ${SHOULDER.y}`}
        stroke={COLORS.shirt}
        strokeWidth={30}
        strokeLinecap="round"
        fill="none"
      />

      <Head x={SHOULDER.x + 16} y={SHOULDER.y - 6} tilt={-10 + arch * 10} />

      {/* front support arm */}
      <Limb
        x={SHOULDER.x + 2}
        y={SHOULDER.y + 8}
        rot1={10 - armLift * 100}
        rot2={8 - armLift * 10}
        len1={34}
        len2={30}
        thickness={15}
        color={COLORS.shirtDark}
        endCircle={COLORS.skin}
      />

      {/* near-side (decorative) limbs, always touching the mat */}
      <Limb x={HIP.x + 16} y={HIP.y + 8} rot1={-2} rot2={6} len1={34} len2={32} thickness={19} color={COLORS.pants} endCircle={COLORS.shoe} />
      <Limb x={SHOULDER.x - 14} y={SHOULDER.y + 10} rot1={4} rot2={4} len1={34} len2={30} thickness={15} color={COLORS.shirtDark} endCircle={COLORS.skin} />
    </svg>
  );
}
