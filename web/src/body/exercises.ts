/** Choreography of every exercise: key poses, camera, props and worked muscles. */
import type { Muscle } from "./muscles";
import type { Limb, Pose, Target, V3 } from "./pose";

export interface Frame {
  pose: Pose;
  /** seconds spent moving into this pose and then holding it */
  move: number;
  hold: number;
  effort: number;
}

export interface Motion {
  frames: Frame[];
  /** camera angle in degrees: 0 = front, positive towards the figure's left side */
  view: [azimuth: number, elevation: number];
  prop?: "mat" | "sideMat" | "chair" | "wall" | "frontWall" | "rail" | "step" | null;
  /** frame only the trunk and head, for small movements */
  focus?: "upper";
  primary: Muscle[];
  secondary: Muscle[];
  /** frame used for the still picture */
  peak: number;
}

const flip = (p: V3): V3 => [-p[0], p[1], p[2]];
const flipTarget = (t: Target): Target => {
  if (Array.isArray(t)) return flip(t);
  if ("mix" in t) return { mix: [flipTarget(t.mix[0]), flipTarget(t.mix[1]), t.mix[2]] };
  return { bone: t.bone.replace(/_([lr])$/, (_, s) => (s === "l" ? "_r" : "_l")), at: t.at, off: t.off && flip(t.off) };
};
const flipLimb = (l: Limb): Limb => ({
  ...l,
  to: l.to && flipTarget(l.to),
  pole: l.pole && flip(l.pole),
  u: l.u && flip(l.u),
  f: l.f && flip(l.f),
  end: l.end && flip(l.end),
  face: l.face && flip(l.face),
  toes: l.toes && flip(l.toes),
});
/** Mirrors a pose left to right. */
const mirror = (p: Pose): Pose => ({
  ...p,
  pelvis: flip(p.pelvis),
  up: flip(p.up),
  front: flip(p.front),
  spine: [p.spine[0], -p.spine[1], -p.spine[2]],
  neck: [p.neck[0], -p.neck[1], -p.neck[2]],
  head: [p.head[0], -p.head[1], -p.head[2]],
  armL: flipLimb(p.armR),
  armR: flipLimb(p.armL),
  legL: flipLimb(p.legR),
  legR: flipLimb(p.legL),
});

/** Same limb on both sides, described for the left one. */
const arms = (l: Limb) => ({ armL: l, armR: flipLimb(l) });
const legs = (l: Limb) => ({ legL: l, legR: flipLimb(l) });

const hang: Limb = { u: [0.17, -1, 0], f: [0.1, -1, 0.12], face: [-1, 0, 0] };
const plantedFoot = (x: number, z: number, turn = 0.12, y = 0.072): Limb => ({
  to: [x, y, z],
  pole: [Math.sign(x) * turn, 0, 1],
  end: [Math.sign(x) * turn, -0.45, 0.9],
  face: [0, 1, 0],
});
const tiptoe = (x: number, z: number): Limb => ({
  to: [x, 0.165, z + 0.03],
  pole: [0, 0, 1],
  end: [Math.sign(x) * 0.08, -1, 0.65],
  toes: [0, 0, 1],
});

const stand: Pose = {
  pelvis: [0, 0.945, 0],
  up: [0, 1, 0],
  front: [0, 0, 1],
  spine: [0, 0, 0],
  neck: [0, 0, 0],
  head: [0, 0, 0],
  shrug: 0,
  protract: 0,
  ...arms(hang),
  legL: plantedFoot(0.13, 0),
  legR: plantedFoot(-0.13, 0),
};
const horse = (y: number): Partial<Pose> => ({
  pelvis: [0, y, -0.03],
  legL: plantedFoot(0.37, 0, 0.5),
  legR: plantedFoot(-0.37, 0, 0.5),
});

const flatFootSit = (x: number): Limb => ({ u: [x, -0.03, 1], f: [x * 0.2, -1, 0.04], end: [x, -0.45, 0.9] });
const onThigh: Limb = { to: { bone: "thigh_l", at: 0.62, off: [0.01, 0.1, 0] }, pole: [1, 0, -0.5], face: [0, -1, 0], end: [-0.1, -0.35, 1] };
const sit: Pose = {
  ...stand,
  pelvis: [0, 0.575, -0.08],
  ...arms(onThigh),
  legL: flatFootSit(0.14),
  legR: flatFootSit(-0.14),
};

const floorArm: Limb = { to: [0.33, 0.045, 0.06], pole: [1, 0.2, 0], face: [0, -1, 0], end: [0, 0, 1] };
const bentLeg: Limb = { to: [0.13, 0.08, 0.5], pole: [0, 1, 0], end: [0.05, -0.45, 0.9] };
const longLeg: Limb = { u: [0.05, -0.04, 1], f: [0.02, -0.03, 1], end: [0.15, 0.8, 0.6], face: [0, 0, -1] };
const supine: Pose = {
  ...stand,
  pelvis: [0, 0.125, 0],
  up: [0, 0, -1],
  front: [0, 1, 0],
  ...arms(floorArm),
  legL: bentLeg,
  legR: flipLimb(bentLeg),
};

const proneLeg: Limb = { u: [0.06, -0.03, -1], f: [0.02, -0.03, -1], end: [0, -0.3, -1], face: [0, -1, 0] };
const prone: Pose = {
  ...stand,
  pelvis: [0, 0.125, 0],
  up: [0, 0.02, 1],
  front: [0, -1, 0],
  ...legs(proneLeg),
};

const handsDown = (z: number, x = 0.2): Limb => ({ to: [x, 0.04, z], pole: [0.35, 0, -1], face: [0, -1, 0], end: [0, 0, 1], curl: 0.05 });
const shinBack: Limb = { u: [0.02, -1, 0.02], f: [0, -0.03, -1], end: [0, -0.15, -1], face: [0, -1, 0] };
const allFours: Pose = {
  ...stand,
  pelvis: [0, 0.505, -0.27],
  up: [0, 0.06, 1],
  front: [0, -1, 0],
  neck: [-18, 0, 0],
  head: [-14, 0, 0],
  ...arms(handsDown(0.23)),
  ...legs(shinBack),
};

const of = (base: Pose, change: Partial<Pose> = {}): Pose => ({ ...base, ...change });
const f = (pose: Pose, move = 1.5, hold = 0.6, effort = 1): Frame => ({ pose, move, hold, effort });

/** rest -> work -> rest */
const pair = (rest: Pose, work: Pose, move = 1.5, hold = 0.8): Frame[] => [f(rest, move, 0.3, 0.15), f(work, move, hold, 1)];
/** rest -> left side -> rest -> right side */
const sides = (rest: Pose, left: Pose, move = 1.6, hold = 0.7): Frame[] => [
  f(rest, move, 0.15, 0.2),
  f(left, move, hold, 1),
  f(rest, move, 0.15, 0.2),
  f(mirror(left), move, hold, 1),
];

// ---------------------------------------------------------------- tai chi
const bellyHands = of(stand, {
  ...arms({ to: [0.035, 1.0, 0.24], pole: [1, 0, -0.3], face: [0, 1, 0], end: [-1, 0, 0.15] }),
});
const heavens = of(stand, {
  pelvis: [0, 1.035, 0.02],
  head: [-14, 0, 0],
  ...arms({ to: [0.05, 1.99, 0.03], pole: [1, 0, -0.1], face: [0, 1, 0], end: [-1, 0.1, 0] }),
  legL: tiptoe(0.11, 0),
  legR: tiptoe(-0.11, 0),
});

const archerRest = of(stand, { ...horse(0.9), ...arms({ to: [0.07, 1.15, 0.28], pole: [1, -0.5, 0], face: [0, 0, -1], end: [-1, 0.2, 0] }) });
const archerLeft = of(stand, {
  ...horse(0.78),
  head: [0, 0, 55],
  neck: [0, 0, 15],
  armL: { to: [0.69, 1.25, 0.05], pole: [0, -1, -0.3], face: [0, -0.2, 1], end: [0.15, 1, 0], curl: 0.35 },
  armR: { to: [-0.06, 1.24, 0.17], pole: [-1, 0, -0.2], face: [0, 0, -1], end: [1, 0.1, 0.2], curl: 0.9 },
});

const centred = of(stand, { ...arms({ to: [0.07, 1.08, 0.25], pole: [1, 0, -0.2], face: [0, 1, 0], end: [-1, 0, 0.3] }) });
const splitLeft = of(stand, {
  armL: { to: [0.18, 1.96, 0.04], pole: [1, 0, 0], face: [0, 1, 0], end: [-1, 0.1, 0] },
  armR: { to: [-0.27, 0.9, 0.08], pole: [-1, 0, -0.6], face: [0, -1, 0], end: [0.1, -0.1, 1] },
});

const looseArms = arms({ u: [0.28, -1, -0.02], f: [0.2, -1, 0.05], face: [0, 0, 1] });
const lookRest = of(stand, looseArms);
const lookLeft = of(stand, { ...looseArms, spine: [0, 0, 24], neck: [0, 0, 30], head: [-4, 0, 38] });

const thighHands = arms({ to: { bone: "thigh_l", at: 0.66, off: [0.04, 0.06, 0.07] }, pole: [1, 0.2, -0.2], face: [-0.5, -0.5, -0.5], end: [-0.5, -0.7, 0.4] });
const swayRest = of(stand, { ...horse(0.76), up: [0, 1, 0.3], ...thighHands });
const swayLeft = of(swayRest, { pelvis: [-0.1, 0.74, -0.06], up: [0.28, 1, 0.5], spine: [12, -14, 8], head: [-8, 0, 12] });

