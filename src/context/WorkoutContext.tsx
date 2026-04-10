import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  cancelWorkoutNotification,
  configureNotifications,
  requestNotificationPermission,
  scheduleWorkoutNotification,
} from '../services/notificationService';
import { AppSettings, Workout, WorkoutFormValues } from '../types/workout';

const STORAGE_KEY = 'workout-tracker/data-v1';
const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  defaultReminderMinutes: 30,
};

type WorkoutContextValue = {
  workouts: Workout[];
  settings: AppSettings;
  isReady: boolean;
  addWorkout: (values: WorkoutFormValues) => Promise<void>;
  updateWorkout: (id: string, values: WorkoutFormValues) => Promise<void>;
  updateWorkoutStatus: (id: string, status: Workout['status']) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  getWorkoutById: (id: string) => Workout | undefined;
};

const WorkoutContext = createContext<WorkoutContextValue | undefined>(undefined);

function sortWorkouts(items: Workout[]) {
  return [...items].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

async function scheduleIfNeeded(workout: Workout, settings: AppSettings) {
  if (workout.status !== 'planned' || !settings.notificationsEnabled) {
    return undefined;
  }

  const allowed = await requestNotificationPermission();
  if (!allowed) {
    return undefined;
  }

  return scheduleWorkoutNotification(workout);
}

function toWorkout(values: WorkoutFormValues, settings: AppSettings, existing?: Workout): Workout {
  return {
    id: existing?.id ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: values.title.trim(),
    type: values.type,
    date: values.date,
    duration: Number(values.duration),
    notes: values.notes.trim(),
    status: existing?.status ?? 'planned',
    repeat: values.repeat,
    reminderMinutesBefore: Number(values.reminderMinutesBefore || settings.defaultReminderMinutes),
    notificationId: existing?.notificationId,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    completedAt: existing?.completedAt,
  };
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    void configureNotifications();
    void (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { workouts: Workout[]; settings: AppSettings };
        setWorkouts(parsed.workouts ?? []);
        setSettings(parsed.settings ?? DEFAULT_SETTINGS);
      }

      setIsReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    void AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        workouts,
        settings,
      }),
    );
  }, [isReady, settings, workouts]);

  const addWorkout = async (values: WorkoutFormValues) => {
    const workout = toWorkout(values, settings);
    workout.notificationId = await scheduleIfNeeded(workout, settings);

    setWorkouts((current) => sortWorkouts([...current, workout]));
  };

  const updateWorkout = async (id: string, values: WorkoutFormValues) => {
    const currentWorkout = workouts.find((item) => item.id === id);
    if (!currentWorkout) {
      return;
    }

    await cancelWorkoutNotification(currentWorkout.notificationId);
    const nextWorkout = toWorkout(values, settings, currentWorkout);
    nextWorkout.notificationId = await scheduleIfNeeded(nextWorkout, settings);

    setWorkouts((current) => sortWorkouts(current.map((item) => (item.id === id ? nextWorkout : item))));
  };

  const updateWorkoutStatus = async (id: string, status: Workout['status']) => {
    const currentWorkout = workouts.find((item) => item.id === id);
    if (!currentWorkout) {
      return;
    }

    await cancelWorkoutNotification(currentWorkout.notificationId);

    let notificationId: string | undefined;
    if (status === 'planned') {
      notificationId = await scheduleIfNeeded(
        {
          ...currentWorkout,
          status: 'planned',
          completedAt: undefined,
          notificationId: undefined,
        },
        settings,
      );
    }

    setWorkouts((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              notificationId,
              completedAt: status === 'done' ? new Date().toISOString() : undefined,
            }
          : item,
      ),
    );
  };

  const deleteWorkout = async (id: string) => {
    const workout = workouts.find((item) => item.id === id);
    await cancelWorkoutNotification(workout?.notificationId);
    setWorkouts((current) => current.filter((item) => item.id !== id));
  };

  const updateSettings = async (partial: Partial<AppSettings>) => {
    const nextSettings = { ...settings, ...partial };
    setSettings(nextSettings);

    const nextWorkouts = await Promise.all(
      workouts.map(async (workout) => {
        await cancelWorkoutNotification(workout.notificationId);
        const notificationId = await scheduleIfNeeded(
          {
            ...workout,
            notificationId: undefined,
          },
          nextSettings,
        );

        return {
          ...workout,
          notificationId,
        };
      }),
    );

    setWorkouts(sortWorkouts(nextWorkouts));
  };

  const value = useMemo<WorkoutContextValue>(
    () => ({
      workouts,
      settings,
      isReady,
      addWorkout,
      updateWorkout,
      updateWorkoutStatus,
      deleteWorkout,
      updateSettings,
      getWorkoutById: (id) => workouts.find((item) => item.id === id),
    }),
    [isReady, settings, workouts],
  );

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>;
}

export function useWorkoutContext() {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkoutContext must be used inside WorkoutProvider');
  }

  return context;
}
