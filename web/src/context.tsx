import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api } from "./api";
import type { Completion, DayPlan, Exercise, OrientationBase, Pose, Profile } from "./types";

interface AppState {
  profiles: Profile[];
  profile: Profile | null;
  setProfileId: (id: string | null) => void;
  createProfile: (name: string, color: string, isChild: boolean) => Promise<void>;
  updateProfile: (patch: Partial<Pick<Profile, "level" | "locale" | "name">>) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;

  exercises: Exercise[];
  exercisesById: Record<string, Exercise>;
  poses: Record<string, Pose>;
  orientationBase: Record<string, OrientationBase>;

  today: DayPlan | null;
  todayDate: string;
  completionsToday: Set<string>;
  streak: number;
  toggleDone: (exerciseId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

const PROFILE_KEY = "cviceni_profile_id";

export function AppProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [profileId, setProfileIdState] = useState<string | null>(() => localStorage.getItem(PROFILE_KEY));
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [poses, setPoses] = useState<Record<string, Pose>>({});
  const [orientationBase, setOrientationBase] = useState<Record<string, OrientationBase>>({});
  const [today, setToday] = useState<DayPlan | null>(null);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [streak, setStreak] = useState(0);
  const todayDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const setProfileId = useCallback((id: string | null) => {
    setProfileIdState(id);
    if (id) localStorage.setItem(PROFILE_KEY, id);
    else localStorage.removeItem(PROFILE_KEY);
  }, []);

  const loadStaticContent = useCallback(async () => {
    const [ex, poseData, plan] = await Promise.all([api.listExercises(), api.getPoses(), api.getToday()]);
    setExercises(ex);
    setPoses(poseData.poses);
    setOrientationBase(poseData.orientationBase);
    setToday(plan);
  }, []);

  const loadProfiles = useCallback(async () => {
    const list = await api.listProfiles();
    setProfiles(list);
    if (profileId && !list.some((p) => p.id === profileId)) setProfileId(null);
  }, [profileId, setProfileId]);

  const loadProgress = useCallback(async () => {
    if (!profileId) {
      setCompletions([]);
      setStreak(0);
      return;
    }
    const [done, s] = await Promise.all([api.getProgress(profileId, { date: todayDate }), api.getStreak(profileId)]);
    setCompletions(done);
    setStreak(s.streak);
  }, [profileId, todayDate]);

  useEffect(() => {
    loadStaticContent();
    loadProfiles();
  }, []);

  useEffect(() => {
    loadProgress();
  }, [profileId]);

  const profile = profiles.find((p) => p.id === profileId) ?? null;

  const toggleDone = useCallback(
    async (exerciseId: string) => {
      if (!profileId) return;
      const isDone = completions.some((c) => c.exercise_id === exerciseId);
      if (isDone) await api.uncomplete(profileId, exerciseId);
      else await api.complete(profileId, exerciseId);
      await loadProgress();
    },
    [profileId, completions, loadProgress],
  );

  const value: AppState = {
    profiles,
    profile,
    setProfileId,
    createProfile: async (name, color, isChild) => {
      const p = await api.createProfile(name, color, isChild);
      await loadProfiles();
      setProfileId(p.id);
    },
    updateProfile: async (patch) => {
      if (!profileId) return;
      await api.updateProfile(profileId, patch);
      await loadProfiles();
    },
    deleteProfile: async (id) => {
      await api.deleteProfile(id);
      if (id === profileId) setProfileId(null);
      await loadProfiles();
    },
    exercises,
    exercisesById: useMemo(() => Object.fromEntries(exercises.map((e) => [e.id, e])), [exercises]),
    poses,
    orientationBase,
    today,
    todayDate,
    completionsToday: useMemo(() => new Set(completions.map((c) => c.exercise_id)), [completions]),
    streak,
    toggleDone,
    refresh: async () => {
      await Promise.all([loadStaticContent(), loadProfiles(), loadProgress()]);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