const fistsRest = of(stand, { ...horse(0.75), ...arms({ to: [0.2, 0.98, 0.07], pole: [0.25, 0, -1], face: [0, 1, 0], end: [0, 0, 1], curl: 1 }) });
const punchLeft = of(fistsRest, {
  spine: [0, 0, -12],
  armL: { to: [0.1, 1.2, 0.54], pole: [1, -0.4, 0], face: [0, -1, 0], end: [0, 0, 1], curl: 1 },
});

const toeDown = of(stand, {
  pelvis: [0, 0.9, -0.2],
  up: [0, -0.15, 1],
  front: [0, -1, -0.15],
  spine: [28, 0, 0],
  head: [-10, 0, 0],
  ...arms({ to: [0.13, 0.17, 0.19], pole: [1, 0, -0.2], face: [0, 0, -1], end: [0, -1, 0.2] }),
});

// ---------------------------------------------------------------- strength
const cat = of(allFours, { up: [0, 0.88, 1], spine: [48, 0, 0], neck: [16, 0, 0], head: [18, 0, 0] });
const cow = of(allFours, { up: [0, -0.16, 1], spine: [-44, 0, 0], neck: [-28, 0, 0], head: [-26, 0, 0] });

const birdLeft = of(allFours, {
  armR: { to: [-0.13, 0.54, 0.72], pole: [-1, 0, 0], face: [1, 0, 0], end: [0, 0, 1], curl: 0.05 },
  legL: { u: [0.04, 0.02, -1], f: [0, 0.02, -1], end: [0, -1, -0.15], face: [0, 0, -1] },
});

const bugArm: Limb = { to: [0.2, 0.62, -0.47], pole: [1, 0, 0], face: [0, 0, 1], end: [0, 1, 0] };
const table: Limb = { u: [0.08, 1, 0.05], f: [0.02, 0.03, 1] };
const bugRest = of(supine, { ...arms(bugArm), ...legs(table) });
const bugA = of(bugRest, {
  armR: { to: [-0.2, 0.17, -0.94], pole: [-1, 0, 0], face: [0, 1, 0], end: [0, 0, -1] },
  legL: { u: [0.07, 0.2, 1], f: [0.03, 0.16, 1] },
});

const bridgeDown = supine;
const bridgeUp = of(supine, { pelvis: [0, 0.37, 0.01], up: [0, -0.5, -0.87], front: [0, 0.87, -0.5], head: [16, 0, 0], neck: [14, 0, 0] });

const sideArm: Limb = { u: [0, -1, 0.04], f: [0, -0.04, 1], face: [0, -1, 0], end: [0, 0, 1] };
const hipArm: Limb = { to: { bone: "thigh_l", at: 0.08, off: [0, 0.13, 0.04] }, pole: [0, 1, -0.4], face: [0, -1, 0], end: [1, -0.2, 0] };
const plankSide: Pose = {
  ...stand,
  pelvis: [0.05, 0.37, 0],
  up: [-1, 0.22, 0],
  front: [0, 0, 1],
  head: [0, 0, 0],
  armR: sideArm,
  armL: hipArm,
  legR: { u: [1, -0.24, 0], f: [1, -0.24, 0], end: [0.2, 0, 1], face: [-1, 0, 0] },
  legL: { u: [1, -0.37, 0], f: [1, -0.34, 0], end: [0.2, 0, 1], face: [-1, 0, 0] },
};
const sideLow = of(plankSide, {
  pelvis: [0.05, 0.19, 0],
  up: [-0.85, 0.52, 0],
  legR: { u: [1, -0.05, 0], f: [1, -0.07, 0], end: [0.2, 0, 1], face: [-1, 0, 0] },
  legL: { u: [1, -0.16, 0], f: [1, -0.14, 0], end: [0.2, 0, 1], face: [-1, 0, 0] },
});

const underBack = arms({ to: [0.14, 0.065, -0.1], pole: [1, 0.3, 0], face: [0, -1, 0], end: [-1, 0, -0.2] });
const curlRest = of(supine, { ...underBack, legR: flipLimb(longLeg) });
const curlUp = of(curlRest, { spine: [24, 0, 0], neck: [6, 0, 0], head: [4, 0, 0] });

const plankPose = (y: number, flex: number): Pose =>
  of(prone, {
    pelvis: [0, y, 0],
    up: [0, 0.16, 0.99],
    spine: [flex, 0, 0],
    neck: [-10, 0, 0],
    head: [-8, 0, 0],
    ...arms({ u: [0.03, -1, 0.06], f: [-0.22, -0.02, 1], face: [0, -1, 0], end: [-0.2, 0, 1], curl: 0.35 }),
    ...legs({ u: [0.04, -0.16, -0.99], f: [0.01, -0.16, -0.99], end: [0, -1, 0.2], toes: [0, 0, 1] }),
  });

const superRest = of(prone, {
  neck: [-8, 0, 0],
  ...arms({ to: [0.17, 0.05, 0.98], pole: [1, 0, 0], face: [0, -1, 0], end: [0, 0, 1], curl: 0.05 }),
});
const superUp = of(superRest, {
  up: [0, 0.14, 1],
  spine: [-34, 0, 0],
  neck: [-14, 0, 0],
  head: [-6, 0, 0],
  ...arms({ to: [0.22, 0.46, 0.9], pole: [1, -0.3, 0], face: [0, -1, 0], end: [0, 0.2, 1], curl: 0.05 }),
  ...legs({ u: [0.08, 0.25, -1], f: [0.03, 0.27, -1], end: [0, 0, -1], face: [0, -1, 0] }),
});

const heelsLeg: Limb = { u: [0.2, -0.46, 1], f: [0.02, -0.02, -1], end: [0, -0.15, -1], face: [0, -1, 0] };
const childArms = arms({ to: [0.17, 0.04, 0.74], pole: [1, 0.4, 0], face: [0, -1, 0], end: [0, 0, 1], curl: 0.05 });
const child = of(allFours, {
  pelvis: [0, 0.255, -0.2],
  up: [0, 0.02, 1],
  spine: [9, 0, 0],
  neck: [-14, 0, 0],
  head: [-4, 0, 0],
  ...childArms,
  ...legs(heelsLeg),
});

const cobraHands = arms({ to: [0.25, 0.04, 0.36], pole: [0.3, 0.6, -1], face: [0, -1, 0], end: [0.15, 0, 1], curl: 0.05 });
const cobraLow = of(prone, { ...cobraHands, neck: [-10, 0, 0] });
const cobraHigh = of(cobraLow, { up: [0, 0.16, 1], spine: [-52, 0, 0], neck: [-12, 0, 0], head: [-8, 0, 0] });

const kneesOpen = of(supine, {
  ...arms({ to: [0.33, 0.045, 0.06], pole: [1, 0.2, 0], face: [0, -1, 0], end: [0, 0, 1] }),
  ...legs({ u: [0.08, 0.8, 0.6], f: [0.02, -0.85, 0.5] }),
});
const kneesIn = of(kneesOpen, {
  neck: [6, 0, 0],
  ...arms({ to: { bone: "calf_l", at: 0.28, off: [0.06, 0.07, 0] }, pole: [1, 0.2, 0], face: [-1, 0, 0], end: [-1, 0, 0], curl: 0.6 }),
  ...legs({ u: [0.14, 0.72, -0.7], f: [0.02, -0.05, 1] }),
});

const backHands = arms({ to: { bone: "pelvis", at: 1, off: [0.1, 0, -0.13] }, pole: [1, 0, -0.9], face: [0, 0, 1], end: [-0.5, -1, 0] });
const extRest = of(stand, backHands);
const extBack = of(stand, { ...backHands, pelvis: [0, 0.935, 0.07], up: [0, 1, -0.18], spine: [-30, 0, 0], neck: [-8, 0, 0], head: [-10, 0, 0] });

const tiltArch = of(supine, { up: [0, 0.04, -1], spine: [-12, 0, 0] });
const tiltPress = of(supine, { pelvis: [0, 0.115, 0], up: [0, -0.1, -1], front: [0, 1, -0.1], spine: [12, 0, 0] });

const angelsLow = of(stand, { ...arms({ u: [1, -0.22, -0.06], f: [0.02, 1, -0.03], pole: [0.3, -1, 0], face: [0, 0, 1], curl: 0.05 }) });
const angelsHigh = of(stand, { ...arms({ u: [0.62, 0.78, -0.08], f: [-0.25, 0.97, -0.03], pole: [1, -0.6, 0], face: [0, 0, 1], curl: 0.05 }) });

const bendRight = of(stand, {
  spine: [0, 34, 0],
  pelvis: [0.05, 0.945, 0],
  neck: [0, 6, 0],
  armL: { u: [0.05, 1, 0.02], f: [-0.62, 0.8, 0.02], face: [-1, -0.5, 0] },
  armR: { u: [-0.1, -1, 0.04], f: [-0.04, -1, 0.06], face: [1, 0, 0] },
});

// ---------------------------------------------------------------- at the desk
const neckTilt = of(sit, { neck: [0, -20, 0], head: [0, -20, 0] });
const chinOut = of(sit, { neck: [24, 0, 0], head: [-20, 0, 0] });
const chinIn = of(sit, { neck: [-12, 0, 0], head: [18, 0, 0] });

const dangling = arms({ u: [0.22, -1, 0], f: [0.14, -1, 0.18], face: [-1, 0, 0] });
const shrugDown = of(sit, dangling);
const shrugUp = of(sit, { ...dangling, shrug: 24, neck: [-3, 0, 0] });

