import { Router } from "express";
import { getDb } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { calculateStreaks } from "../utils/streak.js";
import { getTodayDate } from "../utils/date.js";
import { enrichHabit, getUserHabitsWithStreaks } from "../utils/habitSummary.js";

const router = Router();

router.use(requireAuth);

function normalizeHabitTitle(title) {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}

async function getOwnedHabit(db, habitId, userId) {
  return db.get("SELECT * FROM habits WHERE id = ? AND user_id = ?", [habitId, userId]);
}

async function findDuplicateHabitTitle(db, userId, title, excludedHabitId = null) {
  const habits = await db.all("SELECT id, title FROM habits WHERE user_id = ?", userId);
  const normalizedTitle = normalizeHabitTitle(title);

  return habits.find((habit) => {
    if (excludedHabitId && Number(habit.id) === Number(excludedHabitId)) {
      return false;
    }

    return normalizeHabitTitle(habit.title) === normalizedTitle;
  });
}

router.get("/", async (req, res) => {
  const db = await getDb();
  return res.json(await getUserHabitsWithStreaks(db, req.user.id));
});

router.post("/", async (req, res) => {
  const { title, description = "" } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: "El titulo es obligatorio" });
  }

  const db = await getDb();
  const duplicateHabit = await findDuplicateHabitTitle(db, req.user.id, title);

  if (duplicateHabit) {
    return res.status(400).json({ message: "Ya tienes un habito con ese titulo" });
  }

  const result = await db.run(
    "INSERT INTO habits (user_id, title, description) VALUES (?, ?, ?)",
    [req.user.id, title.trim(), description.trim()]
  );

  const habit = await db.get("SELECT * FROM habits WHERE id = ?", result.lastID);
  return res.status(201).json(await enrichHabit(db, habit));
});

router.put("/:id", async (req, res) => {
  const { title, description = "", active = true } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: "El titulo es obligatorio" });
  }

  const db = await getDb();
  const habit = await getOwnedHabit(db, req.params.id, req.user.id);

  if (!habit) {
    return res.status(404).json({ message: "Habito no encontrado" });
  }

  const duplicateHabit = await findDuplicateHabitTitle(db, req.user.id, title, req.params.id);

  if (duplicateHabit) {
    return res.status(409).json({ message: "Ya tienes un habito con ese titulo" });
  }

  await db.run(
    "UPDATE habits SET title = ?, description = ?, active = ? WHERE id = ?",
    [title.trim(), description.trim(), active ? 1 : 0, req.params.id]
  );

  const updated = await db.get("SELECT * FROM habits WHERE id = ?", req.params.id);
  return res.json(await enrichHabit(db, updated));
});

router.delete("/:id", async (req, res) => {
  const db = await getDb();
  const habit = await getOwnedHabit(db, req.params.id, req.user.id);

  if (!habit) {
    return res.status(404).json({ message: "Habito no encontrado" });
  }

  await db.run("DELETE FROM habits WHERE id = ?", req.params.id);
  return res.status(204).send();
});

router.post("/:id/check-in", async (req, res) => {
  const db = await getDb();
  const habit = await getOwnedHabit(db, req.params.id, req.user.id);

  if (!habit) {
    return res.status(404).json({ message: "Habito no encontrado" });
  }

  const date = req.body.date || getTodayDate();
  const completed = req.body.completed === false ? 0 : 1;

  await db.run(
    `
      INSERT INTO habit_entries (habit_id, date, completed)
      VALUES (?, ?, ?)
      ON CONFLICT(habit_id, date) DO UPDATE SET completed = excluded.completed
    `,
    [req.params.id, date, completed]
  );

  const updated = await db.get("SELECT * FROM habits WHERE id = ?", req.params.id);
  return res.json(await enrichHabit(db, updated));
});

router.get("/:id/streak", async (req, res) => {
  const db = await getDb();
  const habit = await getOwnedHabit(db, req.params.id, req.user.id);

  if (!habit) {
    return res.status(404).json({ message: "Habito no encontrado" });
  }

  const entries = await db.all(
    "SELECT date, completed FROM habit_entries WHERE habit_id = ? ORDER BY date DESC",
    req.params.id
  );

  return res.json(calculateStreaks(entries));
});

export default router;
