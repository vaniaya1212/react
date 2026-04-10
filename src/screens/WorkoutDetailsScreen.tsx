import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { formatDateTime } from '../utils/date';
import { getRepeatLabel, getStatusLabel, getWorkoutTypeLabel } from '../utils/workoutLabels';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutDetails'>;

export function WorkoutDetailsScreen({ navigation, route }: Props) {
  const { getWorkoutById, deleteWorkout, updateWorkoutStatus } = useWorkoutContext();
  const workout = getWorkoutById(route.params.workoutId);

  if (!workout) {
    return (
      <Screen>
        <Text style={{ color: colors.textMuted }}>Тренування не знайдено.</Text>
      </Screen>
    );
  }

  const remove = () => {
    Alert.alert('Видалити тренування?', 'Цю дію не можна буде скасувати.', [
      { text: 'Скасувати', style: 'cancel' },
      {
        text: 'Видалити',
        style: 'destructive',
        onPress: () => {
          void deleteWorkout(workout.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <Screen scroll>
      <SectionCard title={workout.title}>
        <Text style={styles.meta}>{getWorkoutTypeLabel(workout.type)}</Text>
        <Text style={styles.value}>Дата: {formatDateTime(workout.date)}</Text>
        <Text style={styles.value}>Тривалість: {workout.duration} хв</Text>
        <Text style={styles.value}>Повтор: {getRepeatLabel(workout.repeat)}</Text>
        <Text style={styles.value}>Нагадування: за {workout.reminderMinutesBefore} хв до старту</Text>
        <Text style={styles.value}>Статус: {getStatusLabel(workout.status)}</Text>
        {workout.completedAt ? <Text style={styles.value}>Завершено: {formatDateTime(workout.completedAt)}</Text> : null}
        {workout.notes ? <Text style={styles.notes}>{workout.notes}</Text> : null}

        <View style={styles.actions}>
          <Pressable
            style={[styles.button, styles.accent]}
            onPress={() => navigation.navigate('WorkoutForm', { workoutId: workout.id })}
          >
            <Text style={styles.accentText}>Редагувати</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.done]} onPress={() => void updateWorkoutStatus(workout.id, 'done')}>
            <Text style={styles.darkText}>Позначити виконаним</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.missed]} onPress={() => void updateWorkoutStatus(workout.id, 'missed')}>
            <Text style={styles.darkText}>Позначити пропущеним</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.reset]} onPress={() => void updateWorkoutStatus(workout.id, 'planned')}>
            <Text style={styles.darkText}>Повернути в план</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.delete]} onPress={remove}>
            <Text style={styles.text}>Видалити</Text>
          </Pressable>
        </View>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: {
    color: colors.accent,
    fontWeight: '700',
  },
  value: {
    color: colors.text,
    fontSize: 15,
  },
  notes: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  actions: {
    gap: 10,
    marginTop: 10,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  accent: {
    backgroundColor: colors.accent,
  },
  done: {
    backgroundColor: colors.success,
  },
  missed: {
    backgroundColor: colors.warning,
  },
  reset: {
    backgroundColor: '#93C5FD',
  },
  delete: {
    backgroundColor: colors.danger,
  },
  accentText: {
    color: '#032229',
    fontWeight: '800',
  },
  darkText: {
    color: '#102026',
    fontWeight: '800',
  },
  text: {
    color: colors.text,
    fontWeight: '700',
  },
});
