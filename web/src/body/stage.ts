/** A renderer with lights, floor and props that plays one exercise at a time. */
import {
  ACESFilmicToneMapping,
  Box3,
  BoxGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { ANATOMY, MOTIONS, variant, type Motion, type Variant } from "./exercises";
import { Figure, type BodyAsset } from "./figure";
import type { Muscle } from "./muscles";
import { mixPose, type Pose } from "./pose";

const smooth = (x: number) => x * x * x * (x * (6 * x - 15) + 10);

export function sample(motion: Motion, seconds: number): { pose: Pose; effort: number } {
  const { frames } = motion;
  const total = frames.reduce((sum, f) => sum + f.move + f.hold, 0);
  let t = ((seconds % total) + total) % total;
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    const previous = frames[(i + frames.length - 1) % frames.length];
    if (t < frame.move) {
      // circles flow through their key poses, everything else eases in and out
      const flowing = frame.hold === 0;
      const x = t / frame.move;
      const k = flowing ? x : smooth(x);
      return { pose: mixPose(previous.pose, frame.pose, k), effort: previous.effort + (frame.effort - previous.effort) * k };
    }
    t -= frame.move;
    if (t < frame.hold) return { pose: frame.pose, effort: frame.effort };
    t -= frame.hold;
  }
  return { pose: frames[0].pose, effort: frames[0].effort };
}

