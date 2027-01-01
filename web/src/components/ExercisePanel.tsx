import { useState } from "react";
import { ExerciseViewer } from "./ExerciseViewer";
import type { Exercise, Locale, Profile } from "../types";
import { repsLine, step } from "../workout";
import { makeT } from "../i18n";
import { MuscleMap } from "./MuscleMap";

const PRO_SECTIONS = ["mistakes", "breathing", "progression", "frequency", "stop"] as const;

export function ExercisePanel({
  exercise,
  profile,
  done,
  onToggleDone,
  onClose,
}: {
  exercise: Exercise;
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
          <ExerciseViewer exercise={exercise} playing={playing} hold={exercise.levels[profile.level].holdSec} failed={t("viewer_failed")} />
          <span className="rotate-hint">↔ {t("viewer_rotate")}</span>
          <button className="btn ghost play-toggle" onClick={() => setPlaying((p) => !p)}>
            {playing ? t("viewer_pause") : t("viewer_play")}
          </button>
        </div>
        <div className="panel-info">
          <h2>{exercise.name[locale]}</h2>
          <p className="muted">{repsLine(step(exercise, profile.level), t)}</p>
          {exercise.pro?.goal && <p className="goal">{exercise.pro.goal[locale]}</p>}

          <h4>{t("viewer_muscles")}</h4>
          <p>{exercise.muscles[locale]}</p>
          <MuscleMap id={exercise.id} locale={locale} t={t} />

          <h4>{t("viewer_howTo")}</h4>
          <ol>
            {exercise.cues[locale].map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ol>

          {PRO_SECTIONS.map(
            (key) =>
              exercise.pro?.[key] && (
                <div key={key} className={`pro ${key}`}>
                  <h4>{t(`pro_${key}`)}</h4>
                  <p>{exercise.pro[key]![locale]}</p>
                </div>
              ),
          )}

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
