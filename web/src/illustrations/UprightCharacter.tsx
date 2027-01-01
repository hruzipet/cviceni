import { COLORS, Ground, Head, Limb, MirrorX, VB_H, VB_W } from "./primitives";

export interface LimbAngles {
  rot1: number;
  rot2: number;
}

export interface UprightPose {
  seated?: boolean;
  armL?: LimbAngles;
  armR?: LimbAngles;
  headTilt?: number;
  headTurn?: number;
  torsoLean?: number;
  crouch?: number;
}

const REST_ARM: LimbAngles = { rot1: 6, rot2: 8 };

export function UprightCharacter({ pose, prop }: { pose: UprightPose; prop?: "chair" | null }) {
  const seated = pose.seated ?? false;
  const crouch = pose.crouch ?? 0;
  const armL = pose.armL ?? REST_ARM;
  const armR = pose.armR ?? REST_ARM;
  const torsoLean = pose.torsoLean ?? 0;

  const hipX = 100;
  const hipY = seated ? 168 : 150 + crouch * 20;
  const shoulderY = hipY - 55;
  const headY = shoulderY - 26;
  const bodyLift = seated ? 0 : crouch * 20;

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width="100%" height="100%">
      <Ground />
      {prop === "chair" && (
        <g>
          <rect x={55} y={hipY + 2} width={90} height={10} rx={4} fill={COLORS.chairDark} />
          <rect x={58} y={hipY + 10} width={8} height={55} fill={COLORS.chairDark} />
          <rect x={134} y={hipY + 10} width={8} height={55} fill={COLORS.chairDark} />
          <rect x={128} y={hipY - 50} width={10} height={60} rx={4} fill={COLORS.chair} />
        </g>
      )}

      {/* legs */}
      {seated ? (
        <g>
          <rect x={hipX - 34} y={hipY - 6} width={30} height={16} rx={8} fill={COLORS.pants} />
          <rect x={hipX - 30} y={hipY + 6} width={16} height={50} rx={7} fill={COLORS.pants} />
          <rect x={hipX - 34} y={hipY + 52} width={24} height={10} rx={4} fill={COLORS.shoe} />
          <rect x={hipX + 4} y={hipY - 6} width={30} height={16} rx={8} fill={COLORS.pants} />
          <rect x={hipX + 14} y={hipY + 6} width={16} height={50} rx={7} fill={COLORS.pants} />
          <rect x={hipX + 10} y={hipY + 52} width={24} height={10} rx={4} fill={COLORS.shoe} />
        </g>
      ) : (
        <g>
          <Limb
            x={hipX + 10}
            y={hipY}
            rot1={crouch * 12}
            rot2={crouch * 45}
            len1={42}
            len2={40}
            thickness={20}
            color={COLORS.pants}
            endCircle={COLORS.shoe}
          />
          <MirrorX>
            <Limb
              x={VB_W - (hipX - 10)}
              y={hipY}
              rot1={crouch * 12}
              rot2={crouch * 45}
              len1={42}
              len2={40}
              thickness={20}
              color={COLORS.pants}
              endCircle={COLORS.shoe}
            />
          </MirrorX>
        </g>
      )}

      {/* torso + head + arms, leaning from the hip */}
      <g transform={`translate(0,${bodyLift}) rotate(${torsoLean}, ${hipX}, ${hipY})`}>
        <rect x={hipX - 24} y={shoulderY} width={48} height={hipY - shoulderY + 8} rx={16} fill={COLORS.shirt} />
        <Head x={hipX} y={headY} tilt={pose.headTilt ?? 0} turn={pose.headTurn ?? 0} />

        <Limb x={hipX + 22} y={shoulderY + 4} rot1={armR.rot1} rot2={armR.rot2} len1={44} len2={38} thickness={15} color={COLORS.shirtDark} endCircle={COLORS.skin} />
        <MirrorX>
          <Limb
            x={VB_W - (hipX - 22)}
            y={shoulderY + 4}
            rot1={armL.rot1}
            rot2={armL.rot2}
            len1={44}
            len2={38}
            thickness={15}
            color={COLORS.shirtDark}
            endCircle={COLORS.skin}
          />
        </MirrorX>
      </g>
    </svg>
  );
}
