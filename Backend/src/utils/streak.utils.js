const DAY_MS = 24 * 60 * 60 * 1000;

function utcDay(date) {
  return Math.floor(new Date(date).getTime() / DAY_MS);
}

export function currentStreak(streak, now = new Date()) {
  if (!streak?.lastSolvedAt) return streak?.currentStreak ?? 0;
  return utcDay(now) - utcDay(streak.lastSolvedAt) <= 1
    ? streak.currentStreak
    : 0;
}

export function recordSolve(streak, now) {
  if (streak.lastSolvedAt && utcDay(streak.lastSolvedAt) === utcDay(now)) return;

  streak.currentStreak = streak.lastSolvedAt ? currentStreak(streak, now) + 1 : 1;
  streak.longestStreak = Math.max(streak.currentStreak, streak.longestStreak ?? 0);
  streak.lastSolvedAt = now;
}
