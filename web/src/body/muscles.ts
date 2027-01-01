/** Muscle regions painted on the body in its bind pose. */
import { Vector3 } from "three";
import type { BoneInfo, V3 } from "./pose";

export type Muscle =
  | "neck" | "traps" | "shoulders" | "chest" | "biceps" | "triceps" | "forearms" | "abs" | "obliques"
  | "upperBack" | "lowerBack" | "glutes" | "hipFlexors" | "quads" | "hamstrings" | "calves" | "shins";

export const MUSCLE_NAMES: Record<Muscle, { cs: string; en: string }> = {
  neck: { cs: "Svaly krku", en: "Neck" },
  traps: { cs: "Trapézový sval", en: "Trapezius" },
  shoulders: { cs: "Ramena (deltové svaly)", en: "Shoulders" },
  chest: { cs: "Prsní svaly", en: "Chest" },
  biceps: { cs: "Biceps", en: "Biceps" },
  triceps: { cs: "Triceps", en: "Triceps" },
  forearms: { cs: "Předloktí", en: "Forearms" },
  abs: { cs: "Břišní svaly", en: "Abs" },
  obliques: { cs: "Šikmé břišní svaly", en: "Obliques" },
  upperBack: { cs: "Horní a široké svaly zad", en: "Upper back and lats" },
  lowerBack: { cs: "Vzpřimovače páteře", en: "Lower back" },
  glutes: { cs: "Hýžďové svaly", en: "Glutes" },
  hipFlexors: { cs: "Ohybače kyčlí", en: "Hip flexors" },
  quads: { cs: "Čtyřhlavý sval stehenní", en: "Quadriceps" },
  hamstrings: { cs: "Zadní strana stehen", en: "Hamstrings" },
  calves: { cs: "Lýtka", en: "Calves" },
  shins: { cs: "Holenní svaly", en: "Shins" },
};

/** region bit: 1 torso, 2 left arm, 4 right arm, 8 left leg, 16 right leg */
export interface Blob {
  center: Vector3;
  along: Vector3;
  facing: Vector3;
  radii: V3;
  region: number;
  /** draw the tendinous lines of the six-pack */
  segmented?: boolean;
}

export const MAX_BLOBS = 32;

export function muscleBlobs(muscle: Muscle, bones: BoneInfo[]): Blob[] {
  const joint = (name: string) => new Vector3(...bones.find((b) => b.name === name)!.head);
  const blobs: Blob[] = [];
  const mirrored = (center: V3, along: V3, facing: V3, radii: V3, region: "torso" | "leg" = "torso") => {
    for (const sign of [1, -1]) {
      const flip = (p: V3) => new Vector3(p[0] * sign, p[1], p[2]);
      blobs.push({
        center: flip(center),
        along: flip(along).normalize(),
        facing: flip(facing).normalize(),
        radii,
        region: region === "torso" ? 1 : 1 | (sign > 0 ? 8 : 16),
      });
    }
  };
  const onLimb = (from: string, to: string, at: number, facing: V3, radii: V3, out: V3 = [0, 0, 0]) => {
    for (const side of ["l", "r"] as const) {
      const sign = side === "l" ? 1 : -1;
      const a = joint(`${from}_${side}`);
      const b = joint(`${to}_${side}`);
      const leg = from === "thigh" || from === "calf";
      blobs.push({
        center: a.clone().lerp(b, at).add(new Vector3(out[0] * sign, out[1], out[2])),
        along: b.clone().sub(a).normalize(),
        facing: new Vector3(facing[0] * sign, facing[1], facing[2]).normalize(),
        radii,
        region: (leg ? (sign > 0 ? 8 : 16) : sign > 0 ? 2 : 4) | (leg || (from === "upperarm" && at < 0.2) ? 1 : 0),
      });
    }
  };

  switch (muscle) {
    case "neck":
      mirrored([0.04, 1.535, 0.02], [0.2, 1, 0], [0, 0, 0], [0.085, 0.05, 0.09]);
      break;
    case "traps":
      mirrored([0.075, 1.465, -0.045], [1, -0.45, 0], [0, 0.6, -1], [0.13, 0.055, 0.09]);
      mirrored([0.085, 1.485, -0.005], [1, -0.42, 0], [0, 1, 0.25], [0.095, 0.04, 0.075]);
      mirrored([0.04, 1.36, -0.09], [0.15, 1, 0], [0, 0, -1], [0.11, 0.045, 0.09]);
      break;
    case "shoulders":
      onLimb("upperarm", "lowerarm", 0.12, [0, 0, 0], [0.115, 0.082, 0.1], [0.012, 0.012, 0]);
      break;
    case "chest":
      mirrored([0.083, 1.33, 0.1], [1, 0.12, 0], [0, 0, 1], [0.1, 0.07, 0.1]);
      break;
    case "biceps":
      onLimb("upperarm", "lowerarm", 0.58, [0, 0, 1], [0.12, 0.06, 0.09]);
      break;
    case "triceps":
      onLimb("upperarm", "lowerarm", 0.5, [0, 0, -1], [0.13, 0.065, 0.09]);
      break;
    case "forearms":
      onLimb("lowerarm", "hand", 0.38, [0, 0, 0], [0.14, 0.062, 0.062]);
      break;
    case "abs":
      mirrored([0.038, 1.105, 0.11], [0, 1, 0], [0, 0, 1], [0.17, 0.048, 0.14]);
      for (const blob of blobs) blob.segmented = true;
      break;
    case "obliques":
      mirrored([0.125, 1.11, 0.04], [-0.15, 1, 0], [1, 0, 0.55], [0.13, 0.06, 0.1]);
      break;
    case "upperBack":
      mirrored([0.095, 1.25, -0.085], [0.5, 1, 0], [0.2, 0, -1], [0.17, 0.08, 0.1]);
      mirrored([0.06, 1.37, -0.09], [1, 0.2, 0], [0, 0, -1], [0.085, 0.055, 0.09]);
      break;
    case "lowerBack":
      mirrored([0.042, 1.11, -0.07], [0, 1, 0], [0, 0, -1], [0.15, 0.04, 0.1]);
      break;
    case "glutes":
      mirrored([0.085, 0.925, -0.085], [0.5, 1, 0], [0, 0, -1], [0.11, 0.09, 0.11], "leg");
      break;
    case "hipFlexors":
      mirrored([0.085, 0.945, 0.075], [-0.4, 1, 0], [0, 0, 1], [0.1, 0.04, 0.09], "leg");
      break;
    case "quads":
      onLimb("thigh", "calf", 0.55, [0, 0, 1], [0.22, 0.085, 0.13]);
      break;
    case "hamstrings":
      onLimb("thigh", "calf", 0.55, [0, 0, -1], [0.2, 0.08, 0.13]);
      break;
    case "calves":
      onLimb("calf", "foot", 0.3, [0, 0, -1], [0.15, 0.07, 0.1]);
      break;
    case "shins":
      onLimb("calf", "foot", 0.38, [0.5, 0, 1], [0.16, 0.035, 0.09]);
      break;
  }
  return blobs;
}
