import { useState, useSyncExternalStore } from "react";
import type { makeT } from "../i18n";
import { musicStore, setMusic, TRACKS } from "../music";

export function MusicButton({ t }: { t: ReturnType<typeof makeT> }) {
  const music = useSyncExternalStore(musicStore.subscribe, musicStore.get);
  const [open, setOpen] = useState(false);

  return (
    <div className="music">
      <button className={`music-toggle ${music.on ? "on" : ""}`} onClick={() => setOpen((o) => !o)} title={t("music_title")} aria-label={t("music_title")}>
        ♫
      </button>
      {open && (
        <>
          <div className="music-backdrop" onClick={() => setOpen(false)} />
          <div className="music-menu">
            <strong>{t("music_title")}</strong>
            <button className={!music.on ? "active" : ""} onClick={() => setMusic({ on: false })}>
              {t("music_off")}
            </button>
            {TRACKS.map((track) => (
              <button key={track} className={music.on && music.track === track ? "active" : ""} onClick={() => setMusic({ on: true, track })}>
                {t(`music_${track}`)}
              </button>
            ))}
            <label>
              {t("music_volume")}
              <input type="range" min={0} max={1} step={0.05} value={music.volume} onChange={(e) => setMusic({ volume: Number(e.target.value) })} />
            </label>
          </div>
        </>
      )}
    </div>
  );
}
