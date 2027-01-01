import { usePicture, type PictureKind } from "../body/pictures";

export function ExercisePicture({ id, kind, alt = "" }: { id: string; kind?: PictureKind; alt?: string }) {
  const src = usePicture(id, kind);
  return src ? <img className="picture" src={src} alt={alt} draggable={false} /> : <span className="picture loading" />;
}
