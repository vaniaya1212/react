import { RepeatMode, WorkoutStatus, WorkoutType } from '../types/workout';

export function getStatusLabel(status: WorkoutStatus) {
  const labels: Record<WorkoutStatus, string> = {
    planned: 'Заплановано',
    done: 'Виконано',
    missed: 'Пропущено',
  };

  return labels[status];
}

export function getRepeatLabel(repeat: RepeatMode) {
  const labels: Record<RepeatMode, string> = {
    none: 'Одноразово',
    daily: 'Щодня',
    weekly: 'Щотижня',
  };

  return labels[repeat];
}

export function getWorkoutTypeLabel(type: WorkoutType) {
  const labels: Record<WorkoutType, string> = {
    Gym: 'Зал',
    Run: 'Біг',
    Yoga: 'Йога',
    Home: 'Дім',
    Cardio: 'Кардіо',
    Stretching: 'Розтяжка',
  };

  return labels[type];
}
