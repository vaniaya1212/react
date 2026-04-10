export type WorkoutStatus = 'planned' | 'done' | 'missed';
export type RepeatMode = 'none' | 'daily' | 'weekly';

export type WorkoutType = 'Gym' | 'Run' | 'Yoga' | 'Home' | 'Cardio' | 'Stretching';

export type Workout = {
  id: string;
  title: string;
  type: WorkoutType;
  date: string;
  duration: number;
  notes: string;
  status: WorkoutStatus;
  repeat: RepeatMode;
  reminderMinutesBefore: number;
  notificationId?: string;
  createdAt: string;
  completedAt?: string;
};

export type AppSettings = {
  notificationsEnabled: boolean;
  defaultReminderMinutes: number;
};

export type WorkoutFormValues = {
  title: string;
  type: WorkoutType;
  date: string;
  duration: string;
  notes: string;
  repeat: RepeatMode;
  reminderMinutesBefore: string;
};