const circle = (shrug: number, protract: number, z: number): Pose =>
  of(sit, { shrug, protract, ...arms({ u: [0.22, -1, z], f: [0.14, -1, 0.15 + z], face: [-1, 0, 0] }) });

const openChest = of(sit, {
  spine: [-14, 0, 0],
  protract: -18,
  head: [-6, 0, 0],
  ...arms({ u: [0.8, -0.55, -0.45], f: [0.35, -0.5, -0.85], face: [0, -0.3, 1], curl: 0.1 }),
});

const twistLeft = of(sit, {
  spine: [0, 0, 46],
  neck: [0, 0, 14],
  head: [0, 0, 20],
  armR: { to: { bone: "thigh_l", at: 0.8, off: [0.08, 0.08, 0] }, pole: [-0.4, -0.6, 1], face: [-1, 0, 0], end: [0.4, -0.6, 1] },
  armL: { to: [0.16, 0.62, -0.26], pole: [1, 0, -0.5], face: [0, -1, 0], end: [0, -0.4, -1] },
});

const wrist = (bend: number): Pose =>
  of(sit, {
    armL: { to: [0.17, 1.04, 0.41], pole: [0.6, -1, 0], face: [0, -1, 0], end: [0, bend, 1], curl: 0.05 },
    armR: { to: { bone: "hand_l", at: 2.6, off: [-0.03, -0.01, 0] }, pole: [-0.6, -1, 0], face: [1, 0, 0], end: [0.8, 0.3, 0.5], curl: 0.6 },
  });

const fourLeg: Limb = { u: [0.72, 0.1, 0.7], f: [-1, -0.04, 0.12], end: [-0.6, -0.8, 0], face: [0, 0.3, 1] };
const fourArms = {
  armL: { to: { bone: "calf_l", at: 0.08, off: [0, 0.07, 0] } as Target, pole: [1, 0, -0.2] as V3, face: [0, -1, 0] as V3, end: [-0.4, -0.5, 0.8] as V3 },
  armR: { to: { bone: "calf_l", at: 0.86, off: [0, 0.07, 0] } as Target, pole: [-1, 0, -0.2] as V3, face: [0, -1, 0] as V3, end: [0.6, -0.4, 0.7] as V3 },
};
const four = of(sit, { legL: fourLeg, ...fourArms });
const fourLean = of(four, { up: [0, 0.82, 0.57], spine: [8, 0, 0], head: [-14, 0, 0] });

const ankle = (x: number, y: number): Pose =>
  of(sit, { legL: { u: [0.12, 0.12, 1], f: [0.06, -0.5, 0.86], end: [x, y, 1], face: [0, 1, -y] } });

const wallHands = arms({ to: [0.2, 1.27, 0.66], pole: [1, -0.8, -0.2], face: [0, 0, 1], end: [0, 1, 0.05], curl: 0.05 });
const lungeHigh = of(stand, {
  pelvis: [0, 0.89, 0.02],
  up: [0, 1, 0.18],
  ...wallHands,
  legL: plantedFoot(0.13, 0.28, 0.02),
  legR: plantedFoot(-0.13, -0.42, 0.02),
});
const lungeDeep = of(lungeHigh, { pelvis: [0, 0.81, 0.14], up: [0, 1, 0.34], head: [-12, 0, 0], legR: plantedFoot(-0.13, -0.5, 0.02) });

/** neutral pose of the muscle map */
export const ANATOMY: Pose = of(stand, arms({ u: [0.36, -1, 0], f: [0.3, -1, 0.06], face: [0, 0, 1] }));

export interface Variant {
  /** seconds to stay in the working pose (depends on the level) */
  hold?: number;
  /** perform on the other side */
  mirrored?: boolean;
}

export function variant(motion: Motion, { hold, mirrored }: Variant): Motion {
  return {
    ...motion,
    view: mirrored ? [-motion.view[0], motion.view[1]] : motion.view,
    frames: motion.frames.map((frame) => ({
      ...frame,
      pose: mirrored ? mirror(frame.pose) : frame.pose,
      hold: hold && frame.hold > 0 && frame.effort === 1 ? hold : frame.hold,
    })),
  };
}

export const loopSeconds = (motion: Motion) => motion.frames.reduce((sum, frame) => sum + frame.move + frame.hold, 0);

/** Exercises whose animation shows one side only, so it is repeated mirrored. */
export const TWO_SIDED = new Set([
  "side_plank", "desk_figure_4", "desk_calf_stretch", "desk_ankle_circles", "desk_wrist_stretch",
  "quad_stretch", "hamstring_stretch", "hamstring_curl", "calf_raise_single", "seated_leg_extension", "straight_leg_raise", "prone_leg_raise", "side_leg_raise", "clamshell",
  "neck_iso_side", "levator_stretch", "pendulum", "cross_body_stretch", "open_book", "thread_needle", "hip_flexor_stretch", "single_leg_balance",
]);

// ---------------------------------------------------------------- push-ups
/** Body line for a push-up on the toes: `rise` is the slope from ankles to shoulders. */
const onToes = (y: number, rise: number, change: Partial<Pose> = {}): Pose =>
  of(prone, {
    pelvis: [0, y, 0],
    up: [0, rise, Math.sqrt(1 - rise * rise)],
    neck: [-14, 0, 0],
    head: [-8, 0, 0],
    ...legs({ u: [0.04, -rise, -Math.sqrt(1 - rise * rise)], f: [0.01, -rise, -Math.sqrt(1 - rise * rise)], end: [0, -1, 0.2], toes: [0, 0, 1] }),
    ...change,
  });
const palms = (x: number, z: number, pole: V3 = [0.7, 0.2, -1]) =>
  arms({ to: [x, 0.04, z], pole, face: [0, -1, 0], end: [x < 0.1 ? -0.5 : 0, 0, 1], curl: 0.02 });

const pushUp = (x: number, pole?: V3): Frame[] => [
  f(onToes(0.42, 0.295, palms(x, 0.45, pole)), 0.9, 0.25, 0.4),
  f(onToes(0.238, 0.095, palms(x, 0.45, pole)), 1.1, 0.25, 1),
];

const onKnees = (y: number, rise: number): Pose =>
  of(prone, {
    pelvis: [0, y, 0],
    up: [0, rise, Math.sqrt(1 - rise * rise)],
    neck: [-14, 0, 0],
    head: [-8, 0, 0],
    ...palms(0.24, 0.44),
    ...legs({ u: [0.04, -rise, -Math.sqrt(1 - rise * rise)], f: [0, 0.55, -0.84], end: [0, 0.4, -1], face: [0, 0, -1] }),
  });

const pike = (y: number, up: V3, neckBend: number): Pose =>
  of(prone, {
    pelvis: [0, y, 0],
    up,
    neck: [neckBend, 0, 0],
    head: [0, 0, 0],
    ...palms(0.24, 0.58, [1, 0.2, -0.3]),
    ...legs({ u: [0.04, -0.76, -0.65], f: [0.01, -0.74, -0.67], end: [0, -1, 0.3], toes: [0, 0, 1] }),
  });

const highPlank = onToes(0.42, 0.295, palms(0.22, 0.45));
const tapLeft = of(highPlank, {
  armR: { to: { bone: "upperarm_l", at: 0.05, off: [-0.02, -0.03, 0.09] }, pole: [-1, -0.4, -0.2], face: [0, 0, -1], end: [1, 0.3, 0] },
});

// ---------------------------------------------------------------- abs and back
const behindHead: Limb = { to: { bone: "head", at: 0.45, off: [0.085, -0.03, -0.03] }, pole: [1, 0.15, 0.1], face: [-1, 0, 0], end: [-0.5, 0, -1], curl: 0.35 };
const crunchRest = of(supine, { ...arms(behindHead), neck: [4, 0, 0] });
const crunchUp = of(crunchRest, { spine: [40, 0, 0], neck: [10, 0, 0] });

const bikeLeft = of(supine, {
  spine: [32, 0, 30],
  neck: [10, 0, 6],
  ...arms(behindHead),
  legR: { u: [-0.06, 0.72, -0.69], f: [-0.02, 0.05, 1] },
  legL: { u: [0.06, 0.34, 0.94], f: [0.02, 0.28, 0.96] },
});

const straight = (up: number): Limb => ({
  u: [0.04, up, Math.sqrt(1 - up * up)],
  f: [0.01, up, Math.sqrt(1 - up * up)],
  end: [0, Math.sqrt(1 - up * up), -up + 0.4],
  face: [0, -up, -1],
});
const legsDown = of(supine, legs(straight(0.12)));
const legsUp = of(supine, legs(straight(0.985)));

const vSit: Pose = of(stand, {
  pelvis: [0, 0.13, 0],
  up: [0, 0.8, -0.6],
  front: [0, 0.6, 0.8],
  neck: [6, 0, 0],
  ...legs({ u: [0.1, 0.55, 0.83], f: [0.02, -0.66, 0.75], end: [0, 0.2, 1], face: [0, 1, -0.2] }),
  armL: { to: [0.05, 0.42, 0.25], pole: [1, -0.4, -0.2], face: [-1, 0, 0], end: [0, -0.2, 1], curl: 0.5 },
  armR: { to: [-0.05, 0.42, 0.25], pole: [-1, -0.4, -0.2], face: [1, 0, 0], end: [0, -0.2, 1], curl: 0.5 },
});
const twistSide = of(vSit, {
  spine: [0, 0, 48],
  head: [0, 0, 14],
  armL: { to: [0.4, 0.2, -0.02], pole: [1, 0, -0.6], face: [-1, 0, 0], end: [0.3, -0.5, 1], curl: 0.5 },
  armR: { to: [0.32, 0.21, 0.07], pole: [-0.3, -0.2, 1], face: [1, 0, 0], end: [0.5, -0.5, 0.7], curl: 0.5 },
});

