import { Router } from "express";
import { getDb } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/users", async (_req, res) => {
  const db = await getDb();
  const users = await db.all(
    "SELECT id, name, email, role, created_at AS createdAt FROM users ORDER BY created_at DESC"
  );

  return res.json(users);
});

router.get("/users/:id/habits", async (req, res) => {
  const db = await getDb();
  const user = await db.get("SELECT id, name, email FROM users WHERE id = ?", req.params.id);

  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  const habits = await db.all(
    `
      SELECT
        h.id,
        h.title,
        h.description,
        h.active,
        h.created_at AS createdAt,
        COUNT(he.id) AS totalEntries
      FROM habits h
      LEFT JOIN habit_entries he ON he.habit_id = h.id AND he.completed = 1
      WHERE h.user_id = ?
      GROUP BY h.id
      ORDER BY h.created_at DESC
    `,
    req.params.id
  );

  return res.json({ user, habits });
});

export default router;
