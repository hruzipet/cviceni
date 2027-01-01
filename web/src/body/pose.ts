/** Pose description and solver. The character faces +z, its left side is +x, y is up (metres). */
import { Matrix4, Quaternion, Vector3 } from "three";

export type V3 = [number, number, number];
export type Target = V3 | { bone: string; at?: number; off?: V3 } | { mix: [Target, Target, number] };

/** Either inverse kinematics (`to` + `pole`) or explicit segment directions (`u`, `f`). */
export interface Limb {
  to?: Target;
  pole?: V3;
  u?: V3;
  f?: V3;
  /** hand: finger direction and palm normal; foot: toe direction and instep normal */
  end?: V3;
  face?: V3;
  toes?: V3;
  curl?: number;
  /** blend of an IK limb with a direction limb */
  mix?: [Limb, Limb, number];
}

export interface Pose {
  pelvis: V3;
  up: V3;
  front: V3;
  /** [forward flex, bend to the right, turn to the left] in degrees */
  spine: V3;
  neck: V3;
  head: V3;
  shrug: number;
  protract: number;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
}

export interface BoneInfo {
  name: string;
  parent: string;
  head: V3;
  tail: V3;
}

const v = (a: V3) => new Vector3(...a);
const rad = Math.PI / 180;

function basis(dir: Vector3, hint: Vector3): Quaternion {
  const y = dir.clone().normalize();
  const z = hint.clone().addScaledVector(y, -hint.dot(y));
  if (z.lengthSq() < 1e-8) z.set(0, 0, 1).addScaledVector(y, -y.z);
  if (z.lengthSq() < 1e-8) z.set(1, 0, 0);
  z.normalize();
  const x = new Vector3().crossVectors(y, z);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
}

/** World rotation that carries the bind frame (dir0, hint0) onto (dir, hint). */
function aim(dir0: Vector3, hint0: Vector3, dir: Vector3, hint: Vector3): Quaternion {
  return basis(dir, hint).multiply(basis(dir0, hint0).invert());
}

function euler([flex, side, turn]: V3, part = 1): Quaternion {
  const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn * part * rad);
  q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), flex * part * rad));
  return q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), side * part * rad));
}

export interface Solved {
  /** world rotation delta from the bind pose, per bone */
  rotation: Map<string, Quaternion>;
  position: Map<string, Vector3>;
}

const onArm = (target?: Target): boolean =>
  !!target && !Array.isArray(target) && ("mix" in target ? onArm(target.mix[0]) || onArm(target.mix[1]) : /^(hand|upperarm|lowerarm|clavicle)/.test(target.bone));
/** True when this arm rests on the other one, including while blending into or out of that hold. */
const restsOnArm = (limb: Limb): boolean => (limb.mix ? restsOnArm(limb.mix[0]) || restsOnArm(limb.mix[1]) : onArm(limb.to));

export class Skeleton {
  private bind = new Map<string, BoneInfo>();
  constructor(readonly bones: BoneInfo[]) {
    for (const b of bones) this.bind.set(b.name, b);
  }

  private at(name: string): Vector3 {
    return v(this.bind.get(name)!.head);
  }

  private seg(from: string, to: string): Vector3 {
    return this.at(to).sub(this.at(from));
  }

  private palm(side: "l" | "r"): Vector3 {
    const a = this.seg(`hand_${side}`, `index_01_${side}`);
    const b = this.seg(`hand_${side}`, `pinky_01_${side}`);
    const n = a.cross(b).normalize();
    // in the A-pose both palms face down and towards the body
    if (n.dot(new Vector3(side === "l" ? -1 : 1, -1, 0)) < 0) n.negate();
    return n;
  }

