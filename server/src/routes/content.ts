import { Router } from "express";
import { EXERCISES, EXERCISES_BY_ID } from "../content/exercises.js";
import { POSES, ORIENTATION_BASE } from "../content/poses.js";
import { getDayPlan, dayOfCycleForDate, CYCLE_LENGTH } from "../content/plan.js";
import { DESK_IDS } from "../content/exercises.js";

export const contentRouter = Router();

contentRouter.get("/exercises", (_req, res) => {
  res.json(EXERCISES);
});

contentRouter.get("/exercises/:id", (req, res) => {
  const ex = EXERCISES_BY_ID[req.params.id];
  if (!ex) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.json(ex);
});

contentRouter.get("/poses", (_req, res) => {
  res.json({ orientationBase: ORIENTATION_BASE, poses: POSES });
});

contentRouter.get("/plan/today", (req, res) => {
  const dayOfCycle = req.query.date ? dayOfCycleForDate(new Date(String(req.query.date))) : dayOfCycleForDate(new Date());
  res.json({ ...getDayPlan(dayOfCycle), deskAlwaysAvailable: DESK_IDS, cycleLength: CYCLE_LENGTH });
});

contentRouter.get("/plan/cycle", (_req, res) => {
  const days = Array.from({ length: CYCLE_LENGTH }, (_, i) => getDayPlan(i));
  res.json({ days, deskAlwaysAvailable: DESK_IDS });
});
