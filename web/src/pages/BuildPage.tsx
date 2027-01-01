import { useMemo, useState } from "react";
import { BODY_PARTS, type BodyPart } from "../bodyParts";
import { ExerciseCard } from "../components/ExerciseCard";
import { ExercisePanel } from "../components/ExercisePanel";
import { ExercisePicture } from "../components/ExercisePicture";
import { ProfilePicker } from "../components/ProfilePicker";
import { WorkoutPlayer } from "../components/WorkoutPlayer";
import { useApp } from "../context";
import { makeT } from "../i18n";
import type { Locale } from "../types";
import { buildWorkout, dayMinutes, stepsFor, type Step, type Wish } from "../workout";

const KEY = "cviceni_wish";
const LENGTHS = [5, 10, 20, 30];

const savedWish = (): Wish => ({ parts: [], minutes: 10, noFloor: false, variety: 0, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") });

export function BuildPage() {
  const { profile, exercises, exercisesById, completionsToday, toggleDone } = useApp();
  const [wish, setWish] = useState(savedWish);
  const [openId, setOpenId] = useState<string | null>(null);
  const [workout, setWorkout] = useState<Step[] | null>(null);
  const plan = useMemo(() => (profile && exercises.length ? buildWorkout(exercises, profile.level, wish) : []), [exercises, profile?.level, wish]);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);

  const change = (next: Partial<Wish>) => {
    const merged = { ...wish, ...next };
    localStorage.setItem(KEY, JSON.stringify(merged));
    setWish(merged);
  };
  const toggle = (part: BodyPart) => change({ parts: wish.parts.includes(part) ? wish.parts.filter((p) => p !== part) : [...wish.parts, part] });

  const steps = stepsFor(plan, exercisesById, profile.level);
  const ids = [...new Set(plan)];
  const openEx = openId ? exercisesById[openId] : null;

  return (
    <div className="page">
      <h1>{t("build_title")}</h1>
      <p className="muted">{t("build_hint")}</p>

      <div className="parts">
        {BODY_PARTS.map((part) => (
          <button key={part} className="part" aria-pressed={wish.parts.includes(part)} onClick={() => toggle(part)}>
            <span className="part-picture">
              <ExercisePicture id={part} kind="part" />
            </span>
            <span>{t(`part_${part}`)}</span>
          </button>
        ))}
      </div>

      <div className="options">
        <fieldset>
          <legend>{t("build_time")}</legend>
          <div className="segmented">
            {LENGTHS.map((minutes) => (
              <button key={minutes} aria-pressed={wish.minutes === minutes} onClick={() => change({ minutes })}>
                {t("build_minutes", { minutes })}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("build_place")}</legend>
          <div className="segmented">
            {[false, true].map((noFloor) => (
              <button key={String(noFloor)} aria-pressed={wish.noFloor === noFloor} onClick={() => change({ noFloor })}>
                {t(noFloor ? "build_nofloor" : "build_anywhere")}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="result-bar">
        <div>
          <h2>{t("build_result")}</h2>
          <p className="muted">
            {t("day_count", { count: ids.length })}, {t("day_minutes", { minutes: dayMinutes(steps) })}
          </p>
        </div>
        <button className="btn ghost" onClick={() => change({ variety: wish.variety + 1 })}>
          {t("build_shuffle")}
        </button>
        <button className="btn big" disabled={steps.length === 0} onClick={() => setWorkout(steps)}>
          ▶ {t("day_start")}
        </button>
      </div>
      {plan.length > ids.length && <p className="muted">{t("build_rounds")}</p>}
      {dayMinutes(steps) < wish.minutes * 0.75 && <p className="muted">{t("build_short")}</p>}

      <div className="card-grid">
        {ids.map((id, i) => (
          <ExerciseCard
            key={id}
            exercise={exercisesById[id]}
            level={profile.level}
            locale={locale}
            t={t}
            done={completionsToday.has(id)}
            order={i + 1}
            onOpen={() => setOpenId(id)}
          />
        ))}
      </div>

      {openEx && (
        <ExercisePanel
          exercise={openEx}
          profile={profile}
          done={completionsToday.has(openEx.id)}
          onToggleDone={() => toggleDone(openEx.id)}
          onClose={() => setOpenId(null)}
        />
      )}
      {workout && <WorkoutPlayer steps={workout} locale={locale} t={t} onClose={() => setWorkout(null)} />}
    </div>
  );
}
