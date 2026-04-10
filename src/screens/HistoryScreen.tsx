import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';
import { TabsParamList } from '../navigation/AppNavigator';

type Props = BottomTabScreenProps<TabsParamList, 'History'>;

export function HistoryScreen({ navigation }: Props) {
  const { workouts } = useWorkoutContext();
  const done = workouts.filter((item) => item.status === 'done').reverse();
  const missed = workouts.filter((item) => item.status === 'missed').reverse();

  return (
    <Screen scroll>
      <View style={styles.summary}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{done.length}</Text>
          <Text style={styles.summaryLabel}>виконаних</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{missed.length}</Text>
          <Text style={styles.summaryLabel}>пропущених</Text>
        </View>
      </View>

      <SectionCard title="Виконані тренування">
        {done.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onPress={() => navigation.getParent()?.navigate('WorkoutDetails', { workoutId: workout.id })}
          />
        ))}
        {done.length === 0 ? <Text style={styles.empty}>Поки немає жодного виконаного тренування.</Text> : null}
      </SectionCard>

      <View style={styles.spacer} />

      <SectionCard title="Пропущені тренування">
        {missed.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onPress={() => navigation.getParent()?.navigate('WorkoutDetails', { workoutId: workout.id })}
          />
        ))}
        {missed.length === 0 ? <Text style={styles.empty}>Усі добре, пропусків поки немає.</Text> : null}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  summaryValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  summaryLabel: {
    color: colors.textMuted,
    marginTop: 4,
  },
  empty: {
    color: colors.textMuted,
  },
  spacer: {
    height: 16,
  },
});
