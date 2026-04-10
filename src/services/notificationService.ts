import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Workout } from '../types/workout';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function configureNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('workout-reminders', {
      name: 'Workout reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function requestNotificationPermission() {
  if (!Device.isDevice) {
    return false;
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function getReminderHourAndMinute(workoutDate: Date, reminderMinutesBefore: number) {
  const reminderDate = new Date(workoutDate.getTime() - reminderMinutesBefore * 60 * 1000);
  return {
    hour: reminderDate.getHours(),
    minute: reminderDate.getMinutes(),
  };
}

function buildTrigger(workout: Workout) {
  const workoutDate = new Date(workout.date);
  const reminderTime = getReminderHourAndMinute(workoutDate, workout.reminderMinutesBefore);

  if (workout.repeat === 'daily') {
    return {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reminderTime.hour,
      minute: reminderTime.minute,
    } as Notifications.DailyTriggerInput;
  }

  if (workout.repeat === 'weekly') {
    return {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: workoutDate.getDay() === 0 ? 1 : workoutDate.getDay() + 1,
      hour: reminderTime.hour,
      minute: reminderTime.minute,
    } as Notifications.WeeklyTriggerInput;
  }

  const triggerDate = new Date(workoutDate.getTime() - workout.reminderMinutesBefore * 60 * 1000);
  if (triggerDate.getTime() <= Date.now()) {
    return null;
  }

  return {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date: triggerDate,
  } as Notifications.DateTriggerInput;
}

export async function scheduleWorkoutNotification(workout: Workout) {
  const trigger = buildTrigger(workout);
  if (!trigger) {
    return undefined;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Нагадування про тренування',
      body: `${workout.title} почнеться через ${workout.reminderMinutesBefore} хв.`,
      sound: true,
    },
    trigger,
  });
}

export async function cancelWorkoutNotification(notificationId?: string) {
  if (!notificationId) {
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
