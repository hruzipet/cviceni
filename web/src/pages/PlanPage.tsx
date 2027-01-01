import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { ExercisePicture } from "../components/ExercisePicture";
import { ProfilePicker } from "../components/ProfilePicker";
import { useApp } from "../context";
import { makeT } from "../i18n";
import type { Locale } from "../types";
import { dayIds, dayMinutes, daySteps } from "../workout";

/** Calendar date of another day of the running 30-day round. */
function dateOf(todayDate: string, offset: number): string {
  const date = new Date(`${todayDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function PlanPage() {
  const { profile, today, days, exercisesById, todayDate, completionsToday } = useApp();
  const [history, setHistory] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!profile || !today) return;
    api.getProgress(profile.id, { from: dateOf(todayDate, -today.dayOfCycle) }).then((rows) => {
      setHistory(new Set(rows.map((r) => `${r.date} ${r.exercise_id}`)));
    });
  }, [profile?.id, today, todayDate, completionsToday]);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);
  if (!today) return null;

  const weeks: (typeof days)[] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  return (
    <div className="page">
      <h1>{t("plan_title")}</h1>
      {weeks.map((week, wi) => (
        <section key={wi}>
          <h3 className="week-title">
            {t("plan_week", { n: wi + 1 })} <span className="muted">{t(`week_${(wi + 1) as 1 | 2 | 3 | 4 | 5}`)}</span>
          </h3>
          <div className="day-grid">
            {week.map((day) => {
              const ids = dayIds(day, profile.level);
              const isToday = day.dayOfCycle === today.dayOfCycle;
              const date = dateOf(todayDate, day.dayOfCycle - today.dayOfCycle);
              const done = day.dayOfCycle > today.dayOfCycle ? 0 : ids.filter((id) => history.has(`${date} ${id}`)).length;
              return (
                <Link
                  key={day.dayOfCycle}
                  to={`/day/${day.dayOfCycle + 1}`}
                  className={`day-card ${isToday ? "current" : ""} ${done === ids.length ? "done" : ""}`}
                >
                  <span className="day-card-head">
                    <strong>{t("day_title", { day: day.dayOfCycle + 1 })}</strong>
                    {isToday && <span className="badge">{t("day_today")}</span>}
                    {day.isRecoveryDay && <span className="badge calm">{t("day_recovery_short")}</span>}
                    {done === ids.length && <span className="day-tick">✓</span>}
                  </span>
                  <span className="day-card-pictures">
                    {ids.map((id) => (
                      <span key={id}>
                        <ExercisePicture id={id} alt={exercisesById[id]?.name[locale]} />
                      </span>
                    ))}
                  </span>
                  <span className="day-card-facts">
                    <span>{t("day_count", { count: ids.length })}</span>
                    <span>{t("day_minutes", { minutes: dayMinutes(daySteps(day, exercisesById, profile.level)) })}</span>
                  </span>
                  <span className="meter">
                    <i style={{ width: `${(done / ids.length) * 100}%` }} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
