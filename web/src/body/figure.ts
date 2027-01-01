/** Loads the human mesh once and turns it into a skinned, muscle-highlighting figure. */
import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Color,
  MeshStandardMaterial,
  Quaternion,
  Skeleton as ThreeSkeleton,
  SkinnedMesh,
  Vector3,
} from "three";
import { MAX_BLOBS, muscleBlobs, type Muscle } from "./muscles";
import { Skeleton, type BoneInfo, type Pose, type Solved } from "./pose";

export interface BodyAsset {
  geometry: BufferGeometry;
  bones: BoneInfo[];
  eyes: Vector3;
}

let asset: Promise<BodyAsset> | null = null;

export function loadBody(): Promise<BodyAsset> {
  asset ??= (async () => {
    const [meta, data] = await Promise.all([
      fetch("/model/body.json?v=1").then((r) => r.json()),
      fetch("/model/body.bin?v=1").then((r) => r.arrayBuffer()),
    ]);
    const n: number = meta.vertexCount;
    let offset = 0;
    const take = <T>(ctor: new (b: ArrayBuffer) => T, bytes: number): T => {
      const view = new ctor(data.slice(offset, offset + bytes));
      offset += bytes;
      return view;
    };
    const position = take(Float32Array, n * 12);
    const index = take(Uint16Array, meta.indexCount * 2);
    const skinIndex = take(Uint8Array, n * 4);
    const skinWeight = take(Uint8Array, n * 4);
    const part = take(Uint8Array, n);

    const bones: BoneInfo[] = meta.bones;
    const regionOf = bones.map((b) => {
      const side = b.name.endsWith("_l") ? 0 : 1;
      if (/^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)/.test(b.name)) return side ? 4 : 2;
      if (/^(thigh|calf|foot|ball)/.test(b.name)) return side ? 16 : 8;
      return 1;
    });
    // per-vertex share of torso, left/right arm and left/right leg, so regions blend smoothly
    const regionA = new Float32Array(n * 3);
    const regionB = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 4; k++) {
        const share = skinWeight[i * 4 + k] / 255;
        const slot = [1, 2, 4, 8, 16].indexOf(regionOf[skinIndex[i * 4 + k]]);
        if (slot < 3) regionA[i * 3 + slot] += share;
        else regionB[i * 2 + slot - 3] += share;
      }
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setAttribute("skinIndex", new BufferAttribute(skinIndex, 4));
    geometry.setAttribute("skinWeight", new BufferAttribute(skinWeight, 4, true));
    geometry.setAttribute("regionA", new BufferAttribute(regionA, 3));
    geometry.setAttribute("regionB", new BufferAttribute(regionB, 2));
    geometry.setAttribute("part", new BufferAttribute(new Float32Array(part), 1));
    geometry.setIndex(new BufferAttribute(index, 1));
    geometry.computeVertexNormals();

    const eyes = new Vector3();
    let count = 0;
    for (let i = 0; i < n; i++) {
      if (part[i] === 1 && position[i * 3] > 0) {
        eyes.add(new Vector3(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]));
        count++;
      }
    }
    eyes.divideScalar(count);
    return { geometry, bones, eyes };
  })();
  return asset;
}

const VERTEX_HEAD = /* glsl */ `
  attribute vec3 regionA;
  attribute vec2 regionB;
  attribute float part;
  varying vec3 vBind;
  varying vec3 vBindNormal;
  varying vec3 vRegionA;
  varying vec2 vRegionB;
  varying float vPart;
`;