const flutter = of(supine, { spine: [14, 0, 0], neck: [8, 0, 0], legL: straight(0.46), legR: straight(0.1) });

const proneArm = (x: number, y: number, z: number): Limb => ({ to: [x, y, z], pole: [1, 0, 0], face: [0, -1, 0], end: [0, 0, 1], curl: 0.05 });
const highLeg: Limb = { u: [0.07, 0.24, -1], f: [0.03, 0.27, -1], end: [0, 0, -1], face: [0, -1, 0] };
const lowLeg: Limb = { u: [0.07, 0.03, -1], f: [0.03, 0.03, -1], end: [0, -0.2, -1], face: [0, -1, 0] };
const swim = of(prone, {
  up: [0, 0.1, 1],
  spine: [-22, 0, 0],
  neck: [-12, 0, 0],
  armL: proneArm(0.2, 0.44, 0.93),
  armR: flipLimb(proneArm(0.2, 0.16, 0.97)),
  legL: lowLeg,
  legR: flipLimb(highLeg),
});

const angel = (x: number, z: number, pole: V3): Pose =>
  of(prone, {
    up: [0, 0.1, 1],
    spine: [-22, 0, 0],
    neck: [-10, 0, 0],
    ...arms({ to: [x, 0.3, z], pole, face: [0, -1, 0], end: [x > 0.5 ? 1 : 0, 0, z < 0.2 ? -1 : 1], curl: 0.05 }),
  });

// ---------------------------------------------------------------- burning fat
const feet = (x: number, y = 0.072, z = 0): Limb => ({ to: [x, y, z], pole: [x * 0.6, 0, 1], end: [x * 0.4, y > 0.1 ? -0.8 : -0.45, 0.9], face: [0, 1, 0] });
const armsUp = arms({ u: [0.5, 0.86, 0], f: [-0.38, 0.92, 0], face: [-1, 0, 0] });
const armsLow = arms({ u: [0.22, -1, 0], f: [0.14, -1, 0.06], face: [-1, 0, 0] });

const jackShut = of(stand, { ...armsLow, legL: feet(0.1), legR: feet(-0.1) });
const jackAir = of(stand, { pelvis: [0, 1.0, 0], ...arms({ u: [1, 0.05, 0], f: [1, 0.15, 0], face: [0, -1, 0] }), legL: feet(0.26, 0.15), legR: feet(-0.26, 0.15) });
const jackOpen = of(stand, { pelvis: [0, 0.89, 0], ...armsUp, legL: feet(0.42), legR: feet(-0.42) });

const pump = (z: number, y: number, bend: V3): Limb => ({ u: [0.14, y, z], f: bend, face: [-1, 0, 0], curl: 0.6 });
const runArms = { armL: pump(-0.55, -0.85, [0.02, -0.2, 1]), armR: flipLimb(pump(0.7, -0.7, [-0.15, 0.75, 0.65])) };
const kneeUp = of(stand, {
  pelvis: [0, 0.975, 0],
  ...runArms,
  legL: { u: [0.07, -0.05, 1], f: [0.01, -1, 0.05], end: [0.05, -0.85, 0.5] },
  legR: feet(-0.11, 0.1),
});
const heelUp = of(stand, {
  pelvis: [0, 0.975, 0],
  ...runArms,
  legL: { u: [0.05, -1, 0.06], f: [0.02, 0.5, -0.87], end: [0, -0.4, -1], face: [0, -1, 0] },
  legR: feet(-0.11, 0.1),
});
const landing = of(stand, { pelvis: [0, 0.93, 0], ...runArms, legL: feet(0.11, 0.09), legR: feet(-0.11, 0.09) });
/** alternating steps in place, with a small bounce between them */
const running = (step: Pose): Frame[] => [
  f(step, 0.24, 0, 1),
  f(landing, 0.2, 0, 0.7),
  f(mirror(step), 0.24, 0, 1),
  f(mirror(landing), 0.2, 0, 0.7),
];

const reach = arms({ to: [0.19, 1.02, 0.52], pole: [1, -0.6, 0], face: [0, -1, 0], end: [0, 0, 1], curl: 0.05 });
const squatLow = of(stand, { pelvis: [0, 0.55, -0.2], up: [0, 0.82, 0.57], head: [-18, 0, 0], ...reach, legL: plantedFoot(0.22, 0, 0.35), legR: plantedFoot(-0.22, 0, 0.35) });
const squatTop = of(stand, { ...armsLow, legL: plantedFoot(0.22, 0, 0.35), legR: plantedFoot(-0.22, 0, 0.35) });
const airborne = of(stand, { pelvis: [0, 1.22, 0], ...armsUp, legL: feet(0.16, 0.37), legR: feet(-0.16, 0.37) });

const lungeLeft = of(stand, {
  pelvis: [0, 0.6, -0.04],
  ...arms({ to: { bone: "pelvis", at: 0.9, off: [0.17, 0, 0.02] }, pole: [1, 0, -0.4], face: [-1, 0, 0], end: [-0.3, -1, 0.5] }),
  legL: plantedFoot(0.14, 0.44, 0.04),
  legR: { to: [-0.13, 0.17, -0.55], pole: [0, -0.35, 1], end: [0, -1, 0.65], toes: [0, 0, 1] },
});
const lungeStand = of(stand, { ...arms({ to: { bone: "pelvis", at: 0.9, off: [0.17, 0, 0.02] }, pole: [1, 0, -0.4], face: [-1, 0, 0], end: [-0.3, -1, 0.5] }) });

const climbLeft = of(highPlank, { legL: { u: [0.04, -0.36, 0.93], f: [0.01, -0.4, -0.92], end: [0, -0.9, 0.3], toes: [0, 0, 1] } });

const crouch = of(stand, {
  pelvis: [0, 0.42, -0.24],
  up: [0, 0.4, 0.92],
  neck: [-18, 0, 0],
  head: [-12, 0, 0],
  ...palms(0.22, 0.28, [0.6, 0.1, -1]),
  legL: plantedFoot(0.15, -0.08, 0.4),
  legR: plantedFoot(-0.15, -0.08, 0.4),
});
const burpeePlank = of(onToes(0.42, 0.295, palms(0.22, 0.28)), { pelvis: [0, 0.42, -0.17] });

const guard = arms({ to: [0.1, 1.46, 0.22], pole: [0.5, -1, 0], face: [-1, 0, 0], end: [-0.2, 1, 0.2], curl: 1 });
const boxStance: Pose = of(stand, { pelvis: [0, 0.89, 0], ...guard, legL: plantedFoot(0.27, 0.06, 0.4), legR: plantedFoot(-0.27, -0.06, 0.4) });
const jabLeft = of(boxStance, {
  spine: [6, 0, -26],
  armL: { to: [0.03, 1.43, 0.68], pole: [1, -0.4, 0], face: [0, -1, 0], end: [0, 0, 1], curl: 1 },
});

const skate = of(stand, {
  pelvis: [0.3, 0.78, -0.08],
  up: [-0.1, 0.85, 0.52],
  head: [-16, 0, 0],
  legL: { to: [0.36, 0.072, 0], pole: [0.2, 0, 1], end: [0.1, -0.45, 0.9], face: [0, 1, 0] },
  legR: { to: [0.04, 0.26, -0.44], pole: [-0.2, -0.3, 1], end: [0.4, -1, 0.3] },
  armL: { to: [0.52, 0.9, -0.2], pole: [0, 0, -1], face: [-1, 0, 0], curl: 0.4 },
  armR: { to: [0.14, 1.02, 0.46], pole: [-1, -0.5, 0], face: [1, 0, 0], curl: 0.4 },
});
const skateAir = of(stand, { pelvis: [0, 0.97, 0], up: [0, 0.94, 0.34], ...runArms, legL: feet(0.2, 0.2), legR: feet(-0.2, 0.2) });

