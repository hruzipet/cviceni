import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ExercisePanel } from "../components/ExercisePanel";
import { ExercisePicture } from "../components/ExercisePicture";
import { ProfilePicker } from "../components/ProfilePicker";
import { WorkoutPlayer } from "../components/WorkoutPlayer";
import { useApp } from "../context";
import { makeT } from "../i18n";
import type { Locale } from "../types";
import { dayMinutes, daySteps, repsLine, step, type Step } from "../workout";

const SECTIONS = [
  ["taichi", "today_taichi"],
  ["strength", "today_strength"],
  ["desk", "today_desk"],
] as const;

export function DayPage() {
  const { profile, today, days, exercisesById, completionsToday, toggleDone } = useApp();
  const params = useParams();
  const [openId, setOpenId] = useState<string | null>(null);
  const [workout, setWorkout] = useState<Step[] | null>(null);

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
  const link = (i: number) => `/day/${((i + days.length) % days.length) + 1}`;

  return (
    <div className="page wide">
      <div className="day-nav">
        <Link to={link(index - 1)}>← {t("day_previous")}</Link>
        <Link to="/plan">{t("day_plan")}</Link>
        <Link to={link(index + 1)}>{t("day_next")} →</Link>
      </div>

      <header className="day-hero">
        <div>
          <h1>
            {t("day_title", { day: index + 1 })}
            {isToday && <span className="badge">{t("day_today")}</span>}
            {day.isRecoveryDay && <span className="badge calm">{t("day_recovery_short")}</span>}
          </h1>
          <p className="muted">
            {t("day_count", { count: ids.length })} · {t("day_minutes", { minutes: dayMinutes(steps) })} · {t(`level_${profile.level}`)}
          </p>
          <div className="meter">
            <i style={{ width: `${ids.length ? (done / ids.length) * 100 : 0}%` }} />
          </div>
          <p className="muted small">{t("progress_today", { done, total: ids.length })}</p>
        </div>
        <button className="btn big" onClick={() => setWorkout(steps)}>
          ▶ {t("day_start")}
        </button>
      </header>

      {SECTIONS.map(([key, title]) => (
        <section key={key}>
          <h3>{t(title)}</h3>
          <div className="poster-grid">
            {day[key].map((id) => {
              const ex = exercisesById[id];
              if (!ex) return null;
              return (
                <button key={id} className={`poster-card ${completionsToday.has(id) ? "done" : ""}`} onClick={() => setOpenId(id)}>
                  <span className="poster-thumb">
                    <ExercisePicture id={id} />
                    <span className="poster-order">{ids.indexOf(id) + 1}</span>
                    {completionsToday.has(id) && <span className="poster-check">✓</span>}
                  </span>
                  <span className="poster-title">{ex.name[locale]}</span>
                  <span className="poster-reps">{repsLine(step(ex, profile.level), t)}</span>
                </button>
              );
            })}
          </div>
        </section>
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
