import { diffInDays, getTodayDate } from "./date.js";

export function calculateStreaks(entries) {
  const completedEntries = entries
    .filter((entry) => entry.completed)
    .map((entry) => entry.date)
    .sort((a, b) => b.localeCompare(a));

  if (completedEntries.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  let bestStreak = 1;
  let runningBest = 1;

  for (let index = 1; index < completedEntries.length; index += 1) {
    const diff = diffInDays(completedEntries[index - 1], completedEntries[index]);

    if (diff === 1) {
      runningBest += 1;
      bestStreak = Math.max(bestStreak, runningBest);
    } else if (diff > 1) {
      runningBest = 1;
    }
  }

  const today = getTodayDate();
  const latest = completedEntries[0];
  const latestGap = diffInDays(today, latest);

  if (latestGap > 1) {
    return { currentStreak: 0, bestStreak };
  }

  let currentStreak = 1;
  for (let index = 1; index < completedEntries.length; index += 1) {
    const diff = diffInDays(completedEntries[index - 1], completedEntries[index]);

    if (diff === 1) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  return { currentStreak, bestStreak };
}
