import { MOTIONS } from "../body/exercises";
import { MUSCLE_NAMES, type Muscle } from "../body/muscles";
import type { makeT } from "../i18n";
import type { Locale } from "../types";
import { ExercisePicture } from "./ExercisePicture";

export function MuscleMap({ id, locale, t }: { id: string; locale: Locale; t: ReturnType<typeof makeT> }) {
  const motion = MOTIONS[id];
  if (!motion) return null;

  const legend = (muscles: Muscle[], kind: "primary" | "secondary", title: string) =>
    muscles.length > 0 && (
      <div>
        <h5>
          <i className={`dot ${kind}`} /> {title}
        </h5>
        <ul>
          {muscles.map((m) => (
            <li key={m}>{MUSCLE_NAMES[m][locale]}</li>
          ))}
        </ul>
      </div>
    );

  return (
    <div className="muscle-map">
      <div className="muscle-figures">
        {(["front", "back"] as const).map((side) => (
          <figure key={side}>
            <ExercisePicture id={id} kind={side} />
            <figcaption>{t(side === "front" ? "viewer_front" : "viewer_back")}</figcaption>
          </figure>
        ))}
      </div>
      <div className="muscle-legend">
        {legend(motion.primary, "primary", t("viewer_primary"))}
        {legend(motion.secondary, "secondary", t("viewer_secondary"))}
      </div>
    </div>
  );
}
