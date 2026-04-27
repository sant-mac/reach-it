export function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function diffInDays(dateA, dateB) {
  const a = new Date(`${dateA}T00:00:00Z`);
  const b = new Date(`${dateB}T00:00:00Z`);
  const msPerDay = 24 * 60 * 60 * 1000;

  return Math.round((a - b) / msPerDay);
}
