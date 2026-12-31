import type { Completion, DayPlan, Exercise, Profile } from "./types";

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const api = {
  listProfiles: () => fetch("/api/profiles").then((r) => json<Profile[]>(r)),
  createProfile: (name: string, color: string, isChild: boolean) =>
    fetch("/api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color, isChild }),
    }).then((r) => json<Profile>(r)),
  updateProfile: (id: string, patch: Partial<Pick<Profile, "level" | "locale" | "name">>) =>
    fetch(`/api/profiles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).then((r) => json<Profile>(r)),
  deleteProfile: (id: string) => fetch(`/api/profiles/${id}`, { method: "DELETE" }),

  listExercises: () => fetch("/api/exercises").then((r) => json<Exercise[]>(r)),
  getExercise: (id: string) => fetch(`/api/exercises/${id}`).then((r) => json<Exercise>(r)),
  getPoses: () => fetch("/api/poses").then((r) => json<any>(r)),
  getToday: (date?: string) => fetch(`/api/plan/today${date ? `?date=${date}` : ""}`).then((r) => json<DayPlan>(r)),
  getCycle: () => fetch("/api/plan/cycle").then((r) => json<{ days: Omit<DayPlan, "deskAlwaysAvailable" | "cycleLength">[]; deskAlwaysAvailable: string[] }>(r)),

  getProgress: (profileId: string, params: { date?: string; from?: string } = {}) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return fetch(`/api/progress/${profileId}${qs ? `?${qs}` : ""}`).then((r) => json<Completion[]>(r));
  },
  getStreak: (profileId: string) => fetch(`/api/progress/${profileId}/streak`).then((r) => json<{ streak: number }>(r)),
  complete: (profileId: string, exerciseId: string, date?: string) =>
    fetch(`/api/progress/${profileId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId, date }),
    }),
  uncomplete: (profileId: string, exerciseId: string, date?: string) =>
    fetch(`/api/progress/${profileId}/${exerciseId}${date ? `?date=${date}` : ""}`, { method: "DELETE" }),
};
