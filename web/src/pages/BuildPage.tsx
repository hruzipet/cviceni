import { useMemo, useState } from "react";
import { BODY_PARTS, type BodyPart } from "../bodyParts";
import { ExerciseCard } from "../components/ExerciseCard";
import { ExercisePanel } from "../components/ExercisePanel";
import { ExercisePicture } from "../components/ExercisePicture";
import { ProfilePicker } from "../components/ProfilePicker";
import { WorkoutPlayer } from "../components/WorkoutPlayer";
import { useApp } from "../context";
import { programIds, PROGRAMS, type Program } from "../programs";
import { makeT } from "../i18n";
import type { Locale } from "../types";
import { buildWorkout, dayMinutes, stepsFor, type Step, type Wish } from "../workout";

const KEY = "cviceni_wish";
const LENGTHS = [5, 10, 20, 30];

const savedWish = (): Wish => {
  const wish: Wish = { parts: [], minutes: 10, noFloor: false, variety: 0, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  return { ...wish, parts: wish.parts.filter((p) => BODY_PARTS.includes(p)) };
};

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

  const programCard = (program: Program) => {
          const programSteps = stepsFor(programIds(program, profile.level), exercisesById, profile.level);
          return (
            <article key={program.id} className="program">
              <span className="program-picture">
                <ExercisePicture id={program.cover} kind="card" />
              </span>
              <div className="program-text">
                <h3>{t(`program_${program.id}`)}</h3>
                <p>{t(`program_${program.id}_text`)}</p>
                <p className="program-facts">
                  <span>{t("day_count", { count: programIds(program, profile.level).length / program.rounds[profile.level] })}</span>
                  {program.rounds[profile.level] > 1 && <span>{t("program_rounds", { rounds: program.rounds[profile.level] })}</span>}
                  <span>{t("day_minutes", { minutes: dayMinutes(programSteps) })}</span>
                </p>
                <button className="btn" disabled={programSteps.length === 0} onClick={() => setWorkout(programSteps)}>
                  ▶ {t("day_start")}
                </button>
              </div>
            </article>
          );
  };

  return (
    <div className="page">
      <h1>{t("training_title")}</h1>
      <h2>{t("group_fitness")}</h2>
      <div className="programs">{PROGRAMS.filter((p) => !p.physio).map(programCard)}</div>
      <p className="safety">{t("training_safety")}</p>

      <h2>{t("group_physio")}</h2>
      <div className="programs">{PROGRAMS.filter((p) => p.physio).map(programCard)}</div>
      <aside className="rules">
        <h3>{t("rules_title")}</h3>
        <ul>
          <li>{t("rules_pain")}</li>
          <li>{t("rules_warmup")}</li>
          <li>{t("rules_doctor")}</li>
        </ul>
        <p>
          {t("rules_sources")}{" "}
          <a href="https://orthoinfo.aaos.org/en/recovery/knee-conditioning-program/" target="_blank" rel="noreferrer">AAOS Knee Conditioning Program</a>,{" "}
          <a href="https://www.nhs.uk/conditions/back-pain/" target="_blank" rel="noreferrer">NHS Back pain</a>
        </p>
      </aside>

      <h2>{t("build_title")}</h2>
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
