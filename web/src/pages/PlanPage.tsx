import { useEffect, useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";
import { api } from "../api";
import { ProfilePicker } from "../components/ProfilePicker";
import type { DayPlan, Locale } from "../types";

export function PlanPage() {
  const { profile, exercisesById, today } = useApp();
  const [days, setDays] = useState<Omit<DayPlan, "deskAlwaysAvailable" | "cycleLength">[]>([]);

  useEffect(() => {
    api.getCycle().then((r) => setDays(r.days));
  }, []);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);

  const weeks: (typeof days)[] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  return (
    <div className="page">
      <h1>{t("plan_title")}</h1>
      {weeks.map((week, wi) => (
        <div key={wi} className="plan-week">
          <h3>{t("plan_week", { n: wi + 1 })}</h3>
          <div className="plan-days">
            {week.map((d) => (
              <div key={d.dayOfCycle} className={`plan-day ${d.dayOfCycle === today?.dayOfCycle ? "current" : ""} ${d.isRecoveryDay ? "recovery" : ""}`}>
                <div className="plan-day-num">{d.dayOfCycle + 1}</div>
                {d.isRecoveryDay ? (
                  <div className="muted small">{t("plan_recovery")}</div>
                ) : (
                  <>
                    <div className="small">{d.taichi.map((id) => exercisesById[id]?.name[locale]).join(", ")}</div>
                    <div className="small muted">{d.strength.map((id) => exercisesById[id]?.name[locale]).join(", ")}</div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
