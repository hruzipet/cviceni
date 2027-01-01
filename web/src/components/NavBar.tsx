import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";
import { ProfilePicker } from "./ProfilePicker";
import { MusicButton } from "./MusicButton";
import type { Level, Locale } from "../types";

export function NavBar() {
  const { profile, updateProfile } = useApp();
  const [switching, setSwitching] = useState(false);
  const locale = (profile?.locale ?? "cs") as Locale;
  const t = makeT(locale);

  return (
    <header className="navbar">
      <div className="brand">{t("appName")}</div>
      <nav>
        <NavLink to="/" end>
          {t("nav_today")}
        </NavLink>
        <NavLink to="/plan">{t("nav_plan")}</NavLink>
        <NavLink to="/library">{t("nav_library")}</NavLink>
        <NavLink to="/progress">{t("nav_progress")}</NavLink>
      </nav>
      <div className="nav-profile">
        <MusicButton t={t} />
        {profile && (
          <>
            <select value={profile.level} onChange={(e) => updateProfile({ level: e.target.value as Level })}>
              <option value="beginner">{t("level_beginner")}</option>
              <option value="intermediate">{t("level_intermediate")}</option>
              <option value="advanced">{t("level_advanced")}</option>
            </select>
            <select value={profile.locale} onChange={(e) => updateProfile({ locale: e.target.value as Locale })}>
              <option value="en">EN</option>
              <option value="cs">CS</option>
            </select>
          </>
        )}
        <button
          className="profile-chip"
          style={{ background: profile?.color ?? "#555" }}
          onClick={() => setSwitching(true)}
          title={t("nav_profiles")}
        >
          {profile ? profile.name.slice(0, 1).toUpperCase() : "?"}
        </button>
      </div>
      {switching && <ProfilePicker onClose={() => setSwitching(false)} />}
    </header>
  );
}
