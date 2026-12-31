import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import { Rig } from "./Rig";
import type { Exercise, OrientationBase, Pose } from "../types";

function Prop({ prop }: { prop: Exercise["prop"] }) {
  if (prop === "mat") {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[0.7, 1.9]} />
        <meshStandardMaterial color="#6f5fd6" roughness={0.9} />
      </mesh>
    );
  }
  if (prop === "chair") {
    return (
      <group position={[0, 0, -0.12]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.06, 0.42]} />
          <meshStandardMaterial color="#8a6a4a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.5, -0.19]} castShadow>
          <boxGeometry args={[0.42, 0.5, 0.06]} />
          <meshStandardMaterial color="#8a6a4a" roughness={0.8} />
        </mesh>
        {[-0.17, 0.17].flatMap((x) =>
          [-0.17, 0.17].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.11, z]} castShadow>
              <boxGeometry args={[0.04, 0.22, 0.04]} />
              <meshStandardMaterial color="#6b4e34" roughness={0.8} />
            </mesh>
          )),
        )}
      </group>
    );
  }
  return null;
}

const CAMERA_BY_ORIENTATION: Record<string, [number, number, number]> = {
  standing: [1.6, 1.1, 2.1],
  kneeling: [1.5, 0.75, 1.7],
  prone: [1.5, 0.6, 1.6],
  supine: [1.6, 1.0, 1.5],
  sideLying: [1.7, 0.7, 1.6],
  seated: [1.5, 0.9, 1.8],
};

export function ExerciseViewer({
  exercise,
  poses,
  orientationBase,
  playing,
}: {
  exercise: Exercise;
  poses: Record<string, Pose>;
  orientationBase: Record<string, OrientationBase>;
  playing: boolean;
}) {
  const poseSequence = useMemo(() => exercise.poses.map((id) => poses[id]).filter(Boolean), [exercise, poses]);
  const camPos = CAMERA_BY_ORIENTATION[poseSequence[0]?.orientation ?? "standing"];
  const [bg] = useState("#0e1420");

  return (
    <Canvas shadows camera={{ position: camPos, fov: 42 }} style={{ background: bg, borderRadius: 16 }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 2]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2, 1.5, -1]} intensity={0.3} color="#8fb8ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.4, 48]} />
        <meshStandardMaterial color="#1b2436" roughness={1} />
      </mesh>
      <Prop prop={exercise.prop} />
      <Rig poseSequence={poseSequence} orientationBase={orientationBase} loopSeconds={exercise.loopSeconds} playing={playing} />
      <ContactShadows position={[0, 0, 0]} opacity={0.5} scale={4} blur={2} far={2} />
      <OrbitControls target={[0, 0.7, 0]} enablePan={false} minDistance={1} maxDistance={4} />
    </Canvas>
  );
}
