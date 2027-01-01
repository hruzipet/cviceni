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
  prop?: "mat" | "sideMat" | "chair" | "wall" | "frontWall" | null;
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
export const TWO_SIDED = new Set(["side_plank", "desk_figure_4", "desk_calf_stretch", "desk_ankle_circles", "desk_wrist_stretch"]);

// ----------------------------------------------------------------
export const MOTIONS: Record<string, Motion> = {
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
