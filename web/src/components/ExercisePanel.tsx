import { useState } from "react";
import { ExerciseViewer } from "./ExerciseViewer";
import type { Exercise, Level, Locale, OrientationBase, Pose, Profile } from "../types";
import { makeT } from "../i18n";

function levelLine(ex: Exercise, level: Level, t: ReturnType<typeof makeT>): string {
  const p = ex.levels[level];
  const parts: string[] = [];
  if (p.reps) parts.push(t("viewer_reps", { count: p.reps }));
  if (p.holdSec) parts.push(t("viewer_hold", { sec: p.holdSec }));
  return parts.join(" · ");
}

export function ExercisePanel({
  exercise,
  poses,
  orientationBase,
  profile,
  done,
  onToggleDone,
  onClose,
}: {
  exercise: Exercise;
  poses: Record<string, Pose>;
  orientationBase: Record<string, OrientationBase>;
  profile: Profile;
  done: boolean;
  onToggleDone: () => void;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(true);
  const locale = profile.locale as Locale;
  const t = makeT(locale);

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-viewer">
          <ExerciseViewer exercise={exercise} poses={poses} orientationBase={orientationBase} playing={playing} />
          <button className="btn ghost play-toggle" onClick={() => setPlaying((p) => !p)}>
            {playing ? t("viewer_pause") : t("viewer_play")}
          </button>
        </div>
        <div className="panel-info">
          <h2>{exercise.name[locale]}</h2>
          <p className="muted">{levelLine(exercise, profile.level, t)}</p>

          <h4>{t("viewer_muscles")}</h4>
          <p>{exercise.muscles[locale]}</p>

          <h4>{t("viewer_howTo")}</h4>
          <ol>
            {exercise.cues[locale].map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ol>

          {exercise.safetyNote && (
            <p className="safety">
              ⚠ {t("viewer_safety")}: {exercise.safetyNote[locale]}
            </p>
          )}

          <div className="panel-actions">
            <button className="btn" onClick={onToggleDone}>
              {done ? `✓ ${t("today_done")}` : t("today_markDone")}
            </button>
            <button className="btn ghost" onClick={onClose}>
              {t("viewer_close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
