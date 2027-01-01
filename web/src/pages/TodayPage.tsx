import { useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";
import { ExercisePanel } from "../components/ExercisePanel";
import { ProfilePicker } from "../components/ProfilePicker";
import { Illustration } from "../illustrations/Illustration";
import type { Exercise, Locale } from "../types";

function ExerciseRow({ ex, locale, done, onOpen }: { ex: Exercise; locale: Locale; done: boolean; onOpen: () => void }) {
  return (
    <li className={`ex-row ${done ? "done" : ""}`} onClick={onOpen}>
      <span className="ex-row-thumb">
        <Illustration exerciseId={ex.id} playing={false} />
      </span>
      <span className="ex-name">{ex.name[locale]}</span>
      <span className="ex-check">{done ? "✓" : ""}</span>
    </li>
  );
}

export function TodayPage() {
  const { profile, today, exercisesById, completionsToday, toggleDone } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);

  if (!today) return null;

  const mainIds = [...today.taichi, ...today.strength];
  const allMainDone = mainIds.every((id) => completionsToday.has(id));
  const openEx = openId ? exercisesById[openId] : null;

  return (
    <div className="page">
      <h1>{t("today_title")}</h1>
      <p className="muted">{t("today_dayOf", { day: today.dayOfCycle + 1, total: today.cycleLength })}</p>
      {today.isRecoveryDay && <p className="banner">{t("today_recovery")}</p>}
      {allMainDone && <p className="banner success">{t("today_allDone")}</p>}

      <h3>{t("today_taichi")}</h3>
      <ul className="ex-list">
        {today.taichi.map((id) => (
          <ExerciseRow key={id} ex={exercisesById[id]} locale={locale} done={completionsToday.has(id)} onOpen={() => setOpenId(id)} />
        ))}
      </ul>

      <h3>{t("today_strength")}</h3>
      <ul className="ex-list">
        {today.strength.map((id) => (
          <ExerciseRow key={id} ex={exercisesById[id]} locale={locale} done={completionsToday.has(id)} onOpen={() => setOpenId(id)} />
        ))}
      </ul>

      <h3>{t("today_desk")}</h3>
      <ul className="ex-list">
        {today.deskAlwaysAvailable.map((id) => (
          <ExerciseRow key={id} ex={exercisesById[id]} locale={locale} done={completionsToday.has(id)} onOpen={() => setOpenId(id)} />
        ))}
      </ul>

      {openEx && (
        <ExercisePanel
          exercise={openEx}
          profile={profile}
          done={completionsToday.has(openEx.id)}
          onToggleDone={() => toggleDone(openEx.id)}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
