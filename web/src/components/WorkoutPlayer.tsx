import { useCallback, useEffect, useState } from "react";
import { useApp } from "../context";
import type { makeT } from "../i18n";
import type { Locale } from "../types";
import type { Step } from "../workout";
import { ExercisePicture } from "./ExercisePicture";
import { ExerciseViewer } from "./ExerciseViewer";
import { MusicButton } from "./MusicButton";

const REST_SECONDS = 10;

/** Keeps the phone screen on while a workout is running. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let closed = false;
    const request = async () => {
      if (closed || document.visibilityState !== "visible") return;
      // refused on low battery; the workout works without it
      lock = (await navigator.wakeLock?.request("screen").catch(() => null)) ?? null;
      if (closed) lock?.release();
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release();
    };
  }, []);
}

export function WorkoutPlayer({ steps, locale, t, onClose }: { steps: Step[]; locale: Locale; t: ReturnType<typeof makeT>; onClose: () => void }) {
  const { markDone } = useApp();
  const [index, setIndex] = useState(0);
  const [rest, setRest] = useState(REST_SECONDS);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  useWakeLock();

  const current = steps[index];
  const resting = rest > 0;

  const goTo = useCallback((next: number, pause: number) => {
    setIndex(next);
    setElapsed(0);
    setRest(pause);
    setPlaying(true);
  }, []);

  const finishStep = useCallback(() => {
    const id = current.exercise.id;
    const next = steps[index + 1];
    // a two-sided exercise counts only after its second side
    if (next?.exercise.id !== id) {
      markDone(id);
      setCompleted((done) => new Set(done).add(id));
    }
    goTo(index + 1, next?.mirrored ? 5 : REST_SECONDS);
  }, [current, steps, index, markDone, goTo]);

  useEffect(() => {
    if (!current || !resting || !playing) return;
    const timer = setTimeout(() => setRest((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [current, resting, rest, playing]);

  useEffect(() => {
    if (current && !resting && elapsed >= current.seconds) finishStep();
  }, [current, resting, elapsed, finishStep]);

  // a tenth of a second is enough for the counters
  const tick = useCallback((seconds: number) => setElapsed(Math.floor(seconds * 10) / 10), []);

  if (!current) {
    return (
      <div className="player">
        <div className="player-finish">
          <div className="player-trophy">✓</div>
          <h2>{t("player_finished")}</h2>
          <p>{t("player_summary", { count: completed.size })}</p>
          <button className="btn big" onClick={onClose}>
            {t("viewer_close")}
          </button>
        </div>
      </div>
    );
  }

  const name = current.exercise.name[locale];
  const ids = [...new Set(steps.map((s) => s.exercise.id))];
  const repsDone = current.reps ? Math.min(current.reps, Math.floor(elapsed / current.loop) + 1) : 0;

  return (
    <div className="player">
      <div className="player-top">
        <div className="player-bar">
          {steps.map((_, i) => (
            <i key={i} className={i < index ? "past" : i === index ? "now" : ""} />
          ))}
        </div>
        <div className="player-head">
          <span className="muted">{t("player_of", { current: ids.indexOf(current.exercise.id) + 1, total: ids.length })}</span>
          <h2>{name}</h2>
          <MusicButton t={t} />
          <button className="btn ghost" onClick={onClose}>
            {t("player_quit")}
          </button>
        </div>
      </div>

      <div className="player-stage">
        {resting ? (
          <div className="player-rest">
            <p>{t(current.mirrored ? "player_switch" : "player_ready")}</p>
            <div className="player-picture">
              <ExercisePicture id={current.exercise.id} />
            </div>
            <div className="player-count">{rest}</div>
            <button className="btn" onClick={() => setRest(0)}>
              {t("player_start_now")}
            </button>
          </div>
        ) : (
          <ExerciseViewer
            exercise={current.exercise}
            playing={playing}
            hold={current.hold}
            mirrored={current.mirrored}
            onTick={tick}
            failed={t("viewer_failed")}
          />
        )}
      </div>

      <div className="player-bottom">
        <div className="player-status">
          <div>
            <strong>{current.reps ? `${resting ? 0 : repsDone} / ${current.reps}` : Math.max(0, Math.ceil(current.seconds - elapsed))}</strong>
            <span className="muted">{t(current.reps ? "player_reps" : "player_seconds")}</span>
          </div>
          <p>{current.exercise.cues[locale].join(" · ")}</p>
        </div>
        <div className="player-actions">
          <button className="btn ghost" disabled={index === 0} onClick={() => goTo(index - 1, REST_SECONDS)}>
            {t("player_back")}
          </button>
          <button className="btn ghost" onClick={() => setPlaying((p) => !p)}>
            {t(playing ? "viewer_pause" : "viewer_play")}
          </button>
          <button className="btn ghost" onClick={() => goTo(index + 1, REST_SECONDS)}>
            {t("player_skip")}
          </button>
          <button className="btn" onClick={finishStep}>
            {t("player_done")}
          </button>
        </div>
      </div>
    </div>
  );
}
