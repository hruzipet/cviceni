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
    <article className={`card ${done ? "done" : ""}`}>
      <button className="card-body" onClick={onOpen}>
        <span className="card-picture">
          <ExercisePicture id={exercise.id} kind="card" />
          {order && <span className="card-order">{order}</span>}
          {done && <span className="card-check">✓</span>}
        </span>
        <span className="card-text">
          <span className="card-title">{exercise.name[locale]}</span>
          <span className="card-reps">{repsLine(step(exercise, level), t)}</span>
          <span className="card-steps">
            {exercise.cues[locale].map((cue, i) => (
              <span key={i}>{cue}</span>
            ))}
          </span>
          <span className="tags">
            {bodyParts(exercise.id).map((part) => (
              <span key={part} className={`tag part-${part}`}>
                {t(`part_${part}`)}
              </span>
            ))}
          </span>
        </span>
      </button>
    </article>
  );
}
