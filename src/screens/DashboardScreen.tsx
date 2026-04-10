import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';
import { TabsParamList } from '../navigation/AppNavigator';
import { formatDateTime, getWeekStatsMinutes, isFutureWorkout, isSameDay } from '../utils/date';
import {
  getCompletedThisWeek,
  getCompletionRate,
  getCurrentStreak,
  getTodayMinutes,
  getUpcomingReminder,
} from '../utils/workoutStats';

type Props = BottomTabScreenProps<TabsParamList, 'Home'>;

export function DashboardScreen({ navigation }: Props) {
  const { workouts, updateWorkoutStatus } = useWorkoutContext();

  const upcoming = workouts.filter((item) => item.status === 'planned' && isFutureWorkout(item.date));
  const today = upcoming.filter((item) => isSameDay(item.date));
  const completed = workouts.filter((item) => item.status === 'done');
  const completedThisWeek = getCompletedThisWeek(workouts);
  const weekMinutes = getWeekStatsMinutes(
    completed.map((item) => item.completedAt ?? item.date),
    completed.map((item) => item.duration),
  );
  const completionRate = getCompletionRate(workouts);
  const streak = getCurrentStreak(workouts);
  const todayMinutes = getTodayMinutes(workouts);
  const nextReminder = getUpcomingReminder(workouts);

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Трекер тренувань</Text>
        <Text style={styles.title}>Плануй тренування, контролюй дисципліну і не пропускай старт.</Text>
        <Text style={styles.description}>
          Додаток зберігає розклад, історію, нагадування і коротку статистику по прогресу.
        </Text>
        <Pressable style={styles.cta} onPress={() => navigation.getParent()?.navigate('WorkoutForm')}>
          <Text style={styles.ctaText}>Створити тренування</Text>
        </Pressable>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{today.length}</Text>
          <Text style={styles.statLabel}>на сьогодні</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{weekMinutes}</Text>
          <Text style={styles.statLabel}>хв за 7 днів</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{completionRate}%</Text>
          <Text style={styles.statLabel}>успішність</Text>
        </View>
      </View>

      <SectionCard title="Швидкий огляд">
        <View style={styles.quickGrid}>
          <View style={styles.quickItem}>
            <Text style={styles.quickValue}>{todayMinutes}</Text>
            <Text style={styles.quickLabel}>хв сьогодні</Text>
          </View>
          <View style={styles.quickItem}>
            <Text style={styles.quickValue}>{completedThisWeek.length}</Text>
            <Text style={styles.quickLabel}>виконано за тиждень</Text>
          </View>
          <View style={styles.quickItem}>
            <Text style={styles.quickValue}>{streak}</Text>
            <Text style={styles.quickLabel}>днів поспіль</Text>
          </View>
          <View style={styles.quickItem}>
            <Text style={styles.quickValue}>{upcoming.length}</Text>
            <Text style={styles.quickLabel}>ще попереду</Text>
          </View>
        </View>
      </SectionCard>

      <SectionCard title="Наступне нагадування">
        {nextReminder ? (
          <>
            <Text style={styles.reminderTitle}>{nextReminder.workout.title}</Text>
            <Text style={styles.reminderMeta}>
              Нагадування спрацює: {formatDateTime(new Date(nextReminder.reminderAt).toISOString())}
            </Text>
            <Text style={styles.reminderMeta}>
              Початок тренування: {formatDateTime(nextReminder.workout.date)}
            </Text>
          </>
        ) : (
          <Text style={styles.empty}>Наразі немає активного майбутнього нагадування.</Text>
        )}
      </SectionCard>

      <SectionCard title="Найближчі тренування">
        {upcoming.slice(0, 4).map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onPress={() => navigation.getParent()?.navigate('WorkoutDetails', { workoutId: workout.id })}
            onDone={() => void updateWorkoutStatus(workout.id, 'done')}
            onMissed={() => void updateWorkoutStatus(workout.id, 'missed')}
          />
        ))}
        {upcoming.length === 0 ? <Text style={styles.empty}>У тебе поки немає запланованих тренувань.</Text> : null}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 14,
    padding: 22,
    marginBottom: 20,
    borderRadius: 28,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrow: {
    color: colors.accent,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  description: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  cta: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  ctaText: {
    color: '#04262E',
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  statValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickItem: {
    width: '48%',
    backgroundColor: colors.cardAlt,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  quickLabel: {
    color: colors.textMuted,
    marginTop: 4,
  },
  reminderTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  reminderMeta: {
    color: colors.textMuted,
  },
  empty: {
    color: colors.textMuted,
  },
});
