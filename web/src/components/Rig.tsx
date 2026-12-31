import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Angles, JointName, OrientationBase, Pose } from "../types";

const JOINTS: JointName[] = [
  "neck", "spine",
  "shoulderL", "shoulderR", "elbowL", "elbowR", "wristL", "wristR",
  "hipL", "hipR", "kneeL", "kneeR", "ankleL", "ankleR",
];

const deg = THREE.MathUtils.degToRad;
const lerp = THREE.MathUtils.lerp;
const smooth = (t: number) => t * t * (3 - 2 * t);

function angleAt(a: Angles | undefined, axis: "x" | "y" | "z"): number {
  return a?.[axis] ?? 0;
}

/** Resolves a pose's absolute joint angles (orientation base + pose delta) and root transform. */
function resolvePose(pose: Pose, base: OrientationBase) {
  const joints: Record<JointName, THREE.Euler> = {} as any;
  for (const j of JOINTS) {
    const b = base.joints[j];
    const d = pose.joints?.[j];
    joints[j] = new THREE.Euler(
      deg(angleAt(b, "x") + angleAt(d, "x")),
      deg(angleAt(b, "y") + angleAt(d, "y")),
      deg(angleAt(b, "z") + angleAt(d, "z")),
    );
  }
  return {
    joints,
    rootY: base.rootY + (pose.rootYOffset ?? 0),
    rotX: deg(base.rotX + (pose.rootTiltX ?? 0)),
    rotZ: deg(base.rotZ + (pose.rootTiltZ ?? 0)),
  };
}

interface RigProps {
  poseSequence: Pose[];
  orientationBase: Record<string, OrientationBase>;
  loopSeconds: number;
  playing: boolean;
  bodyColor?: string;
  skinColor?: string;
}

const ARM_R = 0.05, UPPER_ARM = 0.26, FOREARM = 0.22;
const LEG_R = 0.07, THIGH = 0.4, SHIN = 0.38;
const CHEST_REACH = 0.32, HEAD_R = 0.11, NECK_REACH = 0.07;

function Bone({ reach, radius, color }: { reach: number; radius: number; color: string }) {
  const len = Math.max(reach - 2 * radius, 0.02);
  return (
    <mesh position={[0, -reach / 2, 0]} castShadow>
      <capsuleGeometry args={[radius, len, 4, 8]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  );
}

function setRef(map: Map<JointName, THREE.Group>, name: JointName) {
  return (g: THREE.Group | null) => {
    if (g) map.set(name, g);
  };
}

export function Rig({ poseSequence, orientationBase, loopSeconds, playing, bodyColor = "#3fa6a0", skinColor = "#e8b894" }: RigProps) {
  const root = useRef<THREE.Group>(null);
  const jointRefs = useRef(new Map<JointName, THREE.Group>()).current;
  const clock = useRef(0);

  const resolved = useMemo(
    () => poseSequence.map((p) => resolvePose(p, orientationBase[p.orientation])),
    [poseSequence, orientationBase],
  );

  useFrame((_, delta) => {
    if (playing) clock.current += delta;
    const n = resolved.length;
    if (n === 0 || !root.current) return;
    const segDur = loopSeconds / n;
    const t = ((clock.current % loopSeconds) + loopSeconds) % loopSeconds;
    const idx = Math.min(n - 1, Math.floor(t / segDur));
    const nextIdx = (idx + 1) % n;
    const localT = smooth(Math.min(1, (t - idx * segDur) / segDur));

    const a = resolved[idx];
    const b = resolved[nextIdx];

    root.current.position.y = lerp(a.rootY, b.rootY, localT);
    root.current.rotation.set(lerp(a.rotX, b.rotX, localT), 0, lerp(a.rotZ, b.rotZ, localT));

    for (const j of JOINTS) {
      const g = jointRefs.get(j);
      if (!g) continue;
      g.rotation.set(
        lerp(a.joints[j].x, b.joints[j].x, localT),
        lerp(a.joints[j].y, b.joints[j].y, localT),
        lerp(a.joints[j].z, b.joints[j].z, localT),
      );
    }
  });

  const arm = (side: "L" | "R") => {
    const mirror = side === "L" ? 1 : -1;
    const shoulderName = `shoulder${side}` as JointName;
    const elbowName = `elbow${side}` as JointName;
    const wristName = `wrist${side}` as JointName;
    return (
      <group position={[0.17 * mirror, CHEST_REACH * 0.82, 0]} ref={setRef(jointRefs, shoulderName)}>
        <Bone reach={UPPER_ARM} radius={ARM_R} color={bodyColor} />
        <group position={[0, -UPPER_ARM, 0]} ref={setRef(jointRefs, elbowName)}>
          <Bone reach={FOREARM} radius={ARM_R * 0.9} color={bodyColor} />
          <group position={[0, -FOREARM, 0]} ref={setRef(jointRefs, wristName)}>
            <mesh position={[0, -0.05, 0]} castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.6} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  const leg = (side: "L" | "R") => {
    const mirror = side === "L" ? 1 : -1;
    const hipName = `hip${side}` as JointName;
    const kneeName = `knee${side}` as JointName;
    const ankleName = `ankle${side}` as JointName;
    return (
      <group position={[0.11 * mirror, -0.04, 0]} ref={setRef(jointRefs, hipName)}>
        <Bone reach={THIGH} radius={LEG_R} color="#2c6e68" />
        <group position={[0, -THIGH, 0]} ref={setRef(jointRefs, kneeName)}>
          <Bone reach={SHIN} radius={LEG_R * 0.85} color="#2c6e68" />
          <group position={[0, -SHIN, 0]} ref={setRef(jointRefs, ankleName)}>
            <mesh position={[0, -0.03, 0.06]} castShadow>
              <boxGeometry args={[0.1, 0.06, 0.2]} />
              <meshStandardMaterial color="#20504c" roughness={0.7} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  return (
    <group ref={root}>
      {/* pelvis */}
      <mesh castShadow>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial color={bodyColor} roughness={0.55} />
      </mesh>
      {leg("L")}
      {leg("R")}
      <group ref={setRef(jointRefs, "spine")}>
        <Bone reach={CHEST_REACH} radius={0.16} color={bodyColor} />
        <group position={[0, CHEST_REACH, 0]} ref={setRef(jointRefs, "neck")}>
          <mesh position={[0, NECK_REACH + HEAD_R, 0]} castShadow>
            <sphereGeometry args={[HEAD_R, 16, 16]} />
            <meshStandardMaterial color={skinColor} roughness={0.5} />
          </mesh>
        </group>
        {arm("L")}
        {arm("R")}
      </group>
    </group>
  );
}
