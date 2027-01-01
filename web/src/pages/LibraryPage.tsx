import { useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";
import { ExercisePanel } from "../components/ExercisePanel";
import { ProfilePicker } from "../components/ProfilePicker";
import { Illustration } from "../illustrations/Illustration";
import type { Category, Locale } from "../types";

const CATEGORY_KEY: Record<Category, "today_taichi" | "today_strength" | "today_desk"> = {
  taichi: "today_taichi",
  strength: "today_strength",
  desk: "today_desk",
};

export function LibraryPage() {
  const { profile, exercises, completionsToday, toggleDone } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!profile) return <ProfilePicker />;
  const locale = profile.locale as Locale;
  const t = makeT(locale);
  const openEx = exercises.find((e) => e.id === openId) ?? null;

  const byCategory: Record<Category, typeof exercises> = { taichi: [], strength: [], desk: [] };
  for (const ex of exercises) byCategory[ex.category].push(ex);

  return (
    <div className="page">
      <h1>{t("library_title")}</h1>
      {(Object.keys(byCategory) as Category[]).map((cat) => (
        <div key={cat}>
          <h3>{t(CATEGORY_KEY[cat])}</h3>
          <div className="poster-grid">
            {byCategory[cat].map((ex) => (
              <button key={ex.id} className={`poster-card ${completionsToday.has(ex.id) ? "done" : ""}`} onClick={() => setOpenId(ex.id)}>
                <span className="poster-thumb">
                  <Illustration exerciseId={ex.id} playing={false} />
                  {completionsToday.has(ex.id) && <span className="poster-check">✓</span>}
                </span>
                <span className="poster-title">{ex.name[locale]}</span>
                <span className="poster-caption">{ex.muscles[locale]}</span>
              </button>
            ))}
          </div>
        </div>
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
    </div>
  );
}