  solve(pose: Pose): Solved {
    const rotation = new Map<string, Quaternion>();
    const position = new Map<string, Vector3>();
    const place = (name: string, q: Quaternion) => {
      const info = this.bind.get(name)!;
      rotation.set(name, q);
      if (name === "pelvis") {
        position.set(name, v(pose.pelvis));
        return;
      }
      const parent = info.parent;
      const offset = this.at(name).sub(this.at(parent)).applyQuaternion(rotation.get(parent)!);
      position.set(name, offset.add(position.get(parent)!));
    };
    rotation.set("Root", new Quaternion());
    position.set("Root", this.at("Root"));

    const up = v(pose.up).normalize();
    const root = aim(new Vector3(0, 1, 0), new Vector3(0, 0, 1), up, v(pose.front));
    place("pelvis", root);
    const chain = root.clone();
    for (const name of ["spine_01", "spine_02", "spine_03"]) {
      chain.multiply(euler(pose.spine, 1 / 3));
      place(name, chain.clone());
    }
    const chest = chain.clone();
    const neck = chest.clone().multiply(euler(pose.neck));
    place("neck_01", neck);
    place("head", neck.clone().multiply(euler(pose.head)));

    const resolve = (target: Target): Vector3 => {
      if (Array.isArray(target)) return v(target);
      if ("mix" in target) return resolve(target.mix[0]).lerp(resolve(target.mix[1]), target.mix[2]);
      const start = position.get(target.bone)!.clone();
      const info = this.bind.get(target.bone)!;
      const along = v(info.tail).sub(v(info.head)).applyQuaternion(rotation.get(target.bone)!);
      return start.addScaledVector(along, target.at ?? 0).add(v(target.off ?? [0, 0, 0]));
    };

    type Reach = { upper: Vector3; lower: Vector3; pole: Vector3 };
    const twoBone = (limb: Limb, start: Vector3, a: number, b: number, fallback: Vector3): Reach => {
      if (limb.mix) {
        const from = twoBone(limb.mix[0], start, a, b, fallback);
        const to = twoBone(limb.mix[1], start, a, b, fallback);
        const k = limb.mix[2];
        const arc = (x: Vector3, y: Vector3) => v(mixDir(x.toArray() as V3, y.toArray() as V3, k));
        return { upper: arc(from.upper, to.upper), lower: arc(from.lower, to.lower), pole: arc(from.pole, to.pole) };
      }
      if (limb.to) {
        const goal = resolve(limb.to).sub(start);
        const d = Math.min(Math.max(goal.length(), Math.abs(a - b) + 1e-3), a + b - 1e-4);
        const dir = goal.normalize();
        const pole = v(limb.pole ?? [0, 0, -1]);
        pole.addScaledVector(dir, -pole.dot(dir)).normalize();
        const cos = Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d)));
        const mid = dir.clone().multiplyScalar(a * cos).addScaledVector(pole, a * Math.sqrt(1 - cos * cos));
        const end = dir.clone().multiplyScalar(d);
        return { upper: mid.clone().normalize(), lower: end.sub(mid).normalize(), pole };
      }
      const upper = v(limb.u!).normalize();
      const lower = v(limb.f!).normalize();
      // a bent joint points away from where the lower segment goes
      const bend = upper.clone().sub(lower);
      bend.addScaledVector(upper, -bend.dot(upper));
      const pole = limb.pole ? v(limb.pole) : bend.lengthSq() > 0.02 ? bend.normalize() : fallback;
      return { upper, lower, pole };
    };
    // a hand that rests on the other arm is solved second
    const armOrder = restsOnArm(pose.armL) ? (["r", "l"] as const) : (["l", "r"] as const);

    // legs first: hands may rest on thighs or shins
    for (const side of ["l", "r"] as const) {
      const leg = side === "l" ? pose.legL : pose.legR;
      const thigh = `thigh_${side}`;
      const calf = `calf_${side}`;
      const foot = `foot_${side}`;
      const ball = `ball_${side}`;
      place(thigh, root);
      const t = this.seg(thigh, calf).length();
      const s = this.seg(calf, foot).length();
      const ahead = new Vector3(0, 0, 1).applyQuaternion(root);
      const bent = twoBone(leg, position.get(thigh)!, t, s, ahead);
      const knee0 = new Vector3(0, 0, 1);
      const thighQ = aim(this.seg(thigh, calf), knee0, bent.upper, bent.pole);
      rotation.set(thigh, thighQ);
      place(calf, thighQ);
      // keep the shin's twist consistent with the thigh
      const hinge = new Quaternion().setFromUnitVectors(bent.upper, bent.lower);
      const shinQ = aim(this.seg(calf, foot), knee0, bent.lower, knee0.clone().applyQuaternion(thighQ).applyQuaternion(hinge));
      rotation.set(calf, shinQ);
      place(foot, shinQ);

      const foot0 = this.seg(foot, ball);
      const instep0 = new Vector3(0, 1, 0);
      const footQ = leg.end
        ? aim(foot0, instep0, v(leg.end), v(leg.face ?? [0, 1, 0]))
        : shinQ;
      rotation.set(foot, footQ);
      place(ball, footQ);
      if (leg.toes) {
        const toe0 = v(this.bind.get(ball)!.tail).sub(this.at(ball));
        rotation.set(ball, aim(toe0, instep0, v(leg.toes), v([0, 1, 0])));
      }
    }
    for (const side of armOrder) {
      const sign = side === "l" ? 1 : -1;
      const arm = side === "l" ? pose.armL : pose.armR;
      const clavicle = `clavicle_${side}`;
      const upperName = `upperarm_${side}`;
      const lowerName = `lowerarm_${side}`;
      const handName = `hand_${side}`;

      // raise the shoulder girdle together with a lifted arm
      let lift = 0;
      if (arm.u) lift = Math.max(0, v(arm.u).normalize().dot(up)) * 18;
      else if (arm.to && Array.isArray(arm.to)) lift = Math.max(0, Math.min(1, (arm.to[1] - position.get("spine_03")!.y - 0.25) / 0.4)) * 18;
      const girdle = chest
        .clone()
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), sign * (pose.shrug + lift) * rad))
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -sign * pose.protract * rad));
      place(clavicle, girdle);
      place(upperName, girdle);

      const a = this.seg(upperName, lowerName).length();
      const b = this.seg(lowerName, handName).length();
      const back = new Vector3(0, 0, -1).applyQuaternion(chest);
      const solved = twoBone(arm, position.get(upperName)!, a, b, back);
      const elbow0 = new Vector3(0, 0, -1);
      const upperQ = aim(this.seg(upperName, lowerName), elbow0, solved.upper, solved.pole);
      const palm0 = this.palm(side);
      const forearm = this.seg(lowerName, handName).normalize().applyQuaternion(upperQ);
      const carried = palm0.clone().applyQuaternion(upperQ).applyQuaternion(new Quaternion().setFromUnitVectors(forearm, solved.lower));
      const face = arm.face ? v(arm.face) : carried;
      // part of a large wrist rotation comes from the shoulder, so the elbow does not wring
      const axis = solved.lower;
      const from = carried.clone().addScaledVector(axis, -carried.dot(axis)).normalize();
      const to = face.clone().addScaledVector(axis, -face.dot(axis)).normalize();
      const twist = Math.atan2(new Vector3().crossVectors(from, to).dot(axis), from.dot(to));
      upperQ.premultiply(new Quaternion().setFromAxisAngle(solved.upper, twist * 0.45));
      rotation.set(upperName, upperQ);
      place(lowerName, upperQ);
      const lowerQ = aim(this.seg(lowerName, handName), palm0, solved.lower, face);
      rotation.set(lowerName, lowerQ);
      place(handName, lowerQ);

      const fingers0 = this.seg(handName, `middle_01_${side}`).normalize();
      const fingers = arm.end ? v(arm.end) : solved.lower;
      const handQ = aim(fingers0, palm0, fingers, face);
      rotation.set(handName, handQ);

      const curl = arm.curl ?? 0.2;
      for (const finger of ["thumb", "index", "middle", "ring", "pinky"]) {
        let q = handQ.clone();
        for (let i = 1; i <= 3; i++) {
          const name = `${finger}_0${i}_${side}`;
          const info = this.bind.get(name)!;
          const dir = v(info.tail).sub(v(info.head)).normalize();
          // the thumb folds across the palm towards the little finger, the others into it
          const into = finger === "thumb" ? this.seg(`thumb_01_${side}`, `ring_01_${side}`).normalize().addScaledVector(palm0, 0.6) : palm0;
          const axis = dir.cross(into).normalize();
          const angle = curl * (finger === "thumb" ? 24 : 75) * rad;
          q = q.clone().multiply(new Quaternion().setFromAxisAngle(axis, angle));
          place(name, q);
        }
      }
    }
    return { rotation, position };
  }
}

