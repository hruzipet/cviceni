import type { Angles, JointName, Orientation, Pose } from "./types.js";

const J = (x = 0, y = 0, z = 0): Angles => ({ x, y, z });

/**
 * Base stance per orientation: root height/pitch + neutral joint angles.
 * Pose.joints values are DELTAS added on top of this base, so most poses
 * only need to list the two or three joints that actually move.
 */
export const ORIENTATION_BASE: Record<
  Orientation,
  { rootY: number; rotX: number; rotZ: number; joints: Record<JointName, Angles> }
> = {
  standing: {
    rootY: 0.95,
    rotX: 0,
    rotZ: 0,
    joints: {
      neck: J(), spine: J(),
      shoulderL: J(0, 0, 6), shoulderR: J(0, 0, -6),
      elbowL: J(5), elbowR: J(5),
      hipL: J(), hipR: J(),
      kneeL: J(), kneeR: J(),
      ankleL: J(), ankleR: J(), wristL: J(), wristR: J(),
    },
  },
  kneeling: {
    rootY: 0.42,
    rotX: 90,
    rotZ: 0,
    joints: {
      neck: J(-10), spine: J(),
      shoulderL: J(75, 0, 8), shoulderR: J(75, 0, -8),
      elbowL: J(3), elbowR: J(3),
      hipL: J(85), hipR: J(85),
      kneeL: J(95), kneeR: J(95),
      ankleL: J(), ankleR: J(), wristL: J(), wristR: J(),
    },
  },
  prone: {
    rootY: 0.14,
    rotX: 90,
    rotZ: 0,
    joints: {
      neck: J(-5), spine: J(),
      shoulderL: J(60, 0, 15), shoulderR: J(60, 0, -15),
      elbowL: J(20), elbowR: J(20),
      hipL: J(), hipR: J(),
      kneeL: J(), kneeR: J(),
      ankleL: J(), ankleR: J(), wristL: J(), wristR: J(),
    },
  },
  supine: {
    rootY: 0.14,
    rotX: -90,
    rotZ: 0,
    joints: {
      neck: J(), spine: J(),
      shoulderL: J(0, 0, 8), shoulderR: J(0, 0, -8),
      elbowL: J(5), elbowR: J(5),
      hipL: J(), hipR: J(),
      kneeL: J(), kneeR: J(),
      ankleL: J(), ankleR: J(), wristL: J(), wristR: J(),
    },
  },
  sideLying: {
    rootY: 0.2,
    rotX: 0,
    rotZ: 90,
    joints: {
      neck: J(), spine: J(),
      shoulderL: J(80, 0, 0), shoulderR: J(10, 0, 20),
      elbowL: J(90), elbowR: J(10),
      hipL: J(5), hipR: J(5),
      kneeL: J(10), kneeR: J(10),
      ankleL: J(), ankleR: J(), wristL: J(), wristR: J(),
    },
  },
  seated: {
    rootY: 0.55,
    rotX: 0,
    rotZ: 0,
    joints: {
      neck: J(), spine: J(),
      shoulderL: J(10, 0, 10), shoulderR: J(10, 0, -10),
      elbowL: J(80), elbowR: J(80),
      hipL: J(85), hipR: J(85),
      kneeL: J(85), kneeR: J(85),
      ankleL: J(), ankleR: J(), wristL: J(), wristR: J(),
    },
  },
};

