import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/theme';
import { Workout } from '../types/workout';
import { formatDateTime } from '../utils/date';
import { getStatusLabel, getWorkoutTypeLabel } from '../utils/workoutLabels';

type Props = {
  workout: Workout;
  onPress?: () => void;
  onDone?: () => void;
  onMissed?: () => void;
};

const statusColors: Record<Workout['status'], string> = {
  planned: colors.warning,
  done: colors.success,
  missed: colors.danger,
};

export function WorkoutCard({ workout, onPress, onDone, onMissed }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <View style={styles.main}>
          <Text style={styles.title}>{workout.title}</Text>
          <Text style={styles.meta}>
            {getWorkoutTypeLabel(workout.type)} | {formatDateTime(workout.date)} | {workout.duration} хв
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: statusColors[workout.status] }]}>
          <Text style={styles.badgeText}>{getStatusLabel(workout.status)}</Text>
        </View>
      </View>

      {workout.notes ? <Text style={styles.notes}>{workout.notes}</Text> : null}

      {(onDone || onMissed) && workout.status === 'planned' ? (
        <View style={styles.actions}>
          <Pressable onPress={onDone} style={[styles.button, styles.doneButton]}>
            <Text style={styles.buttonText}>Виконано</Text>
          </Pressable>
          <Pressable onPress={onMissed} style={[styles.button, styles.missedButton]}>
            <Text style={styles.buttonText}>Пропущено</Text>
          </Pressable>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    backgroundColor: colors.cardAlt,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  main: {
    flex: 1,
    gap: 6,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#05222B',
    fontSize: 12,
    fontWeight: '800',
  },
  notes: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneButton: {
    backgroundColor: colors.success,
  },
  missedButton: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: '#082227',
    fontWeight: '800',
  },
});
