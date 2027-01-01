import { useState } from "react";
import { BODY_PARTS, bodyParts, type BodyPart } from "../bodyParts";
import { ExerciseCard } from "../components/ExerciseCard";
import { ExercisePanel } from "../components/ExercisePanel";
import { ProfilePicker } from "../components/ProfilePicker";
import { WorkoutPlayer } from "../components/WorkoutPlayer";
import { useApp } from "../context";
import { makeT } from "../i18n";
import type { Category, Exercise, Locale } from "../types";
import { dayMinutes, stepsFor, type Step } from "../workout";

const CATEGORIES: [Category, "today_taichi" | "today_strength" | "library_power" | "library_cardio" | "library_physio" | "today_desk"][] = [
  ["taichi", "today_taichi"],
  ["strength", "today_strength"],
  ["power", "library_power"],
  ["cardio", "library_cardio"],
  ["desk", "today_desk"],
  ["physio", "library_physio"],
];

export function LibraryPage() {
  const { profile, exercises, completionsToday, toggleDone } = useApp();
  const [grouping, setGrouping] = useState<"body" | "type">("body");
  const [selected, setSelected] = useState<BodyPart | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [workout, setWorkout] = useState<Step[] | null>(null);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);
  const openEx = exercises.find((e) => e.id === openId) ?? null;

  const inPart = (part: BodyPart) => exercises.filter((e) => bodyParts(e.id).includes(part));
  const sections: { key: string; title: string; list: Exercise[]; part?: BodyPart }[] =
    grouping === "type"
      ? CATEGORIES.map(([category, title]) => ({ key: category, title: t(title), list: exercises.filter((e) => e.category === category) }))
      : BODY_PARTS.filter((part) => !selected || part === selected).map((part) => ({ key: part, title: t(`part_${part}`), list: inPart(part), part }));

  return (
    <div className="page">
      <h1>{t("library_title")}</h1>

      <div className="segmented">
        {(["body", "type"] as const).map((g) => (
          <button key={g} className={grouping === g ? "active" : ""} onClick={() => setGrouping(g)}>
            {t(g === "body" ? "library_by_body" : "library_by_type")}
          </button>
        ))}
      </div>

      {grouping === "body" && (
        <div className="chips">
          <button className={!selected ? "active" : ""} onClick={() => setSelected(null)}>
            {t("library_all")}
          </button>
          {BODY_PARTS.map((part) => (
            <button key={part} className={selected === part ? "active" : ""} onClick={() => setSelected(part)}>
              <i className={`tag-dot part-${part}`} />
              {t(`part_${part}`)} <span className="muted">{inPart(part).length}</span>
            </button>
          ))}
        </div>
      )}

      {sections.map(({ key, title, list, part }) => {
        const steps = part ? stepsFor(list.map((e) => e.id), Object.fromEntries(list.map((e) => [e.id, e])), profile.level) : [];
        return (
          <section key={key}>
            <div className="section-head">
              <h3>{title}</h3>
              {part && steps.length > 0 && (
                <button className="btn" onClick={() => setWorkout(steps)}>
                  ▶ {t("library_train", { minutes: dayMinutes(steps) })}
                </button>
              )}
            </div>
            <div className="card-grid">
              {list.map((ex) => (
                <ExerciseCard
                  key={ex.id}
                  exercise={ex}
                  level={profile.level}
                  locale={locale}
                  t={t}
                  done={completionsToday.has(ex.id)}
                  onOpen={() => setOpenId(ex.id)}
                />
              ))}
            </div>
          </section>
        );
      })}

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
