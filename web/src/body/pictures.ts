/** Still pictures for lists and muscle maps, rendered one at a time by a single hidden renderer. */
import { useEffect, useState } from "react";
import { loadBody } from "./figure";
import { Stage } from "./stage";

export type PictureKind = "exercise" | "front" | "back";

const cache = new Map<string, Promise<string>>();
let stage: Promise<Stage> | null = null;
let queue: Promise<unknown> = Promise.resolve();

function picture(id: string, kind: PictureKind): Promise<string> {
  const key = `${kind}:${id}`;
  let result = cache.get(key);
  if (!result) {
    result = queue.then(async () => {
      stage ??= loadBody().then((asset) => new Stage(asset, { preserve: true }));
      const s = await stage;
      // yield so the page stays responsive while many pictures are queued
      await new Promise((done) => setTimeout(done, 0));
      const found = kind === "exercise" ? s.setExercise(id) : s.setAnatomy(id, kind === "back");
      if (!found) return "";
      if (kind === "exercise") s.resize(520, 416, 1);
      else s.resize(260, 460, 1);
      s.render(s.peakTime());
      return s.renderer.domElement.toDataURL("image/webp", 0.9);
    });
    queue = result.catch(() => undefined);
    cache.set(key, result);
  }
  return result;
}

export function usePicture(id: string, kind: PictureKind = "exercise"): string | null {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    setSrc(null);
    picture(id, kind).then(
      (url) => alive && setSrc(url),
      (error) => console.error("Exercise picture failed", error),
    );
    return () => {
      alive = false;
    };
  }, [id, kind]);
  return src;
}
