import { Workout } from '../types/workout';
import { isSameDay } from './date';

export function getCompletedThisWeek(workouts: Workout[]) {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

  return workouts.filter((item) => {
    if (item.status !== 'done') {
      return false;
    }

    const completedAt = new Date(item.completedAt ?? item.date).getTime();
    return completedAt >= weekAgo;
  });
}

export function getCompletionRate(workouts: Workout[]) {
  const finished = workouts.filter((item) => item.status !== 'planned');
  if (finished.length === 0) {
    return 0;
  }

  const done = finished.filter((item) => item.status === 'done').length;
  return Math.round((done / finished.length) * 100);
}

export function getTodayMinutes(workouts: Workout[]) {
  return workouts
    .filter((item) => item.status === 'planned' && isSameDay(item.date))
    .reduce((sum, item) => sum + item.duration, 0);
}

export function getCurrentStreak(workouts: Workout[]) {
  const completedDays = Array.from(
    new Set(
      workouts
        .filter((item) => item.status === 'done')
        .map((item) => new Date(item.completedAt ?? item.date).toISOString().slice(0, 10)),
    ),
  ).sort((a, b) => (a > b ? -1 : 1));

  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!completedDays.includes(key)) {
      break;
    }

    streak += 1;
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
  }

  return streak;
}

export function getUpcomingReminder(workouts: Workout[]) {
  const candidates = workouts
    .filter((item) => item.status === 'planned')
    .map((item) => ({
      workout: item,
      reminderAt: new Date(item.date).getTime() - item.reminderMinutesBefore * 60 * 1000,
    }))
    .filter((item) => item.reminderAt > Date.now())
    .sort((a, b) => a.reminderAt - b.reminderAt);

  return candidates[0];
}
