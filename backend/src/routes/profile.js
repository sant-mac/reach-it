import { Router } from "express";
import { getDb } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { getUserHabitsWithStreaks } from "../utils/habitSummary.js";

const router = Router();

router.use(requireAuth);

router.get("/summary", async (req, res) => {
  const db = await getDb();
  const user = await db.get(
    "SELECT id, name, email, role, created_at AS createdAt FROM users WHERE id = ?",
    req.user.id
  );

  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  const habits = await getUserHabitsWithStreaks(db, req.user.id);
  const activeHabits = habits.filter((habit) => habit.active);
  const completedTodayCount = habits.filter((habit) => habit.completedToday).length;
  const totalCurrentStreak = habits.reduce((sum, habit) => sum + habit.currentStreak, 0);
  const totalBestStreak = habits.reduce((sum, habit) => sum + habit.bestStreak, 0);
  const topHabit = habits.reduce((best, habit) => {
    if (!best || habit.bestStreak > best.bestStreak) {
      return habit;
    }

    if (habit.bestStreak === best.bestStreak && habit.currentStreak > best.currentStreak) {
      return habit;
    }

    return best;
  }, null);

  return res.json({
    user,
    stats: {
      totalHabits: habits.length,
      activeHabits: activeHabits.length,
      completedTodayCount,
      totalCurrentStreak,
      totalBestStreak,
    },
    topHabit: topHabit
      ? {
          id: topHabit.id,
          title: topHabit.title,
          description: topHabit.description,
          currentStreak: topHabit.currentStreak,
          bestStreak: topHabit.bestStreak,
          completedToday: topHabit.completedToday,
        }
      : null,
    habits,
  });
});

export default router;