const INTENSE: Record<string, Motion> = {
  pushup: { frames: pushUp(0.24), view: [68, 16], prop: "mat", primary: ["chest", "triceps"], secondary: ["shoulders", "abs"], peak: 0 },
  knee_pushup: { frames: [f(onKnees(0.29, 0.54), 0.9, 0.25, 0.4), f(onKnees(0.172, 0.25), 1.1, 0.25, 1)], view: [68, 16], prop: "mat", primary: ["chest", "triceps"], secondary: ["shoulders", "abs"], peak: 0 },
  wide_pushup: { frames: pushUp(0.44, [1, 0.3, -0.3]), view: [40, 24], prop: "mat", primary: ["chest"], secondary: ["shoulders", "triceps", "abs"], peak: 0 },
  diamond_pushup: { frames: pushUp(0.055, [0.6, 0.2, -1]), view: [44, 22], prop: "mat", primary: ["triceps", "chest"], secondary: ["shoulders", "abs"], peak: 0 },
  pike_pushup: { frames: [f(pike(0.82, [0, -0.62, 0.78], 20), 1, 0.2, 0.4), f(pike(0.76, [0, -0.86, 0.51], 8), 1.2, 0.2, 1)], view: [76, 10], prop: "mat", primary: ["shoulders", "triceps"], secondary: ["traps", "upperBack", "abs"], peak: 0 },
  shoulder_tap: { frames: sides(highPlank, tapLeft, 0.6, 0.35), view: [36, 22], prop: "mat", primary: ["abs", "obliques"], secondary: ["shoulders", "triceps", "glutes"], peak: 1 },

  crunch: { frames: pair(crunchRest, crunchUp, 0.9, 0.5), view: [78, 20], prop: "mat", primary: ["abs"], secondary: ["obliques"], peak: 1 },
  bicycle_crunch: { frames: [f(bikeLeft, 0.9, 0.25), f(mirror(bikeLeft), 0.9, 0.25)], view: [55, 30], prop: "mat", primary: ["abs", "obliques"], secondary: ["hipFlexors", "quads"], peak: 0 },
  leg_raise: { frames: [f(legsDown, 1.6, 0.2, 1), f(legsUp, 1.4, 0.3, 0.6)], view: [78, 14], prop: "mat", primary: ["abs", "hipFlexors"], secondary: ["quads"], peak: 0 },
  russian_twist: { frames: [f(twistSide, 0.8, 0.2), f(mirror(twistSide), 0.8, 0.2)], view: [20, 24], prop: "mat", primary: ["obliques", "abs"], secondary: ["hipFlexors"], peak: 0 },
  flutter_kicks: { frames: [f(flutter, 0.45, 0, 1), f(mirror(flutter), 0.45, 0, 1)], view: [74, 16], prop: "mat", primary: ["abs", "hipFlexors"], secondary: ["quads"], peak: 0 },

  swimmer: { frames: [f(swim, 0.55, 0.1), f(mirror(swim), 0.55, 0.1)], view: [58, 28], prop: "mat", primary: ["lowerBack", "upperBack", "glutes"], secondary: ["shoulders", "hamstrings"], peak: 0 },
  reverse_angel: {
    frames: [f(angel(0.24, 0.93, [1, 0, 0]), 1.2, 0.2), f(angel(0.72, 0.42, [0, 0.3, -1]), 1.2, 0), f(angel(0.3, -0.1, [1, 0.5, 0]), 1.2, 0.4), f(angel(0.72, 0.42, [0, 0.3, -1]), 1.2, 0)],
    view: [36, 46], prop: "mat", primary: ["upperBack", "shoulders", "traps"], secondary: ["lowerBack"], peak: 1,
  },

  jumping_jack: { frames: [f(jackShut, 0.22, 0, 0.6), f(jackAir, 0.2, 0, 1), f(jackOpen, 0.22, 0, 1), f(jackAir, 0.2, 0, 1)], view: [16, 6], primary: ["shoulders", "calves"], secondary: ["quads", "glutes"], peak: 2 },
  high_knees: { frames: running(kneeUp), view: [52, 8], primary: ["quads", "hipFlexors", "calves"], secondary: ["abs"], peak: 0 },
  butt_kicks: { frames: running(heelUp), view: [76, 8], primary: ["hamstrings", "calves"], secondary: ["glutes"], peak: 0 },
  squat: { frames: [f(squatTop, 1, 0.2, 0.3), f(squatLow, 1.1, 0.4, 1)], view: [58, 8], primary: ["quads", "glutes"], secondary: ["lowerBack", "abs"], peak: 1 },
  jump_squat: { frames: [f(squatLow, 0.55, 0.15, 1), f(airborne, 0.35, 0.05, 1), f(squatTop, 0.35, 0, 0.6)], view: [50, 6], primary: ["quads", "glutes", "calves"], secondary: ["hamstrings", "abs"], peak: 1 },
  lunge: { frames: sides(lungeStand, lungeLeft, 1, 0.4), view: [66, 10], primary: ["quads", "glutes"], secondary: ["hamstrings", "calves"], peak: 1 },
  mountain_climber: { frames: [f(climbLeft, 0.32, 0, 1), f(mirror(climbLeft), 0.32, 0, 1)], view: [70, 18], prop: "mat", primary: ["abs", "hipFlexors"], secondary: ["shoulders", "quads"], peak: 0 },
  burpee: {
    frames: [f(stand, 0.5, 0.15, 0.5), f(crouch, 0.45, 0.05), f(burpeePlank, 0.35, 0.25), f(crouch, 0.35, 0.05), f(airborne, 0.4, 0.05)],
    view: [66, 8], prop: "mat", primary: ["quads", "chest", "abs", "shoulders"], secondary: ["glutes", "triceps"], peak: 2,
  },
  boxing: { frames: [f(boxStance, 0.18, 0.05, 0.7), f(jabLeft, 0.18, 0.08), f(boxStance, 0.18, 0.05, 0.7), f(mirror(jabLeft), 0.18, 0.08)], view: [46, 8], primary: ["shoulders", "obliques"], secondary: ["triceps", "abs", "forearms"], peak: 1 },
  skater: { frames: [f(skate, 0.4, 0.2, 1), f(skateAir, 0.25, 0, 0.8), f(mirror(skate), 0.25, 0.2, 1), f(skateAir, 0.4, 0, 0.8)], view: [14, 10], primary: ["glutes", "quads"], secondary: ["calves", "abs"], peak: 0 },
};

// ---------------------------------------------------------------- physiotherapy
const holdOut: Limb = { u: [0.75, -0.6, 0.25], f: [0.6, -0.55, 0.55], face: [0, -1, 0] };
const onRail = arms({ to: [0.21, 1.09, 0.4], pole: [1, -0.8, -0.2], face: [0, -1, 0], end: [0, -0.1, 1], curl: 0.4 });
const railStand = of(stand, { up: [0, 1, 0.05], ...onRail });

// knees
const quadReady = of(stand, { armL: holdOut });
const quadStretched = of(quadReady, {
  legR: { u: [-0.02, -1, -0.04], f: [0, 0.92, -0.4], end: [0, 0.4, -1], face: [0, 0, -1] },
  armR: { to: { bone: "foot_r", at: 0.3, off: [-0.01, 0.03, -0.02] }, pole: [-0.5, 0, -1], face: [0, 0, 1], end: [0.2, -1, -0.2], curl: 0.6 },
});

const behindThigh = (z: number): Partial<Pose> => ({
  armL: { to: { bone: "thigh_r", at: z, off: [0.07, 0, -0.04] }, pole: [1, 0, 0], face: [-1, 0, 0], end: [-1, 0, 0.2], curl: 0.6 },
  armR: { to: { bone: "thigh_r", at: z, off: [-0.07, 0, -0.04] }, pole: [-1, 0, 0], face: [1, 0, 0], end: [1, 0, 0.2], curl: 0.6 },
});
const hamRest = of(supine, { neck: [4, 0, 0], ...behindThigh(0.6), legR: { u: [-0.05, 1, 0], f: [-0.02, -0.1, 1] } });
const hamPull = of(hamRest, { legR: { u: [-0.05, 0.94, -0.34], f: [-0.03, 0.94, -0.34], end: [0, 0.3, -1], face: [0, -1, 0] } });

const halfSquat = of(stand, { pelvis: [0, 0.76, -0.13], up: [0, 0.9, 0.43], head: [-14, 0, 0], ...reach, legL: plantedFoot(0.17, 0, 0.2), legR: plantedFoot(-0.17, 0, 0.2) });
const halfTop = of(stand, { ...reach, legL: plantedFoot(0.17, 0, 0.2), legR: plantedFoot(-0.17, 0, 0.2) });

const curlStart = of(railStand, { legR: { u: [-0.03, -1, 0], f: [-0.01, -1, -0.02], end: [0, -0.45, 0.9] } });
const curlEnd = of(railStand, { legR: { u: [-0.03, -1, 0.04], f: [-0.01, 0.35, -0.94], end: [0, -0.5, -1], face: [0, -1, 0] } });

const oneLegLow = of(railStand, { legL: { u: [0.05, -1, 0.05], f: [0.02, 0.2, -1], end: [0, -0.6, -1], face: [0, -1, 0] }, legR: plantedFoot(-0.1, 0) });
const oneLegHigh = of(oneLegLow, { pelvis: [0, 1.03, 0.02], legR: tiptoe(-0.1, 0) });

const seatHold: Limb = { to: [0.27, 0.48, -0.02], pole: [1, 0, -1], face: [0, -1, 0], end: [0, -0.2, 1], curl: 0.5 };
const extSit = of(sit, arms(seatHold));
const extOut = of(extSit, { legR: { u: [-0.14, -0.02, 1], f: [-0.04, 0.02, 1], end: [0, 0.35, 1], face: [0, 1, -0.3] } });

const onElbows = of(supine, {
  up: [0, 0.48, -0.88],
  front: [0, 0.88, 0.48],
  neck: [16, 0, 0],
  head: [10, 0, 0],
  ...arms({ u: [0.12, -1, -0.04], f: [0.02, -0.03, 1], face: [0, -1, 0], end: [0, 0, 1] }),
  legL: bentLeg,
});
const slrLow = of(onElbows, { legR: { u: [-0.07, 0.03, 1], f: [-0.03, 0.03, 1], end: [0, 1, 0.2], face: [0, 0, -1] } });
const slrHigh = of(onElbows, { legR: { u: [-0.07, 0.5, 0.86], f: [-0.03, 0.5, 0.86], end: [0, 0.8, -0.5], face: [0, -0.5, -1] } });

