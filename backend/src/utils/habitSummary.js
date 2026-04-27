import { getTodayDate } from "./date.js";
import { calculateStreaks } from "./streak.js";

export async function enrichHabit(db, habit) {
  const entries = await db.all(
    "SELECT date, completed FROM habit_entries WHERE habit_id = ? ORDER BY date DESC",
    habit.id
  );
  const streak = calculateStreaks(entries);
  const completedToday = entries.some((entry) => entry.date === getTodayDate() && entry.completed);

  return {
    id: habit.id,
    title: habit.title,
    description: habit.description,
    active: Boolean(habit.active),
    createdAt: habit.created_at,
    completedToday,
    ...streak,
  };
}

export async function getUserHabitsWithStreaks(db, userId) {
  const habits = await db.all(
    "SELECT * FROM habits WHERE user_id = ? ORDER BY created_at DESC",
    userId
  );

  return Promise.all(habits.map((habit) => enrichHabit(db, habit)));
}
