import { useEffect, useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";
import { api } from "../api";
import { ProfilePicker } from "../components/ProfilePicker";
import type { Locale } from "../types";

export function ProgressPage() {
  const { profile, today, completionsToday, streak } = useApp();
  const [historyDays, setHistoryDays] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!profile) return;
    const from = new Date();
    from.setDate(from.getDate() - 13);
    api.getProgress(profile.id, { from: from.toISOString().slice(0, 10) }).then((rows) => {
      setHistoryDays(new Set(rows.map((r) => r.date)));
    });
  }, [profile?.id]);

  if (!profile || !today) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);

  const mainTotal = today.taichi.length + today.strength.length;
  const mainDone = [...today.taichi, ...today.strength].filter((id) => completionsToday.has(id)).length;

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d.toISOString().slice(0, 10);
  });

  return (
    <div className="page">
      <h1>{t("progress_title")}</h1>
      <p className="streak">{streak > 0 ? t("progress_streak", { days: streak }) : t("progress_streak_zero")}</p>
      <p className="muted">{t("progress_today", { done: mainDone, total: mainTotal })}</p>

      <div className="history-strip">
        {last14.map((d) => (
          <div key={d} className={`history-day ${historyDays.has(d) ? "hit" : ""}`} title={d} />
        ))}
      </div>

      <p className="muted small">{t("weightLoss_note")}</p>
    </div>
  );
}
