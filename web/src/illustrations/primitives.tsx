export const VB_W = 200;
export const VB_H = 240;

export const COLORS = {
  skin: "#e8b894",
  hair: "#4a3528",
  shirt: "#3fa6a0",
  shirtDark: "#2f7f7a",
  pants: "#2c3550",
  shoe: "#1c2433",
  mat: "#6f5fd6",
  chair: "#8a6a4a",
  chairDark: "#6b4e34",
  outline: "#0b0f17",
};

/** Mirrors its children horizontally around the vertical center of the viewBox. */
export function MirrorX({ children }: { children: React.ReactNode }) {
  return <g transform={`translate(${VB_W},0) scale(-1,1)`}>{children}</g>;
}

/**
 * A two-segment limb (arm or leg) pivoting at (x, y).
 * `rot1`=0 means the limb hangs straight down; positive rotates it outward/forward (clockwise in SVG).
 * `rot2` bends the second segment (elbow/knee); 0 is straight.
 */
export function Limb({
  x,
  y,
  rot1,
  rot2,
  len1,
  len2,
  thickness,
  color,
  endCircle,
}: {
  x: number;
  y: number;
  rot1: number;
  rot2: number;
  len1: number;
  len2: number;
  thickness: number;
  color: string;
  endCircle?: string;
}) {
  const w = thickness / 2;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot1})`}>
      <rect x={-w} y={0} width={thickness} height={len1} rx={w} fill={color} />
      <g transform={`translate(0,${len1}) rotate(${rot2})`}>
        <rect x={-w * 0.9} y={0} width={thickness * 0.9} height={len2} rx={w * 0.9} fill={color} />
        {endCircle && <circle cx={0} cy={len2} r={thickness * 0.42} fill={endCircle} />}
      </g>
    </g>
  );
}

export function Head({ x, y, tilt = 0, turn = 0 }: { x: number; y: number; tilt?: number; turn?: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${tilt})`}>
      <g transform={`scale(${1 - Math.min(Math.abs(turn) / 120, 0.4)},1)`}>
        <circle cx={0} cy={0} r={16} fill={COLORS.skin} />
        <path d="M -16 -2 A 16 16 0 0 1 16 -2 L 16 -9 A 16 12 0 0 0 -16 -9 Z" fill={COLORS.hair} />
      </g>
    </g>
  );
}

export function Ground({ w = VB_W, y = VB_H - 8 }: { w?: number; y?: number }) {
  return <ellipse cx={w / 2} cy={y} rx={w * 0.42} ry={7} fill="#000" opacity={0.25} />;
}
