export function formatDateTime(dateString: string) {
  const date = new Date(dateString);

  return new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDayLabel(dateString: string) {
  const date = new Date(dateString);

  return new Intl.DateTimeFormat('uk-UA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function isSameDay(dateString: string, base = new Date()) {
  const date = new Date(dateString);

  return (
    date.getFullYear() === base.getFullYear() &&
    date.getMonth() === base.getMonth() &&
    date.getDate() === base.getDate()
  );
}

export function isFutureWorkout(dateString: string) {
  return new Date(dateString).getTime() >= Date.now();
}

export function getWeekStatsMinutes(dateStrings: string[], durations: number[]) {
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

  return dateStrings.reduce((sum, value, index) => {
    const timestamp = new Date(value).getTime();
    return timestamp >= weekAgo ? sum + durations[index] : sum;
  }, 0);
}
