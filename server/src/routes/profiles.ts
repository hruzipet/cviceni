import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";

export const profilesRouter = Router();

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

profilesRouter.get("/", (_req, res) => {
  const profiles = db.prepare("SELECT * FROM profiles ORDER BY created_at ASC").all();
  res.json(profiles);
});

profilesRouter.post("/", (req, res) => {
  const { name, color, isChild } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const id = randomUUID();
  db.prepare("INSERT INTO profiles (id, name, color, is_child) VALUES (?, ?, ?, ?)").run(
    id,
    name.trim().slice(0, 40),
    typeof color === "string" && HEX_COLOR.test(color) ? color : "#4f8cff",
    isChild ? 1 : 0,
  );
  res.status(201).json(db.prepare("SELECT * FROM profiles WHERE id = ?").get(id));
});

profilesRouter.patch("/:id", (req, res) => {
  const { level, locale, name } = req.body ?? {};
  const existing = db.prepare("SELECT * FROM profiles WHERE id = ?").get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "not found" });
    return;
  }
  if (level && !["beginner", "intermediate", "advanced"].includes(level)) {
    res.status(400).json({ error: "invalid level" });
    return;
  }
  if (locale && !["en", "cs"].includes(locale)) {
    res.status(400).json({ error: "invalid locale" });
    return;
  }
  db.prepare("UPDATE profiles SET level = COALESCE(?, level), locale = COALESCE(?, locale), name = COALESCE(?, name) WHERE id = ?").run(
    level ?? null,
    locale ?? null,
    typeof name === "string" && name.trim() ? name.trim().slice(0, 40) : null,
    req.params.id,
  );
  res.json(db.prepare("SELECT * FROM profiles WHERE id = ?").get(req.params.id));
});

profilesRouter.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM profiles WHERE id = ?").run(req.params.id);
  res.status(204).end();
});
