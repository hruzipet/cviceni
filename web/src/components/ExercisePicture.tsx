import { useEffect, useRef, useState } from "react";
import { usePicture, type PictureKind } from "../body/pictures";

export function ExercisePicture({ id, kind, alt = "" }: { id: string; kind?: PictureKind; alt?: string }) {
  // pictures are rendered in the browser, so only those about to be seen are made
  const [near, setNear] = useState(false);
  const placeholder = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (near || !placeholder.current) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "400px" });
    observer.observe(placeholder.current);
    return () => observer.disconnect();
  }, [near]);

  const src = usePicture(id, kind, near);
  return src ? <img className="picture" src={src} alt={alt} draggable={false} /> : <span className="picture loading" ref={placeholder} />;
}
