import { Router } from "express";
import { db } from "../db.js";

export const progressRouter = Router();

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

progressRouter.get("/:profileId", (req, res) => {
  const { date, from } = req.query;
  let rows;
  if (date) {
    rows = db.prepare("SELECT exercise_id, date FROM completions WHERE profile_id = ? AND date = ?").all(req.params.profileId, String(date));
  } else if (from) {
    rows = db.prepare("SELECT exercise_id, date FROM completions WHERE profile_id = ? AND date >= ?").all(req.params.profileId, String(from));
  } else {
    rows = db.prepare("SELECT exercise_id, date FROM completions WHERE profile_id = ? ORDER BY date DESC LIMIT 400").all(req.params.profileId);
  }
  res.json(rows);
});

progressRouter.post("/:profileId", (req, res) => {
  const { exerciseId, date } = req.body ?? {};
  if (typeof exerciseId !== "string" || !exerciseId) {
    res.status(400).json({ error: "exerciseId is required" });
    return;
  }
  db.prepare("INSERT OR IGNORE INTO completions (profile_id, exercise_id, date) VALUES (?, ?, ?)").run(
    req.params.profileId,
    exerciseId,
    typeof date === "string" && date ? date : todayStr(),
  );
  res.status(201).json({ ok: true });
});

progressRouter.delete("/:profileId/:exerciseId", (req, res) => {
  const date = typeof req.query.date === "string" ? req.query.date : todayStr();
  db.prepare("DELETE FROM completions WHERE profile_id = ? AND exercise_id = ? AND date = ?").run(req.params.profileId, req.params.exerciseId, date);
  res.status(204).end();
});

/** Current daily streak (consecutive days with at least one completed exercise), looking back from today. */
progressRouter.get("/:profileId/streak", (req, res) => {
  const rows = db
    .prepare("SELECT DISTINCT date FROM completions WHERE profile_id = ? ORDER BY date DESC")
    .all(req.params.profileId) as { date: string }[];
  const days = new Set(rows.map((r) => r.date));
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (!days.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  res.json({ streak });
});
