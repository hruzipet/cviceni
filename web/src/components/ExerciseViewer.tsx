import { useEffect, useRef, useState } from "react";
import { loadBody } from "../body/figure";
import { Stage } from "../body/stage";
import type { Exercise } from "../types";

let shared: Promise<Stage> | null = null;
const viewerStage = () => (shared ??= loadBody().then((asset) => new Stage(asset)));

export function ExerciseViewer({ exercise, playing, failed }: { exercise: Exercise; playing: boolean; failed: string }) {
  const host = useRef<HTMLDivElement>(null);
  const playingRef = useRef(playing);
  const [error, setError] = useState(false);
  playingRef.current = playing;

  useEffect(() => {
    let frame = 0;
    let cleanup = () => {};
    let alive = true;

    viewerStage().then(
      (stage) => {
        const box = host.current;
        if (!alive || !box) return;
        const canvas = stage.renderer.domElement;
        stage.setExercise(exercise.id);
        box.append(canvas);

        const fit = () => stage.resize(box.clientWidth, box.clientHeight, Math.min(window.devicePixelRatio, 2));
        const observer = new ResizeObserver(fit);
        observer.observe(box);
        fit();

        let dragX: number | null = null;
        const down = (e: PointerEvent) => {
          dragX = e.clientX;
          canvas.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
          if (dragX === null) return;
          stage.orbit -= (e.clientX - dragX) * 0.6;
          dragX = e.clientX;
        };
        const up = () => (dragX = null);
        canvas.addEventListener("pointerdown", down);
        canvas.addEventListener("pointermove", move);
        canvas.addEventListener("pointerup", up);
        canvas.addEventListener("pointercancel", up);

        let clock = 0;
        let last = performance.now();
        const tick = (now: number) => {
          if (playingRef.current) clock += Math.min(0.1, (now - last) / 1000);
          last = now;
          stage.render(clock);
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        cleanup = () => {
          observer.disconnect();
          canvas.removeEventListener("pointerdown", down);
          canvas.removeEventListener("pointermove", move);
          canvas.removeEventListener("pointerup", up);
          canvas.removeEventListener("pointercancel", up);
          canvas.remove();
        };
      },
      (e) => {
        console.error("3D viewer failed", e);
        setError(true);
      },
    );

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      cleanup();
    };
  }, [exercise.id]);

  return (
    <div className="viewer-box" ref={host}>
      {error && <p>{failed}</p>}
    </div>
  );
}