/** Named poses, grouped by the exercise family that first introduces them. */
export const POSES: Record<string, Pose> = {
  // --- shared neutrals ---
  standNeutral: { orientation: "standing" },
  kneelNeutral: { orientation: "kneeling" },
  supineNeutral: { orientation: "supine" },
  seatedNeutral: { orientation: "seated" },

  // --- tai chi (Ba Duan Jin, simplified for home practice) ---
  taichiHoldHeavensUp: {
    orientation: "standing",
    rootYOffset: 0.05,
    joints: { shoulderL: J(-170, 0, 10), shoulderR: J(-170, 0, -10), elbowL: J(-5), elbowR: J(-5), neck: J(-15) },
  },
  taichiHoldHeavensDown: { orientation: "standing" },
  taichiArcherDrawRight: {
    orientation: "standing",
    joints: {
      shoulderR: J(-10, 0, -85), elbowR: J(10),
      shoulderL: J(-10, 0, 50), elbowL: J(60),
      spine: J(0, 15, 0), neck: J(0, 20, 0),
    },
  },
  taichiArcherDrawLeft: {
    orientation: "standing",
    joints: {
      shoulderL: J(-10, 0, 85), elbowL: J(10),
      shoulderR: J(-10, 0, -50), elbowR: J(60),
      spine: J(0, -15, 0), neck: J(0, -20, 0),
    },
  },
  taichiSingleArmUpRight: {
    orientation: "standing",
    joints: { shoulderR: J(-160, 0, -10), elbowR: J(-5), shoulderL: J(10, 0, 70), elbowL: J(60), neck: J(0, 0, -8) },
  },
  taichiSingleArmUpLeft: {
    orientation: "standing",
    joints: { shoulderL: J(-160, 0, 10), elbowL: J(-5), shoulderR: J(10, 0, -70), elbowR: J(60), neck: J(0, 0, 8) },
  },
  taichiLookBackRight: { orientation: "standing", joints: { neck: J(0, 60, 0), spine: J(0, 15, 0) } },
  taichiLookBackLeft: { orientation: "standing", joints: { neck: J(0, -60, 0), spine: J(0, -15, 0) } },
  taichiSwayTailRight: {
    orientation: "standing",
    rootTiltX: 35,
    rootTiltZ: 15,
    joints: { hipL: J(20), hipR: J(20), neck: J(10, 0, 15), spine: J(5, 0, 10) },
  },
  taichiSwayTailLeft: {
    orientation: "standing",
    rootTiltX: 35,
    rootTiltZ: -15,
    joints: { hipL: J(20), hipR: J(20), neck: J(10, 0, -15), spine: J(5, 0, -10) },
  },
  taichiClenchFistsLow: {
    orientation: "standing",
    rootYOffset: -0.18,
    joints: {
      hipL: J(35, 0, 10), hipR: J(35, 0, -10), kneeL: J(55), kneeR: J(55),
      shoulderL: J(-70, 0, 15), shoulderR: J(-70, 0, -15), elbowL: J(90), elbowR: J(90),
    },
  },
  taichiClenchFistsPunchRight: {
    orientation: "standing",
    rootYOffset: -0.18,
    joints: {
      hipL: J(35, 0, 10), hipR: J(35, 0, -10), kneeL: J(55), kneeR: J(55),
      shoulderR: J(-25, 0, -4), elbowR: J(10), shoulderL: J(-70, 0, 15), elbowL: J(90),
      spine: J(0, 10, 0),
    },
  },
  taichiHeelsUp: { orientation: "standing", rootYOffset: 0.1, joints: { ankleL: J(-25), ankleR: J(-25), shoulderL: J(0, 0, 10), shoulderR: J(0, 0, -10) } },
  taichiHeelsDown: { orientation: "standing" },

  // --- strength / back (floor work) ---
  catArch: { orientation: "kneeling", rootTiltX: -12, joints: { spine: J(25), neck: J(20) } },
  cowSag: { orientation: "kneeling", rootTiltX: 10, joints: { spine: J(-20), neck: J(-15) } },
  birdDogRightArmLeftLeg: {
    orientation: "kneeling",
    joints: { shoulderR: J(-70), elbowR: J(-3), hipL: J(-80), kneeL: J(-90), spine: J(0, 0, -4) },
  },
  birdDogLeftArmRightLeg: {
    orientation: "kneeling",
    joints: { shoulderL: J(-70), elbowL: J(-3), hipR: J(-80), kneeR: J(-90), spine: J(0, 0, 4) },
  },
  deadBugTabletop: {
    orientation: "supine",
    joints: {
      hipL: J(95), hipR: J(95), kneeL: J(90), kneeR: J(90),
      shoulderL: J(-170, 0, 8), shoulderR: J(-170, 0, -8),
    },
  },
  deadBugExtendRightLeftArm: {
    orientation: "supine",
    joints: {
      hipL: J(95), kneeL: J(90), hipR: J(5), kneeR: J(5),
      shoulderR: J(-170, 0, -8), shoulderL: J(-10, 0, 8), elbowL: J(5),
    },
  },
  deadBugExtendLeftRightArm: {
    orientation: "supine",
    joints: {
      hipR: J(95), kneeR: J(90), hipL: J(5), kneeL: J(5),
      shoulderL: J(-170, 0, 8), shoulderR: J(-10, 0, -8), elbowR: J(5),
    },
  },
  glutesBridgeDown: { orientation: "supine", joints: { hipL: J(55), hipR: J(55), kneeL: J(85), kneeR: J(85) } },
  glutesBridgeUp: {
    orientation: "supine",
    rootYOffset: 0.16,
    joints: { hipL: J(25), hipR: J(25), kneeL: J(85), kneeR: J(85) },
  },
  sidePlankLowRight: { orientation: "sideLying" },
  sidePlankHighRight: {
    orientation: "sideLying",
    rootYOffset: 0.14,
    joints: { hipL: J(-15), hipR: J(-15), kneeL: J(-10), kneeR: J(-10) },
  },
  sidePlankLowLeft: { orientation: "sideLying", rootTiltZ: 180 },
  sidePlankHighLeft: {
    orientation: "sideLying",
    rootYOffset: 0.14,
    rootTiltZ: 180,
    joints: { hipL: J(-15), hipR: J(-15), kneeL: J(-10), kneeR: J(-10) },
  },
  curlUpSetup: { orientation: "supine", joints: { hipR: J(70), kneeR: J(95) } },
  curlUpLift: {
    orientation: "supine",
    rootTiltX: -8,
    joints: { hipR: J(70), kneeR: J(95), neck: J(5) },
  },
  plankHold: {
    orientation: "prone",
    rootYOffset: 0.17,
    joints: { shoulderL: J(80, 0, 12), shoulderR: J(80, 0, -12), elbowL: J(85), elbowR: J(85) },
  },
  supermanDown: { orientation: "prone" },
  supermanLift: {
    orientation: "prone",
    rootTiltX: -10,
    joints: { shoulderL: J(-160, 0, 10), shoulderR: J(-160, 0, -10), elbowL: J(0), elbowR: J(0), neck: J(-10) },
  },
  childsPose: {
    orientation: "kneeling",
    rootYOffset: -0.18,
    rootTiltX: 25,
    joints: {
      hipL: J(5), hipR: J(5), kneeL: J(5), kneeR: J(5),
      shoulderL: J(-30, 0, 10), shoulderR: J(-30, 0, -10), elbowL: J(-10), elbowR: J(-10), neck: J(25),
    },
  },
  cobraDown: { orientation: "prone" },
  cobraUp: {
    orientation: "prone",
    rootTiltX: -22,
    joints: { shoulderL: J(10, 0, 15), shoulderR: J(10, 0, -15), elbowL: J(60), elbowR: J(60), neck: J(-15) },
  },
  kneeToChestBothUp: {
    orientation: "supine",
    joints: { hipL: J(100), hipR: J(100), kneeL: J(125), kneeR: J(125) },
  },
  kneeToChestDown: { orientation: "supine" },
  standBackExtensionNeutral: { orientation: "standing", joints: { shoulderL: J(0, 0, 10), shoulderR: J(0, 0, -10) } },
  standBackExtensionLean: {
    orientation: "standing",
    rootTiltX: -18,
    joints: { shoulderL: J(0, 0, 10), shoulderR: J(0, 0, -10), spine: J(-10), neck: J(-10) },
  },
  standSideBendRight: {
    orientation: "standing",
    joints: { spine: J(0, 0, 25), neck: J(0, 0, 15), shoulderR: J(-30, 0, -20), elbowR: J(-5) },
  },
  standSideBendLeft: {
    orientation: "standing",
    joints: { spine: J(0, 0, -25), neck: J(0, 0, -15), shoulderL: J(-30, 0, 20), elbowL: J(-5) },
  },
  pelvicTiltFlat: { orientation: "supine", joints: { hipL: J(55), hipR: J(55), kneeL: J(85), kneeR: J(85) } },
  pelvicTiltPress: {
    orientation: "supine",
    rootTiltX: 6,
    joints: { hipL: J(55), hipR: J(55), kneeL: J(85), kneeR: J(85) },
  },
  wallAngelsDown: {
    orientation: "standing",
    joints: { shoulderL: J(0, 0, 70), shoulderR: J(0, 0, -70), elbowL: J(90), elbowR: J(90) },
  },
  wallAngelsUp: {
    orientation: "standing",
    joints: { shoulderL: J(-30, 0, 85), shoulderR: J(-30, 0, -85), elbowL: J(90), elbowR: J(90) },
  },
  seatedForwardFoldUp: { orientation: "standing", joints: { hipL: J(5), hipR: J(5) } },
  seatedForwardFoldDown: {
    orientation: "standing",
    rootTiltX: 70,
    rootYOffset: -0.15,
    joints: { hipL: J(60), hipR: J(60), kneeL: J(10), kneeR: J(10), shoulderL: J(10, 0, 8), shoulderR: J(10, 0, -8) },
  },

  // --- desk breaks (short, seated or standing) ---
  seatedNeckSideRight: { orientation: "seated", joints: { neck: J(0, 0, 25) } },
  seatedNeckSideLeft: { orientation: "seated", joints: { neck: J(0, 0, -25) } },
  seatedChinTuckOut: { orientation: "seated", joints: { neck: J(10) } },
  seatedChinTuckIn: { orientation: "seated", joints: { neck: J(-18) } },
  seatedShrugDown: { orientation: "seated" },
  seatedShrugUp: { orientation: "seated", joints: { shoulderL: J(0, 0, 25), shoulderR: J(0, 0, -25) } },
  seatedShoulderCircleBack: {
    orientation: "seated",
    joints: { shoulderL: J(-15, 0, 20), shoulderR: J(-15, 0, -20) },
  },
  seatedShoulderCircleFwd: {
    orientation: "seated",
    joints: { shoulderL: J(25, 0, 10), shoulderR: J(25, 0, -10) },
  },
  seatedChestOpenerNeutral: { orientation: "seated", joints: { elbowL: J(90), elbowR: J(90) } },
  seatedChestOpenerOpen: {
    orientation: "seated",
    rootTiltX: -8,
    joints: { shoulderL: J(-40, 0, 20), shoulderR: J(-40, 0, -20), elbowL: J(130), elbowR: J(130), spine: J(-8) },
  },
  seatedTwistRight: { orientation: "seated", joints: { spine: J(0, 35, 0), neck: J(0, 15, 0) } },
  seatedTwistLeft: { orientation: "seated", joints: { spine: J(0, -35, 0), neck: J(0, -15, 0) } },
  seatedArmsOutNeutral: {
    orientation: "seated",
    joints: { shoulderL: J(70, 0, 10), shoulderR: J(70, 0, -10), elbowL: J(5), elbowR: J(5) },
  },
  seatedWristFlexDown: {
    orientation: "seated",
    joints: { shoulderL: J(70, 0, 10), shoulderR: J(70, 0, -10), elbowL: J(5), elbowR: J(5), wristL: J(-50), wristR: J(-50) },
  },
  seatedWristExtendUp: {
    orientation: "seated",
    joints: { shoulderL: J(70, 0, 10), shoulderR: J(70, 0, -10), elbowL: J(5), elbowR: J(5), wristL: J(50), wristR: J(50) },
  },
  seatedFigure4Right: {
    orientation: "seated",
    joints: { hipR: J(10, 0, -45), kneeR: J(10), hipL: J(85) },
  },
  seatedFigure4Left: {
    orientation: "seated",
    joints: { hipL: J(10, 0, 45), kneeL: J(10), hipR: J(85) },
  },
  seatedAnkleCircleA: { orientation: "seated", joints: { ankleL: J(15), ankleR: J(-15) } },
  seatedAnkleCircleB: { orientation: "seated", joints: { ankleL: J(-15), ankleR: J(15) } },
  standCalfStretchNeutral: { orientation: "standing" },
  standCalfStretchLean: {
    orientation: "standing",
    rootTiltX: 15,
    joints: { ankleL: J(15), hipL: J(10), hipR: J(10), shoulderL: J(40, 0, 10), shoulderR: J(40, 0, -10) },
  },
};
