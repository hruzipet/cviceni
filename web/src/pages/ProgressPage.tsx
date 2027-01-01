import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { ExercisePicture } from "../components/ExercisePicture";
import { ProfilePicker } from "../components/ProfilePicker";
import { useApp } from "../context";
import { localDate } from "../date";
import { makeT } from "../i18n";
import type { Locale } from "../types";

const DAYS = 30;

const daysAgo = (n: number) => {
  const date = new Date();
  date.setDate(date.getDate() - n);
  return date;
};

export function ProgressPage() {
  const { profile, exercisesById, completionsToday, streak } = useApp();
  const [counts, setCounts] = useState<Map<string, number>>(new Map());

  useEffect(() => {
    if (!profile) return;
    api.getProgress(profile.id, { from: localDate(daysAgo(DAYS - 1)) }).then((rows) => {
      const next = new Map<string, number>();
      for (const row of rows) next.set(row.date, (next.get(row.date) ?? 0) + 1);
      setCounts(next);
    });
  }, [profile?.id, completionsToday]);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);
  const done = [...completionsToday].filter((id) => exercisesById[id]);

  return (
    <div className="page">
      <h1>{t("progress_title")}</h1>
      <p className="streak">{streak > 0 ? t("progress_streak", { days: streak }) : t("progress_streak_zero")}</p>

      <h2>{t("progress_history")}</h2>
      <div className="history">
        {Array.from({ length: DAYS }, (_, i) => {
          const date = daysAgo(DAYS - 1 - i);
          const count = counts.get(localDate(date)) ?? 0;
          return (
            <div key={i} className={`history-day level-${count === 0 ? 0 : count < 4 ? 1 : count < 8 ? 2 : 3}`}>
              <span>{date.getDate()}.</span>
              {count > 0 && <strong>{count}</strong>}
            </div>
          );
        })}
      </div>

      <h2>{t("progress_done_today")}</h2>
      {done.length === 0 ? (
        <p>
          <Link to="/">{t("progress_nothing")}</Link>
        </p>
      ) : (
        <ul className="done-list">
          {done.map((id) => (
            <li key={id}>
              <span className="done-picture">
                <ExercisePicture id={id} />
              </span>
              {exercisesById[id].name[locale]}
            </li>
          ))}
        </ul>
      )}

      <p className="muted">{t("weightLoss_note")}</p>
    </div>
  );
}