function box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, roughness = 0.75): Mesh {
  const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshStandardMaterial({ color, roughness }));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class Stage {
  readonly renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(26, 1, 0.1, 30);
  private figure: Figure;
  private props = new Group();
  private sun = new DirectionalLight("#fff3e6", 1.9);
  private motion: Motion | null = null;
  private target = new Vector3();
  private points: Vector3[] = [];
  /** true when the poses are taller than they are wide, so a portrait picture suits them */
  upright = false;
  /** extra rotation from dragging, degrees */
  orbit = 0;

  constructor(asset: BodyAsset, options: { preserve?: boolean } = {}) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: options.preserve ?? false });
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;

    this.figure = new Figure(asset);
    this.scene.add(new HemisphereLight("#f4f7ff", "#a08b7c", 1.85));
    this.sun.position.set(0.9, 4.2, 1.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.radius = 5;
    Object.assign(this.sun.shadow.camera, { left: -1.8, right: 1.8, top: 2.4, bottom: -1.2, near: 0.5, far: 8 });
    const rim = new DirectionalLight("#bcd2ff", 1.6);
    rim.position.set(-2.2, 2, -2);
    const floor = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.2 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(this.sun, rim, floor, this.props, this.figure.mesh);
  }

  /** Standing figure seen from the front or the back, showing every muscle the exercise works. */
  setAnatomy(id: string, back: boolean): boolean {
    const motion = MOTIONS[id];
    if (!motion) return false;
    return this.play({ ...motion, frames: [{ pose: ANATOMY, move: 1, hold: 1, effort: 1 }], view: [back ? 180 : 0, 0], prop: null, peak: 0 });
  }

  /** Standing figure with the given muscles lit, for choosing a body part. */
  setMuscleGroup(primary: Muscle[], back: boolean): boolean {
    return this.play({ frames: [{ pose: ANATOMY, move: 1, hold: 1, effort: 1 }], view: [back ? 180 : 0, 0], primary, secondary: [], peak: 0 });
  }

  setExercise(id: string, options: Variant = {}): boolean {
    const motion = MOTIONS[id];
    return motion ? this.play(variant(motion, options)) : false;
  }

  private play(motion: Motion): boolean {
    this.motion = motion;
    this.orbit = 0;
    this.figure.setMuscles(motion.primary, motion.secondary);
    this.buildProps(motion.prop);

    // frame the camera around every pose of the exercise
    const bounds = new Box3();
    this.points = [];
    for (const frame of motion.frames) {
      const solved = this.figure.solve(frame.pose);
      for (const [name, p] of solved.position) {
        if (name === "Root" || (motion.focus === "upper" && /^(thigh|calf|foot|ball)/.test(name))) continue;
        const margin = name === "head" ? 0.17 : 0.085;
        for (const dx of [-margin, margin]) {
          for (const dz of [-margin, margin]) {
            for (const dy of [-0.05, margin]) this.points.push(new Vector3(p.x + dx, Math.max(0, p.y + dy), p.z + dz));
          }
        }
      }
    }
    if (motion.prop === "chair") this.points.push(new Vector3(0, 0, -0.3), new Vector3(0, 0.98, -0.3));
    for (const p of this.points) bounds.expandByPoint(p);
    bounds.getCenter(this.target);
    const size = bounds.getSize(new Vector3());
    this.upright = size.y > Math.max(size.x, size.z) * 1.15;
    return true;
  }

  private buildProps(prop: Motion["prop"]) {
    for (const child of [...this.props.children] as Mesh[]) {
      child.geometry.dispose();
      (child.material as MeshStandardMaterial).dispose();
      this.props.remove(child);
    }
    if (prop === "mat") this.props.add(box(0.74, 0.012, 2.15, "#3f7fb5", 0, -0.004, 0, 0.95));
    if (prop === "sideMat") this.props.add(box(2.15, 0.012, 0.74, "#3f7fb5", 0, -0.004, 0.05, 0.95));
    if (prop === "rail") {
      // the back of a sturdy chair or a counter to hold on to
      this.props.add(box(0.72, 0.05, 0.06, "#39424f", 0, 1.05, 0.44));
      for (const x of [-0.33, 0.33]) this.props.add(box(0.04, 1.05, 0.04, "#a9b1bd", x, 0.52, 0.44, 0.35));
    }
    if (prop === "step") this.props.add(box(0.7, 0.2, 0.42, "#39424f", 0, 0.1, 0.36, 0.9));
    if (prop === "chair") {
      this.props.add(box(0.48, 0.05, 0.44, "#39424f", 0, 0.44, -0.09));
      this.props.add(box(0.46, 0.3, 0.04, "#39424f", 0, 0.8, -0.3));
      for (const x of [-0.2, 0.2]) {
        this.props.add(box(0.035, 0.44, 0.035, "#a9b1bd", x, 0.22, 0.09, 0.35));
        this.props.add(box(0.035, 0.94, 0.035, "#a9b1bd", x, 0.47, -0.3, 0.35));
      }
    }
    const wall = (mesh: Mesh) => {
      (mesh.material as MeshStandardMaterial).emissive.set("#5c6068");
      this.props.add(mesh);
    };
    if (prop === "wall") wall(box(1.9, 2.25, 0.05, "#ffffff", 0, 1.1, -0.19, 1));
    if (prop === "frontWall") wall(box(1.1, 1.9, 0.06, "#ffffff", 0, 0.95, 0.73, 1));
  }

  resize(width: number, height: number, pixelRatio: number) {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private aimCamera() {
    const [azimuth, elevation] = this.motion!.view;
    const a = ((azimuth + this.orbit) * Math.PI) / 180;
    const e = (elevation * Math.PI) / 180;
    const back = new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const right = new Vector3(Math.cos(a), 0, -Math.sin(a));
    const up = new Vector3().crossVectors(back, right);
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    let distance = 0.5;
    const offset = new Vector3();
    for (const p of this.points) {
      offset.subVectors(p, this.target);
      const need = Math.max(Math.abs(offset.dot(up)) / tan, Math.abs(offset.dot(right)) / (tan * this.camera.aspect));
      distance = Math.max(distance, need + offset.dot(back));
    }
    this.camera.position.copy(this.target).addScaledVector(back, distance * 1.04);
    this.camera.lookAt(this.target);
  }

  render(seconds: number) {
    if (!this.motion) return;
    const { pose, effort } = sample(this.motion, seconds);
    const solved = this.figure.solve(pose);
    const breath = Math.sin(seconds * 2.1) * 0.5 + 0.5;
    this.figure.apply(solved, effort * (0.85 + 0.15 * breath));
    this.aimCamera();
    this.renderer.render(this.scene, this.camera);
  }

  /** Time at which the still picture of the exercise is taken. */
  peakTime(): number {
    const { frames, peak } = this.motion!;
    let t = 0;
    for (let i = 0; i < peak; i++) t += frames[i].move + frames[i].hold;
    return t + frames[peak].move + frames[peak].hold / 2 - 1e-3;
  }
}
