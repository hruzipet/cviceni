import { useState } from "react";
import { useApp } from "../context";
import { makeT } from "../i18n";

const COLORS = ["#4f8cff", "#ff6b6b", "#51cf66", "#ffa94d", "#da77f2", "#20c997"];

export function ProfilePicker({ onClose }: { onClose?: () => void }) {
  const { profiles, setProfileId, createProfile, deleteProfile } = useApp();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [isChild, setIsChild] = useState(false);
  const t = makeT("cs");

  return (
    <div className={onClose ? "panel-overlay" : "fullpage"} onClick={onClose}>
      <div className="picker" onClick={(e) => e.stopPropagation()}>
        <h2>{t("pickProfile_title")}</h2>
        <div className="profile-grid">
          {profiles.map((p) => (
            <div key={p.id} className="profile-card" style={{ borderColor: p.color }}>
              <button
                className="profile-avatar"
                style={{ background: p.color }}
                onClick={() => {
                  setProfileId(p.id);
                  onClose?.();
                }}
              >
                {p.name.slice(0, 1).toUpperCase()}
              </button>
              <span>{p.name}</span>
              <button className="remove-x" title={t("pickProfile_delete")} onClick={() => window.confirm(t("pickProfile_confirm", { name: p.name })) && deleteProfile(p.id)}>
                ×
              </button>
            </div>
          ))}
          {!adding && (
            <button className="profile-card add" onClick={() => setAdding(true)}>
              <span className="profile-avatar ghost">+</span>
              <span>{t("pickProfile_add")}</span>
            </button>
          )}
        </div>

        {adding && (
          <form
            className="add-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!name.trim()) return;
              await createProfile(name, color, isChild);
              setName("");
              setAdding(false);
              onClose?.();
            }}
          >
            <input placeholder={t("pickProfile_name")} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            <div className="color-row">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`swatch ${c === color ? "selected" : ""}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
            <label className="child-check">
              <input type="checkbox" checked={isChild} onChange={(e) => setIsChild(e.target.checked)} />
              {t("pickProfile_child")}
            </label>
            <div className="panel-actions">
              <button className="btn" type="submit">
                {t("pickProfile_save")}
              </button>
              <button className="btn ghost" type="button" onClick={() => setAdding(false)}>
                {t("pickProfile_cancel")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
