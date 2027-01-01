import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";
import { ProfilePicker } from "./ProfilePicker";
import { MusicButton } from "./MusicButton";
import type { Level, Locale } from "../types";

const LINKS = [
  ["/", "nav_today", "☀"],
  ["/build", "nav_build", "✚"],
  ["/plan", "nav_plan", "▦"],
  ["/library", "nav_library", "☰"],
  ["/progress", "nav_progress", "✓"],
] as const;

export function NavBar() {
  const { profile, updateProfile } = useApp();
  const [switching, setSwitching] = useState(false);
  const locale = (profile?.locale ?? "cs") as Locale;
  const t = makeT(locale);

  return (
    <header className="shell">
      <div className="brand">{t("appName")}</div>
      <nav className="main-nav">
        {LINKS.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === "/"}>
            <span aria-hidden="true">{icon}</span>
            {t(label)}
          </NavLink>
        ))}
      </nav>
      <div className="controls">
        <MusicButton t={t} />
        {profile && (
          <>
            <select aria-label={t("nav_level")} value={profile.level} onChange={(e) => updateProfile({ level: e.target.value as Level })}>
              <option value="beginner">{t("level_beginner")}</option>
              <option value="intermediate">{t("level_intermediate")}</option>
              <option value="advanced">{t("level_advanced")}</option>
            </select>
            <select aria-label={t("nav_language")} value={profile.locale} onChange={(e) => updateProfile({ locale: e.target.value as Locale })}>
              <option value="en">EN</option>
              <option value="cs">CS</option>
            </select>
          </>
        )}
        <button className="profile-chip" style={{ background: profile?.color ?? "#555" }} onClick={() => setSwitching(true)} title={t("nav_profiles")}>
          {profile ? profile.name.slice(0, 1).toUpperCase() : "?"}
        </button>
      </div>
      {switching && <ProfilePicker onClose={() => setSwitching(false)} />}
    </header>
  );
}