const headOnArms = arms({ to: [0.07, 0.07, 0.72], pole: [1, 0, -0.2], face: [0, -1, 0], end: [-1, 0, 0.1] });
const proneLow = of(prone, { neck: [6, 0, 0], ...headOnArms });
const proneLift = of(proneLow, { legR: { u: [-0.05, 0.3, -0.95], f: [-0.02, 0.32, -0.95], end: [0, -0.1, -1], face: [0, -1, 0] } });

const onSide: Pose = {
  ...stand,
  pelvis: [0.12, 0.235, 0],
  up: [-1, 0, 0],
  front: [0, 0, 1],
  neck: [0, 14, 0],
  armR: { u: [-1, 0.02, 0], f: [-1, 0.01, 0.06], face: [0, 1, 0] },
  armL: { to: [-0.32, 0.05, 0.3], pole: [0.2, 1, 0.3], face: [0, -1, 0], end: [0, 0, 1] },
  legL: { u: [1, 0, -0.02], f: [1, -0.02, -0.02], end: [0.2, 0, 1], face: [-1, 0, 0] },
  legR: { u: [0.89, -0.14, 0.44], f: [0.9, -0.03, -0.44], end: [0.2, 0, 1], face: [-1, 0, 0] },
};
const abductHigh = of(onSide, { legL: { u: [0.82, 0.57, -0.02], f: [0.82, 0.57, -0.02], end: [0.1, 0, 1], face: [-1, -0.6, 0] } });

const clamShut = of(onSide, {
  legL: { u: [0.72, -0.02, 0.7], f: [0.72, -0.08, -0.69] },
  legR: { u: [0.72, -0.1, 0.69], f: [0.72, -0.03, -0.69] },
});
const clamOpen = of(clamShut, { legL: { u: [0.68, 0.54, 0.5], f: [0.58, -0.4, -0.71] } });

const onThighs = arms({ to: { bone: "thigh_l", at: 0.6, off: [0.02, 0.08, 0] }, pole: [1, 0, -0.6], face: [0, -1, 0], end: [0, -0.2, 1] });
const wallHigh = of(stand, { pelvis: [0, 0.93, -0.03], ...onThighs, legL: plantedFoot(0.14, 0.2, 0.05), legR: plantedFoot(-0.14, 0.2, 0.05) });
const wallLow = of(stand, { pelvis: [0, 0.53, -0.03], ...onThighs, legL: plantedFoot(0.14, 0.43, 0.05), legR: plantedFoot(-0.14, 0.43, 0.05) });

const STEP = 0.2;
const hips = arms({ to: { bone: "pelvis", at: 0.9, off: [0.17, 0, 0.02] }, pole: [1, 0, -0.4], face: [-1, 0, 0], end: [-0.3, -1, 0.5] });
const stepDown = of(stand, { ...hips, pelvis: [0, 0.945, -0.06], legL: plantedFoot(0.12, -0.06), legR: plantedFoot(-0.12, -0.06) });
const stepOne = of(stand, { ...hips, pelvis: [0, 0.97, 0.06], up: [0, 1, 0.14], legL: plantedFoot(0.12, 0.3, 0.05, 0.072 + STEP), legR: plantedFoot(-0.12, -0.06) });
const stepTop = of(stand, { ...hips, pelvis: [0, 0.945 + STEP, 0.3], legL: plantedFoot(0.12, 0.3, 0.05, 0.072 + STEP), legR: plantedFoot(-0.12, 0.3, 0.05, 0.072 + STEP) });

// neck: the hands resist, the head barely moves
const press = (l: Limb, r: Limb, neck: V3 = [0, 0, 0]): Pose => of(sit, { neck, armL: l, armR: r });
const onForehead = (side: number): Limb => ({ to: { bone: "head", at: 0.4, off: [side * 0.085, -0.045, 0.12] }, pole: [side, -1, 0], face: [0, 0, -1], end: [-side, 0.35, 0], curl: 0.15 });
const onTemple: Limb = { to: { bone: "head", at: 0.2, off: [0.125, -0.06, 0.03] }, pole: [1, -0.4, 0], face: [-1, 0, 0], end: [-0.2, 1, 0], curl: 0.15 };
const onOcciput = (side: number): Limb => ({ to: { bone: "head", at: 0.6, off: [side * 0.07, -0.03, -0.11] }, pole: [side, -0.2, 0.2], face: [0, 0, 1], end: [-side, 0.2, 0], curl: 0.25 });
const onLapR: Limb = flipLimb(onThigh);

const nodRest = of(supine, { neck: [-3, 0, 0], head: [-9, 0, 0] });
const nod = of(supine, { neck: [4, 0, 0], head: [16, 0, 0] });

const elbowsBent = arms({ u: [0.14, -1, 0], f: [0.08, -0.1, 1], face: [-1, 0, 0], curl: 0.4 });
const bladesRest = of(stand, { ...elbowsBent, protract: 6 });
const bladesBack = of(stand, { ...arms({ u: [0.16, -1, -0.36], f: [0.3, -0.1, 1], face: [-1, 0, 0], curl: 0.4 }), protract: -24, spine: [-5, 0, 0] });

const levator = of(sit, {
  neck: [20, 0, 22],
  head: [18, 0, 18],
  armL: { to: { bone: "head", at: 0.95, off: [0.02, 0.05, -0.02] }, pole: [1, 0.2, 0], face: [0, -1, 0], end: [-1, -0.2, 0.3], curl: 0.35 },
  armR: { to: [-0.24, 0.44, -0.1], pole: [-1, 0, -0.5], face: [1, 0, 0], end: [0, -1, 0], curl: 0.5 },
});

// shoulders
const rotIn = of(stand, { ...arms({ u: [0.1, -1, 0], f: [-0.25, 0, 1], face: [-1, 0, 0], curl: 0.8 }), protract: -4 });
const rotOut = of(stand, { ...arms({ u: [0.1, -1, 0], f: [0.92, 0, 0.4], face: [0, 0, 1], curl: 0.8 }), protract: -12 });

const ytw = (x: number, z: number, pole: V3): Pose =>
  of(prone, {
    up: [0, 0.1, 1],
    spine: [-22, 0, 0],
    neck: [-8, 0, 0],
    ...arms({ to: [x, 0.33, z], pole, face: [-1, 0, 0], end: [x * 0.4, 0, 1], curl: 0.5 }),
  });

const leanSupport = of(stand, {
  pelvis: [0, 0.9, -0.16],
  up: [0, 0.52, 0.85],
  front: [0, -0.85, 0.52],
  neck: [-10, 0, 0],
  armL: { to: [0.22, 0.98, 0.42], pole: [1, -0.5, -0.5], face: [0, -1, 0], end: [0, 0, 1], curl: 0.3 },
  legL: plantedFoot(0.17, 0.08, 0.15),
  legR: plantedFoot(-0.17, -0.18, 0.15),
});
const swing = (x: number, z: number): Pose => of(leanSupport, { armR: { u: [x, -1, z], f: [x * 1.3, -1, z * 1.3], face: [1, 0, 0], curl: 0.1 } });

const crossStart = of(stand, { armR: { u: [-0.05, -0.15, 1], f: [0.5, -0.05, 0.85], face: [0, -1, 0] }, armL: { u: [0.25, -1, 0.2], f: [0.1, -0.3, 1], face: [-1, 0, 0] } });
const crossHold = of(stand, {
  armR: { u: [0.72, -0.1, 0.68], f: [0.98, 0, 0.2], face: [0, -1, 0] },
  armL: { to: { bone: "lowerarm_r", at: 0.05, off: [0.02, -0.03, 0.08] }, pole: [0.6, -1, 0.2], face: [0, 0, -1], end: [-0.1, 1, 0], curl: 0.5 },
});

// thoracic spine
const bookBase = of(onSide, {
  neck: [0, 16, 0],
  legL: { u: [0.25, -0.04, 0.97], f: [0.97, -0.08, -0.25] },
  legR: { u: [0.25, -0.09, 0.96], f: [0.97, -0.02, -0.25] },
  armR: { to: [-0.35, 0.05, 0.52], pole: [0, 1, 0], face: [0, 1, 0], end: [0, 0, 1] },
});
const bookShut = of(bookBase, { armL: { to: [-0.35, 0.1, 0.52], pole: [0, 1, 0], face: [0, -1, 0], end: [0, 0, 1] } });
const bookUp = of(bookBase, { spine: [0, 0, 34], head: [0, 0, 20], armL: { to: [-0.38, 0.76, 0.05], pole: [-1, 0, 0], face: [0, 0, -1], end: [0, 1, 0] } });
const bookOpen = of(bookBase, { spine: [0, 0, 72], head: [0, 0, 30], armL: { to: [-0.42, 0.22, -0.48], pole: [0, 1, 0], face: [0, 1, 0], end: [0, 0, -1] } });

const needleUnder = of(allFours, {
  spine: [0, 0, 34],
  neck: [0, 0, 14],
  head: [0, 0, 22],
  armR: { to: [0.4, 0.09, 0.2], pole: [-0.4, 0.3, -1], face: [0, 1, 0], end: [1, 0, 0] },
});
const needleUp = of(allFours, {
  spine: [0, 0, -36],
  neck: [0, 0, -16],
  head: [0, 0, -30],
  armR: { to: [-0.34, 0.99, 0.22], pole: [0, 0, -1], face: [0, 0, 1], end: [0, 1, 0] },
});

const chairHands = arms({ to: { bone: "head", at: 0.45, off: [0.08, -0.04, -0.09] }, pole: [1, 0, 0.35], face: [0, 0, 1], end: [-1, 0.2, 0], curl: 0.35 });
const extChair = of(sit, { ...chairHands, spine: [6, 0, 0] });
const extArch = of(sit, { ...chairHands, up: [0, 1, -0.1], spine: [-30, 0, 0], neck: [-6, 0, 0], head: [-8, 0, 0] });

