import { Illustration } from "../illustrations/Illustration";
import type { Exercise } from "../types";

export function ExerciseViewer({ exercise, playing }: { exercise: Exercise; playing: boolean }) {
  return (
    <div className="illustration-box">
      <Illustration exerciseId={exercise.id} playing={playing} />
    </div>
  );
}
