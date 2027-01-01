import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ExerciseCard } from "../components/ExerciseCard";
import { ExercisePanel } from "../components/ExercisePanel";
import { ExerciseViewer } from "../components/ExerciseViewer";
import { ProfilePicker } from "../components/ProfilePicker";
import { WorkoutPlayer } from "../components/WorkoutPlayer";
import { useApp } from "../context";
import { makeT } from "../i18n";
import type { Locale } from "../types";
import { useMedia } from "../useMedia";
import { dayIntense, dayMinutes, daySteps, type Step } from "../workout";

const SECTIONS = [
  ["taichi", "today_taichi"],
  ["strength", "today_strength"],
  ["intense", "today_intense"],
  ["desk", "today_desk"],
] as const;

export function DayPage() {
  const { profile, today, days, exercisesById, completionsToday, toggleDone } = useApp();
  const params = useParams();
  const [openId, setOpenId] = useState<string | null>(null);
  const [workout, setWorkout] = useState<Step[] | null>(null);
  const wide = useMedia("(min-width: 960px)");
  const still = useMedia("(prefers-reduced-motion: reduce)");

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);
  if (!today || days.length === 0) return null;

  const requested = Number(params.day);
  const index = requested >= 1 && requested <= days.length ? requested - 1 : today.dayOfCycle;
  const day = days[index];
  const isToday = index === today.dayOfCycle;
  const steps = daySteps(day, exercisesById, profile.level);
  const ids = [...new Set(steps.map((s) => s.exercise.id))];
  const done = ids.filter((id) => completionsToday.has(id)).length;
  const openEx = openId ? exercisesById[openId] : null;
  const preview = steps.find((s) => !completionsToday.has(s.exercise.id)) ?? steps[0];
  const link = (i: number) => `/day/${((i + days.length) % days.length) + 1}`;

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-text">
          <div className="day-nav">
            <Link to={link(index - 1)} aria-label={t("day_previous")}>
              ‹
            </Link>
            <h1>{t("day_title", { day: index + 1 })}</h1>
            <Link to={link(index + 1)} aria-label={t("day_next")}>
              ›
            </Link>
            {isToday && <span className="badge">{t("day_today")}</span>}
            {day.isRecoveryDay && <span className="badge">{t("day_recovery_short")}</span>}
          </div>
          <dl className="facts">
            <div>
              <dt>{t("day_exercises")}</dt>
              <dd>{ids.length}</dd>
            </div>
            <div>
              <dt>{t("day_minutes_label")}</dt>
              <dd>{dayMinutes(steps)}</dd>
            </div>
          </dl>
          <div className="meter">
            <i style={{ width: `${ids.length ? (done / ids.length) * 100 : 0}%` }} />
          </div>
          <p>{t("progress_today", { done, total: ids.length })}</p>
          <div className="hero-actions">
            <button className="btn big" onClick={() => setWorkout(steps)}>
              ▶ {t("day_start")}
            </button>
            <Link className="btn ghost" to="/plan">
              {t("day_plan")}
            </Link>
          </div>
        </div>
        {/* the viewer shares one canvas, so the preview steps aside while a dialog uses it */}
        {wide && preview && (
          <figure className="hero-figure">
            {!openEx && !workout && (
              <ExerciseViewer exercise={preview.exercise} playing={!still} hold={preview.hold} failed={t("viewer_failed")} />
            )}
            <figcaption>{preview.exercise.name[locale]}</figcaption>
          </figure>
        )}
      </header>

      {SECTIONS.map(([key, title]) => (
        (key !== "intense" || !day.isRecoveryDay) && (
        <section key={key}>
          <h2>{t(title)}</h2>
          <div className="card-grid">
            {(key === "intense" ? dayIntense(day, profile.level) : day[key]).map((id) => {
              const ex = exercisesById[id];
              if (!ex) return null;
              return (
                <ExerciseCard
                  key={id}
                  exercise={ex}
                  level={profile.level}
                  locale={locale}
                  t={t}
                  done={completionsToday.has(id)}
                  order={ids.indexOf(id) + 1}
                  onOpen={() => setOpenId(id)}
                />
              );
            })}
          </div>
        </section>
        )
      ))}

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