// hips, ankles, balance
const kneelHands = arms({ to: { bone: "thigh_l", at: 0.82, off: [0.02, 0.09, 0] }, pole: [1, 0, -0.6], face: [0, -1, 0], end: [-0.2, -0.3, 1] });
const halfKneel = of(stand, {
  pelvis: [0, 0.495, -0.06],
  ...kneelHands,
  legL: plantedFoot(0.13, 0.36, 0.05),
  legR: { u: [-0.04, -0.99, -0.12], f: [-0.02, -0.03, -1], end: [0, -0.15, -1], face: [0, -1, 0] },
});
const halfKneelPush = of(halfKneel, {
  pelvis: [0, 0.465, 0.07],
  spine: [-6, 0, 0],
  legR: { u: [-0.04, -0.9, -0.43], f: [-0.02, -0.03, -1], end: [0, -0.15, -1], face: [0, -1, 0] },
});

const balance = (x: number, sway: number): Pose =>
  of(stand, {
    pelvis: [x, 0.945, 0],
    up: [sway, 1, 0],
    ...arms({ u: [0.55, -0.85, 0], f: [0.5, -0.85, 0.15], face: [0, -1, 0] }),
    legL: { u: [0.06, -0.55, 0.83], f: [0.02, -1, -0.1], end: [0, -0.8, 0.6] },
    legR: plantedFoot(-0.05, 0, 0.1),
  });

const toesLow = of(stand, { pelvis: [0, 0.93, -0.05], legL: plantedFoot(0.11, 0.13, 0.05), legR: plantedFoot(-0.11, 0.13, 0.05) });
const toesUp = of(toesLow, {
  legL: { to: [0.11, 0.082, 0.13], pole: [0, 0, 1], end: [0.05, 0.12, 1], face: [0, 1, -0.12] },
  legR: { to: [-0.11, 0.082, 0.13], pole: [0, 0, 1], end: [-0.05, 0.12, 1], face: [0, 1, -0.12] },
});

// breathing and warm-up
const belly = (lift: number): Pose =>
  of(supine, {
    ...arms({ to: { bone: "spine_01", at: 0.6, off: [0.075, lift, 0] }, pole: [1, 0.2, 0], face: [0, -1, 0], end: [-1, 0, 0] }),
  });

const circleArm = (y: number, z: number): Pose => of(stand, arms({ u: [1, y, z], f: [1, y * 1.15, z * 1.15], face: [0, -1, 0], curl: 0.1 }));
const ring = (x: number, z: number): Pose =>
  of(stand, { pelvis: [x, 0.925, z], up: [-x * 1.1, 1, -z * 1.1], ...hips, legL: plantedFoot(0.2, 0, 0.2), legR: plantedFoot(-0.2, 0, 0.2) });

const PHYSIO: Record<string, Motion> = {
  quad_stretch: { frames: pair(quadReady, quadStretched, 2, 3), view: [-62, 8], primary: ["quads"], secondary: ["hipFlexors"], peak: 1 },
  hamstring_stretch: { frames: pair(hamRest, hamPull, 2, 3), view: [-74, 20], prop: "mat", primary: ["hamstrings"], secondary: ["calves"], peak: 1 },
  half_squat: { frames: [f(halfTop, 1.4, 0.3, 0.3), f(halfSquat, 1.6, 1, 1)], view: [62, 8], primary: ["quads", "glutes"], secondary: ["hamstrings"], peak: 1 },
  hamstring_curl: { frames: pair(curlStart, curlEnd, 1.4, 1.5), view: [-72, 8], prop: "rail", primary: ["hamstrings"], secondary: ["calves"], peak: 1 },
  calf_raise_single: { frames: pair(oneLegLow, oneLegHigh, 1.2, 1), view: [-100, 8], prop: "rail", primary: ["calves"], secondary: ["shins"], peak: 1 },
  seated_leg_extension: { frames: pair(extSit, extOut, 1.4, 1.5), view: [-64, 10], prop: "chair", primary: ["quads"], secondary: ["hipFlexors"], peak: 1 },
  straight_leg_raise: { frames: pair(slrLow, slrHigh, 1.4, 1.5), view: [-68, 18], prop: "mat", primary: ["quads"], secondary: ["hipFlexors", "abs"], peak: 1 },
  prone_leg_raise: { frames: pair(proneLow, proneLift, 1.4, 1.5), view: [-72, 18], prop: "mat", primary: ["glutes", "hamstrings"], secondary: ["lowerBack"], peak: 1 },
  side_leg_raise: { frames: pair(onSide, abductHigh, 1.4, 1.5), view: [-6, 20], prop: "sideMat", primary: ["glutes"], secondary: ["obliques"], peak: 1 },
  clamshell: { frames: pair(clamShut, clamOpen, 1.3, 1), view: [30, 30], prop: "sideMat", primary: ["glutes"], secondary: [], peak: 1 },
  wall_sit: { frames: pair(wallHigh, wallLow, 1.8, 2), view: [72, 8], prop: "wall", primary: ["quads"], secondary: ["glutes", "hamstrings"], peak: 1 },
  step_up: { frames: [f(stepDown, 0.9, 0.2, 0.4), f(stepOne, 0.8, 0.1, 1), f(stepTop, 0.9, 0.4, 1), f(stepOne, 0.9, 0.1, 0.8)], view: [68, 8], prop: "step", primary: ["quads", "glutes"], secondary: ["calves", "hamstrings"], peak: 1 },

  neck_iso_front: { frames: pair(press(onForehead(1), onForehead(-1), [-2, 0, 0]), press(onForehead(1), onForehead(-1), [4, 0, 0]), 1, 3), view: [62, 8], prop: "chair", focus: "upper", primary: ["neck"], secondary: [], peak: 1 },
  neck_iso_side: { frames: pair(press(onTemple, onLapR, [0, 2, 0]), press(onTemple, onLapR, [0, -4, 0]), 1, 3), view: [14, 8], prop: "chair", focus: "upper", primary: ["neck"], secondary: ["traps"], peak: 1 },
  neck_iso_back: { frames: pair(press(onOcciput(1), onOcciput(-1), [3, 0, 0]), press(onOcciput(1), onOcciput(-1), [-4, 0, 0]), 1, 3), view: [66, 8], prop: "chair", focus: "upper", primary: ["neck", "traps"], secondary: [], peak: 1 },
  deep_neck_nod: { frames: pair(nodRest, nod, 1.4, 2.5), view: [84, 14], prop: "mat", focus: "upper", primary: ["neck"], secondary: [], peak: 1 },
  scapular_squeeze: { frames: pair(bladesRest, bladesBack, 1.4, 2), view: [140, 14], focus: "upper", primary: ["traps", "upperBack"], secondary: ["shoulders"], peak: 1 },
  levator_stretch: { frames: pair(sit, levator, 2.2, 3), view: [30, 14], prop: "chair", focus: "upper", primary: ["neck", "traps"], secondary: [], peak: 1 },

  shoulder_rotation: { frames: pair(rotIn, rotOut, 1.4, 0.8), view: [18, 22], focus: "upper", primary: ["shoulders"], secondary: ["upperBack", "forearms"], peak: 1 },
  ytw_raise: {
    frames: [f(ytw(0.4, 0.93, [1, 0, 0]), 1.2, 1), f(ytw(0.74, 0.44, [0, 0.3, -1]), 1.2, 1), f(ytw(0.34, 0.5, [1, 0.2, -0.4]), 1.2, 1)],
    view: [28, 52], prop: "mat", primary: ["upperBack", "traps", "shoulders"], secondary: ["lowerBack"], peak: 0,
  },
  pendulum: { frames: [f(swing(0, 0.2), 0.7, 0, 0.5), f(swing(-0.2, 0), 0.7, 0, 0.5), f(swing(0, -0.2), 0.7, 0, 0.5), f(swing(0.16, 0), 0.7, 0, 0.5)], view: [-66, 12], prop: "rail", primary: ["shoulders"], secondary: [], peak: 0 },
  cross_body_stretch: { frames: pair(crossStart, crossHold, 1.8, 3), view: [14, 14], focus: "upper", primary: ["shoulders"], secondary: ["upperBack", "triceps"], peak: 1 },

  open_book: { frames: [f(bookShut, 1.4, 0.4, 0.3), f(bookUp, 1.2, 0, 0.7), f(bookOpen, 1.4, 1.2, 1), f(bookUp, 1.4, 0, 0.7)], view: [24, 42], prop: "sideMat", primary: ["upperBack", "obliques"], secondary: ["chest"], peak: 2 },
  thread_needle: { frames: [f(needleUnder, 1.6, 0.8, 1), f(needleUp, 2, 0.8, 1)], view: [16, 20], prop: "mat", primary: ["upperBack", "obliques"], secondary: ["shoulders"], peak: 1 },
  thoracic_extension: { frames: pair(extChair, extArch, 1.6, 1.5), view: [76, 8], prop: "chair", primary: ["upperBack"], secondary: ["chest", "neck"], peak: 1 },

  hip_flexor_stretch: { frames: pair(halfKneel, halfKneelPush, 2, 3), view: [74, 10], prop: "mat", primary: ["hipFlexors"], secondary: ["quads", "glutes"], peak: 1 },
  single_leg_balance: { frames: [f(balance(-0.07, 0.02), 1.4, 0.3), f(balance(-0.04, -0.02), 1.4, 0.3)], view: [28, 8], primary: ["calves", "shins"], secondary: ["glutes", "obliques"], peak: 0 },
  tibialis_raise: { frames: pair(toesLow, toesUp, 0.9, 1), view: [80, 8], prop: "wall", primary: ["shins"], secondary: ["calves"], peak: 1 },

  diaphragm_breathing: { frames: [f(belly(0.115), 3, 0.5, 0.3), f(belly(0.17), 4, 1, 1)], view: [66, 30], prop: "mat", primary: ["abs"], secondary: ["obliques"], peak: 1 },
  arm_circles: { frames: [f(circleArm(0.32, 0), 0.35, 0), f(circleArm(0, 0.32), 0.35, 0), f(circleArm(-0.32, 0), 0.35, 0), f(circleArm(0, -0.32), 0.35, 0)], view: [14, 10], primary: ["shoulders"], secondary: ["upperBack"], peak: 0 },
  hip_circles: { frames: [f(ring(0.1, 0), 0.6, 0), f(ring(0, 0.09), 0.6, 0), f(ring(-0.1, 0), 0.6, 0), f(ring(0, -0.09), 0.6, 0)], view: [20, 10], primary: ["lowerBack", "obliques"], secondary: ["glutes"], peak: 0 },
};