const mixNumber = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: V3, b: V3, t: number): V3 => [mixNumber(a[0], b[0], t), mixNumber(a[1], b[1], t), mixNumber(a[2], b[2], t)];

/** Interpolates directions along an arc so that large swings keep their length. */
function mixDir(a: V3, b: V3, t: number): V3 {
  const from = v(a).normalize();
  const q = new Quaternion().setFromUnitVectors(from, v(b).normalize());
  return from.applyQuaternion(new Quaternion().slerp(q, t)).toArray() as V3;
}

function mixTarget(a: Target, b: Target, t: number): Target {
  if (Array.isArray(a) && Array.isArray(b)) return mixV(a, b, t);
  return { mix: [a, b, t] };
}

function mixLimb(a: Limb, b: Limb, t: number): Limb {
  const pick = <K extends "pole" | "u" | "f" | "end" | "face" | "toes">(key: K, fn: (x: V3, y: V3, t: number) => V3) => {
    const x = a[key];
    const y = b[key];
    return x && y ? fn(x, y, t) : (t < 0.5 ? x : y);
  };
  const mode = (l: Limb) => (l.mix ? "mix" : l.to ? "ik" : "fk");
  return {
    mix: mode(a) !== mode(b) ? [a, b, t] : undefined,
    to: a.to && b.to ? mixTarget(a.to, b.to, t) : undefined,
    pole: pick("pole", mixV),
    u: pick("u", mixDir),
    f: pick("f", mixDir),
    end: pick("end", mixDir),
    face: pick("face", mixDir),
    toes: pick("toes", mixDir),
    curl: mixNumber(a.curl ?? 0.2, b.curl ?? 0.2, t),
  };
}

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  return {
    pelvis: mixV(a.pelvis, b.pelvis, t),
    up: mixDir(a.up, b.up, t),
    front: mixDir(a.front, b.front, t),
    spine: mixV(a.spine, b.spine, t),
    neck: mixV(a.neck, b.neck, t),
    head: mixV(a.head, b.head, t),
    shrug: mixNumber(a.shrug, b.shrug, t),
    protract: mixNumber(a.protract, b.protract, t),
    armL: mixLimb(a.armL, b.armL, t),
    armR: mixLimb(a.armR, b.armR, t),
    legL: mixLimb(a.legL, b.legL, t),
    legR: mixLimb(a.legR, b.legR, t),
  };
}
