import { useEffect, useRef, useState } from "react";
import { ILLUSTRATIONS } from "./data";
import { UprightCharacter } from "./UprightCharacter";
import { AllFours } from "./AllFours";
import { Prone } from "./Prone";
import { Supine } from "./Supine";
import { SidePlank } from "./SidePlank";
import { FoldedKneeling } from "./FoldedKneeling";

const LOOP_SECONDS = 3.2;

/** Linearly interpolates matching numeric/nested-object fields of two plain objects. */
function lerpPose<T extends object>(a: T, b: T, t: number): T {
  const out: any = { ...a, ...b };
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const av = (a as any)[key];
    const bv = (b as any)[key];
    if (typeof av === "number" && typeof bv === "number") {
      out[key] = av + (bv - av) * t;
    } else if (typeof av === "object" && typeof bv === "object" && av && bv) {
      out[key] = lerpPose(av, bv, t);
    } else if (bv !== undefined) {
      out[key] = t < 0.5 ? av ?? bv : bv;
    }
  }
  return out;
}

const smooth = (x: number) => x * x * (3 - 2 * x);

export function Illustration({ exerciseId, playing }: { exerciseId: string; playing: boolean }) {
  const spec = ILLUSTRATIONS[exerciseId];
  const [t, setT] = useState(1);
  const raf = useRef<number>();
  // start at the loop's midpoint so a non-playing (thumbnail) view shows the
  // exercise's "active" keyframe instead of the resting/neutral one
  const clock = useRef(LOOP_SECONDS / 2);
  const last = useRef<number | null>(null);

  useEffect(() => {
    function tick(now: number) {
      if (last.current == null) last.current = now;
      const dt = (now - last.current) / 1000;
      last.current = now;
      if (playing) clock.current += dt;
      const cyclePos = (clock.current % LOOP_SECONDS) / LOOP_SECONDS; // 0..1
      const triangle = cyclePos < 0.5 ? cyclePos * 2 : (1 - cyclePos) * 2; // 0->1->0
      setT(smooth(triangle));
      raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [playing]);

  if (!spec) return null;

  switch (spec.kind) {
    case "upright":
      return <UprightCharacter pose={lerpPose(spec.keyframes[0], spec.keyframes[1], t)} prop={spec.prop} />;
    case "allFours":
      return <AllFours pose={lerpPose(spec.keyframes[0], spec.keyframes[1], t)} />;
    case "prone":
      return <Prone pose={lerpPose(spec.keyframes[0], spec.keyframes[1], t)} />;
    case "supine":
      return <Supine pose={lerpPose(spec.keyframes[0], spec.keyframes[1], t)} />;
    case "sidePlank":
      return <SidePlank pose={lerpPose(spec.keyframes[0], spec.keyframes[1], t)} />;
    case "foldedKneeling":
      return <FoldedKneeling pose={lerpPose(spec.keyframes[0], spec.keyframes[1], t)} />;
    default:
      return null;
  }
}
