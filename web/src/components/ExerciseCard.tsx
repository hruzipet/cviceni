import { bodyParts } from "../bodyParts";
import type { makeT } from "../i18n";
import type { Exercise, Level, Locale } from "../types";
import { repsLine, step } from "../workout";
import { ExercisePicture } from "./ExercisePicture";

export function ExerciseCard({
  exercise,
  level,
  locale,
  t,
  done,
  order,
  onOpen,
}: {
  exercise: Exercise;
  level: Level;
  locale: Locale;
  t: ReturnType<typeof makeT>;
  done: boolean;
  order?: number;
  onOpen: () => void;
}) {
  return (
    <button className={`poster-card ${done ? "done" : ""}`} onClick={onOpen}>
      <span className="poster-thumb">
        <ExercisePicture id={exercise.id} />
        {order && <span className="poster-order">{order}</span>}
        {done && <span className="poster-check">✓</span>}
      </span>
      <span className="poster-title">{exercise.name[locale]}</span>
      <span className="poster-reps">{repsLine(step(exercise, level), t)}</span>
      <span className="tags">
        {bodyParts(exercise.id).map((part) => (
          <span key={part} className={`tag ${part}`}>
            {t(`part_${part}`)}
          </span>
        ))}
      </span>
    </button>
  );
}