const FRAGMENT_HEAD = /* glsl */ `
  #define MAX_BLOBS ${MAX_BLOBS}
  varying vec3 vBind;
  varying vec3 vBindNormal;
  varying vec3 vRegionA;
  varying vec2 vRegionB;
  varying float vPart;
  uniform vec3 uCenter[MAX_BLOBS];
  uniform vec3 uAlong[MAX_BLOBS];
  uniform vec3 uFacing[MAX_BLOBS];
  uniform vec3 uRadii[MAX_BLOBS];
  uniform float uRegion[MAX_BLOBS];
  uniform float uLevel[MAX_BLOBS];
  uniform float uSegmented[MAX_BLOBS];
  uniform int uCount;
  uniform float uEffort;
  uniform vec3 uEyes;

  float muscleGlow;
  vec3 muscleTint;

  void muscles(inout vec3 color) {
    float best = 0.0;
    float level = 0.0;
    float fibre = 0.0;
    for (int i = 0; i < MAX_BLOBS; i++) {
      if (i >= uCount) break;
      int mask = int(uRegion[i] + 0.5);
      float share = float(mask & 1) * vRegionA.x + float((mask >> 1) & 1) * vRegionA.y + float((mask >> 2) & 1) * vRegionA.z
        + float((mask >> 3) & 1) * vRegionB.x + float((mask >> 4) & 1) * vRegionB.y;
      if (share < 0.05) continue;
      vec3 u = uAlong[i];
      vec3 f = uFacing[i];
      float directed = dot(f, f);
      vec3 w = directed > 0.1 ? normalize(f - u * dot(f, u)) : normalize(cross(u, vec3(0.31, 0.11, 0.94)));
      vec3 s = cross(u, w);
      vec3 d = vBind - uCenter[i];
      vec3 local = vec3(dot(d, u), dot(d, s), dot(d, w)) / uRadii[i];
      vec3 q = abs(local);
      float inside = 1.0 - smoothstep(0.78, 1.08, pow(q.x * q.x * q.x + q.y * q.y * q.y + q.z * q.z * q.z, 1.0 / 3.0));
      if (uSegmented[i] > 0.5) {
        float line = min(min(abs(vBind.y - 1.172), abs(vBind.y - 1.105)), abs(vBind.y - 1.038));
        inside *= (0.35 + 0.65 * smoothstep(0.003, 0.011, line)) * (0.35 + 0.65 * smoothstep(0.003, 0.012, abs(vBind.x)));
      }
      if (directed > 0.1) inside *= smoothstep(-0.15, 0.4, dot(normalize(vBindNormal), f));
      float strength = inside * uLevel[i] * smoothstep(0.25, 0.75, share);
      if (strength > best) {
        best = strength;
        level = uLevel[i];
        fibre = sin(dot(d, s) * 520.0 + sin(dot(d, u) * 40.0) * 1.5);
      }
    }
    muscleGlow = 0.0;
    if (best > 0.0) {
      float main = step(0.8, level);
      muscleTint = mix(vec3(0.92, 0.23, 0.008), vec3(0.6, 0.012, 0.01), main);
      float amount = clamp(best / level, 0.0, 1.0) * (0.72 + 0.28 * uEffort);
      vec3 striped = muscleTint * (1.0 + 0.11 * fibre);
      color = mix(color, striped, amount);
      muscleGlow = amount * uEffort * mix(0.08, 0.2, main);
    }
  }
`;

const FRAGMENT_COLOR = /* glsl */ `
  {
    vec3 color = diffuseColor.rgb;
    float arm = vRegionA.y + vRegionA.z;
    float torsoOrLeg = step(arm, 0.5);
    float waist = 1.012 - 0.02 * smoothstep(-0.05, 0.12, vBind.z);
    bool shorts = torsoOrLeg > 0.5 && vBind.y < waist && vBind.y > 0.635;
    if (shorts) color = vec3(0.018, 0.026, 0.055);
    if (torsoOrLeg > 0.5 && vBind.y < waist + 0.004 && vBind.y > waist - 0.028) color = vec3(0.006, 0.008, 0.018);

    float front = smoothstep(-0.04, 0.1, vBind.z);
    float hairline = uEyes.y + mix(-0.065, 0.058, front) + 0.003 * sin(vBind.x * 310.0);
    bool ear = abs(vBind.x) > 0.064 && vBind.y < uEyes.y + 0.025 && vBind.z > -0.04;
    bool hair = vBind.y > hairline && arm < 0.5 && !ear;
    if (hair) color = vec3(0.045, 0.022, 0.012) * (1.0 + 0.5 * sin(vBind.x * 900.0 + vBind.z * 500.0));

    vec2 brow = vec2(abs(vBind.x) - uEyes.x, vBind.y - uEyes.y - 0.021 + 6.0 * pow(abs(vBind.x) - uEyes.x, 2.0));
    if (vPart < 0.5 && vBind.z > uEyes.z && length(brow / vec2(0.026, 0.0045)) < 1.0) color = vec3(0.07, 0.035, 0.018);
    vec2 lips = vec2(vBind.x, vBind.y - uEyes.y + 0.071);
    if (vBind.z > uEyes.z - 0.005 && arm < 0.5 && length(lips / vec2(0.026, 0.01)) < 1.0) color = mix(color, vec3(0.36, 0.1, 0.08), 0.6);
    if (vPart > 0.5) {
      vec3 eye = vec3(sign(vBind.x) * uEyes.x, uEyes.y, uEyes.z);
      float aim = normalize(vBind - eye).z;
      color = aim > 0.93 ? vec3(0.035, 0.018, 0.012) : vec3(0.55, 0.52, 0.5);
    }

    muscleGlow = 0.0;
    if (!hair && vPart < 0.5) muscles(color);
    diffuseColor.rgb = color;
  }
`;