// ----------------------------------------------------------------
export const MOTIONS: Record<string, Motion> = {
  ...INTENSE,
  ...PHYSIO,
  taichi_hold_heavens: { frames: pair(bellyHands, heavens, 2.4, 1.2), view: [22, 6], primary: ["shoulders", "upperBack"], secondary: ["triceps", "abs", "calves"], peak: 1 },
  taichi_archer: { frames: sides(archerRest, archerLeft, 2, 1), view: [10, 8], primary: ["shoulders", "upperBack", "quads"], secondary: ["glutes", "forearms"], peak: 1 },
  taichi_separate_heaven_earth: { frames: sides(centred, splitLeft, 2, 0.9), view: [18, 6], primary: ["shoulders", "obliques"], secondary: ["triceps", "upperBack"], peak: 1 },
  taichi_look_back: { frames: sides(lookRest, lookLeft, 2.2, 1.2), view: [12, 8], primary: ["neck"], secondary: ["obliques", "upperBack"], peak: 1 },
  taichi_sway_tail: { frames: sides(swayRest, swayLeft, 2.2, 0.6), view: [8, 14], primary: ["obliques", "lowerBack"], secondary: ["quads", "glutes"], peak: 1 },
  taichi_clench_fists: { frames: sides(fistsRest, punchLeft, 1.1, 0.7), view: [32, 8], primary: ["quads", "forearms", "shoulders"], secondary: ["glutes", "abs"], peak: 1 },
  taichi_heel_raise: {
    frames: pair(stand, of(stand, { pelvis: [0, 1.035, 0.03], legL: tiptoe(0.12, 0), legR: tiptoe(-0.12, 0) }), 0.8, 0.5),
    view: [118, 8], primary: ["calves"], secondary: ["quads", "glutes"], peak: 1,
  },
  taichi_toe_touch: { frames: pair(stand, toeDown, 2.4, 1.2), view: [68, 8], primary: ["hamstrings", "lowerBack"], secondary: ["calves", "glutes"], peak: 1 },

  cat_cow: { frames: [f(cat, 2, 0.6, 1), f(cow, 2, 0.6, 0.6)], view: [82, 10], prop: "mat", primary: ["lowerBack", "abs"], secondary: ["upperBack", "neck"], peak: 0 },
  bird_dog: { frames: sides(allFours, birdLeft, 1.7, 1.4), view: [62, 18], prop: "mat", primary: ["lowerBack", "glutes"], secondary: ["abs", "shoulders", "hamstrings"], peak: 1 },
  dead_bug: { frames: sides(bugRest, bugA, 1.7, 0.8), view: [58, 34], prop: "mat", primary: ["abs"], secondary: ["hipFlexors", "obliques"], peak: 1 },
  glute_bridge: { frames: pair(bridgeDown, bridgeUp, 1.5, 1.4), view: [72, 16], prop: "mat", primary: ["glutes", "hamstrings"], secondary: ["lowerBack", "abs"], peak: 1 },
  side_plank: { frames: pair(sideLow, plankSide, 1.6, 2.6), view: [10, 14], prop: "sideMat", primary: ["obliques"], secondary: ["shoulders", "glutes", "abs"], peak: 1 },
  curl_up: { frames: pair(curlRest, curlUp, 1.3, 1.8), view: [78, 20], prop: "mat", primary: ["abs"], secondary: ["neck", "obliques"], peak: 1 },
  plank: { frames: [f(plankPose(0.255, 0), 2, 0.6, 0.8), f(plankPose(0.265, 3), 2, 0.6, 1)], view: [66, 16], prop: "mat", primary: ["abs", "obliques"], secondary: ["shoulders", "glutes", "quads"], peak: 0 },
  superman: { frames: pair(superRest, superUp, 1.5, 1.6), view: [62, 26], prop: "mat", primary: ["lowerBack", "glutes"], secondary: ["upperBack", "shoulders", "hamstrings"], peak: 1 },
  childs_pose: { frames: [f(child, 2.6, 0.8, 0.5), f(of(child, { pelvis: [0, 0.238, -0.225], spine: [12, 0, 0] }), 2.6, 1.2, 1)], view: [86, 16], prop: "mat", primary: ["lowerBack"], secondary: ["upperBack", "glutes", "shoulders"], peak: 1 },
  cobra_stretch: { frames: pair(cobraLow, cobraHigh, 2, 1.6), view: [72, 16], prop: "mat", primary: ["lowerBack"], secondary: ["abs", "triceps", "shoulders"], peak: 1 },
  knee_to_chest: { frames: pair(kneesOpen, kneesIn, 2, 2), view: [62, 30], prop: "mat", primary: ["lowerBack"], secondary: ["glutes", "hipFlexors"], peak: 1 },
  standing_back_extension: { frames: pair(extRest, extBack, 1.8, 1.2), view: [76, 6], primary: ["lowerBack"], secondary: ["abs", "glutes"], peak: 1 },
  pelvic_tilt: { frames: pair(tiltArch, tiltPress, 1.6, 1.2), view: [80, 24], prop: "mat", primary: ["abs"], secondary: ["lowerBack", "glutes"], peak: 1 },
  wall_angels: { frames: pair(angelsLow, angelsHigh, 2, 0.6), view: [16, 6], prop: "wall", primary: ["upperBack", "shoulders"], secondary: ["traps", "triceps"], peak: 1 },
  standing_side_bend: { frames: sides(stand, bendRight, 2, 1), view: [8, 6], primary: ["obliques"], secondary: ["lowerBack", "shoulders"], peak: 1 },

  desk_neck_side_stretch: { frames: sides(sit, neckTilt, 1.8, 2), view: [10, 8], prop: "chair", primary: ["neck"], secondary: ["traps"], peak: 1 },
  desk_chin_tucks: { frames: pair(chinOut, chinIn, 1.2, 1), view: [80, 6], prop: "chair", primary: ["neck"], secondary: ["traps"], peak: 1 },
  desk_shoulder_shrugs: { frames: pair(shrugDown, shrugUp, 0.9, 0.8), view: [14, 8], prop: "chair", primary: ["traps"], secondary: ["neck", "shoulders"], peak: 1 },
  desk_shoulder_circles: {
    frames: [f(circle(0, 16, 0.1), 0.9, 0, 0.6), f(circle(22, 0, 0), 0.9, 0, 1), f(circle(8, -20, -0.18), 0.9, 0, 1), f(circle(-6, -4, 0), 0.9, 0, 0.7)],
    view: [52, 14], prop: "chair", primary: ["shoulders", "traps"], secondary: ["upperBack"], peak: 1,
  },
  desk_chest_opener: { frames: pair(sit, openChest, 1.8, 2), view: [38, 10], prop: "chair", primary: ["chest"], secondary: ["shoulders", "upperBack"], peak: 1 },
  desk_seated_twist: { frames: sides(sit, twistLeft, 2, 1.8), view: [6, 16], prop: "chair", primary: ["obliques"], secondary: ["lowerBack", "upperBack"], peak: 1 },
  desk_wrist_stretch: { frames: [f(wrist(0), 1.2, 0.3, 0.3), f(wrist(-1.6), 1.2, 1.6, 1), f(wrist(0), 1.2, 0.3, 0.3), f(wrist(1.6), 1.2, 1.6, 1)], view: [52, 12], prop: "chair", primary: ["forearms"], secondary: [], peak: 3 },
  desk_figure_4: { frames: pair(four, fourLean, 2, 2.4), view: [55, 16], prop: "chair", primary: ["glutes"], secondary: ["lowerBack", "hamstrings"], peak: 0 },
  desk_ankle_circles: {
    frames: [f(ankle(0, 0.6), 0.6, 0, 1), f(ankle(0.6, 0), 0.6, 0, 1), f(ankle(0, -0.9), 0.6, 0, 1), f(ankle(-0.6, 0), 0.6, 0, 1)],
    view: [60, 12], prop: "chair", primary: ["calves", "shins"], secondary: [], peak: 0,
  },
  desk_calf_stretch: { frames: pair(lungeHigh, lungeDeep, 2, 2.4), view: [80, 8], prop: "frontWall", primary: ["calves"], secondary: ["hamstrings", "glutes"], peak: 1 },
};