export class Figure {
  readonly mesh: SkinnedMesh;
  private bones = new Map<string, Bone>();
  private skeleton: Skeleton;
  private uniforms = {
    uCenter: { value: Array.from({ length: MAX_BLOBS }, () => new Vector3()) },
    uAlong: { value: Array.from({ length: MAX_BLOBS }, () => new Vector3()) },
    uFacing: { value: Array.from({ length: MAX_BLOBS }, () => new Vector3()) },
    uRadii: { value: Array.from({ length: MAX_BLOBS }, () => new Vector3()) },
    uRegion: { value: new Array<number>(MAX_BLOBS).fill(0) },
    uLevel: { value: new Array<number>(MAX_BLOBS).fill(0) },
    uSegmented: { value: new Array<number>(MAX_BLOBS).fill(0) },
    uCount: { value: 0 },
    uEffort: { value: 1 },
    uEyes: { value: new Vector3() },
  };

  constructor(private asset: BodyAsset) {
    this.skeleton = new Skeleton(asset.bones);
    this.uniforms.uEyes.value.copy(asset.eyes);
    const material = new MeshStandardMaterial({ color: new Color("#c98e6c"), roughness: 0.52, metalness: 0 });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = VERTEX_HEAD + shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvBind = position; vBindNormal = normal; vRegionA = regionA; vRegionB = regionB; vPart = part;",
      );
      shader.fragmentShader = FRAGMENT_HEAD + shader.fragmentShader
        .replace("#include <color_fragment>", "#include <color_fragment>\n" + FRAGMENT_COLOR)
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += muscleTint * muscleGlow;");
    };

    this.mesh = new SkinnedMesh(asset.geometry, material);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;

    const ordered: Bone[] = [];
    for (const info of asset.bones) {
      const bone = new Bone();
      bone.name = info.name;
      const parent = asset.bones.find((b) => b.name === info.parent);
      bone.position.set(...info.head);
      if (parent) {
        bone.position.sub(new Vector3(...parent.head));
        this.bones.get(parent.name)!.add(bone);
      } else {
        this.mesh.add(bone);
      }
      this.bones.set(info.name, bone);
      ordered.push(bone);
    }
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new ThreeSkeleton(ordered));
  }

  setMuscles(primary: Muscle[], secondary: Muscle[]) {
    let i = 0;
    for (const [list, level] of [[primary, 1], [secondary, 0.7]] as const) {
      for (const muscle of list) {
        for (const blob of muscleBlobs(muscle, this.asset.bones)) {
          if (i >= MAX_BLOBS) break;
          this.uniforms.uCenter.value[i].copy(blob.center);
          this.uniforms.uAlong.value[i].copy(blob.along);
          this.uniforms.uFacing.value[i].copy(blob.facing);
          this.uniforms.uRadii.value[i].set(...blob.radii);
          this.uniforms.uRegion.value[i] = blob.region;
          this.uniforms.uLevel.value[i] = level;
          this.uniforms.uSegmented.value[i] = blob.segmented ? 1 : 0;
          i++;
        }
      }
    }
    this.uniforms.uCount.value = i;
  }

  solve(pose: Pose): Solved {
    return this.skeleton.solve(pose);
  }

  apply(solved: Solved, effort: number) {
    const inverse = new Quaternion();
    for (const info of this.asset.bones) {
      const world = solved.rotation.get(info.name);
      if (!world) continue;
      const bone = this.bones.get(info.name)!;
      const parent = solved.rotation.get(info.parent);
      bone.quaternion.copy(parent ? inverse.copy(parent).invert().multiply(world) : world);
    }
    const pelvis = this.asset.bones.find((b) => b.name === "pelvis")!;
    const root = this.asset.bones.find((b) => b.name === pelvis.parent)!;
    this.bones.get("pelvis")!.position.copy(solved.position.get("pelvis")!).sub(new Vector3(...root.head));
    this.uniforms.uEffort.value = effort;
  }
}
