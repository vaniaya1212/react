import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { WorkoutCard } from '../components/WorkoutCard';
import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';
import { TabsParamList } from '../navigation/AppNavigator';
import { WorkoutType } from '../types/workout';
import { formatDayLabel, isFutureWorkout } from '../utils/date';
import { getWorkoutTypeLabel } from '../utils/workoutLabels';

type Props = BottomTabScreenProps<TabsParamList, 'Schedule'>;

const filterTypes: Array<WorkoutType | 'all'> = ['all', 'Gym', 'Run', 'Yoga', 'Home', 'Cardio', 'Stretching'];

export function WorkoutListScreen({ navigation }: Props) {
  const { workouts, updateWorkoutStatus } = useWorkoutContext();
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<WorkoutType | 'all'>('all');

  const upcoming = useMemo(() => {
    return workouts
      .filter((item) => item.status === 'planned' && isFutureWorkout(item.date))
      .filter((item) => (activeType === 'all' ? true : item.type === activeType))
      .filter((item) => {
        const query = search.trim().toLowerCase();
        if (!query) {
          return true;
        }

        return (
          item.title.toLowerCase().includes(query) ||
          item.notes.toLowerCase().includes(query) ||
          getWorkoutTypeLabel(item.type).toLowerCase().includes(query)
        );
      });
  }, [activeType, search, workouts]);

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Розклад тренувань</Text>
        <Text style={styles.subtitle}>Шукай заняття, фільтруй по типу та швидко оновлюй статус.</Text>
      </View>

      <View style={styles.controls}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Пошук за назвою або нотатками"
          placeholderTextColor={colors.textMuted}
        />
        <View style={styles.filters}>
          {filterTypes.map((type) => {
            const active = type === activeType;
            const label = type === 'all' ? 'Усі' : getWorkoutTypeLabel(type);
            return (
              <Pressable
                key={type}
                style={[styles.filterChip, active && styles.activeChip]}
                onPress={() => setActiveType(type)}
              >
                <Text style={[styles.filterText, active && styles.activeChipText]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <SectionCard title={`Заплановано: ${upcoming.length}`}>
        {upcoming.map((workout) => (
          <View key={workout.id} style={styles.item}>
            <Text style={styles.day}>{formatDayLabel(workout.date)}</Text>
            <WorkoutCard
              workout={workout}
              onPress={() => navigation.getParent()?.navigate('WorkoutDetails', { workoutId: workout.id })}
              onDone={() => void updateWorkoutStatus(workout.id, 'done')}
              onMissed={() => void updateWorkoutStatus(workout.id, 'missed')}
            />
          </View>
        ))}
        {upcoming.length === 0 ? (
          <Text style={styles.empty}>За поточним фільтром нічого не знайдено. Зміни пошук або додай нове тренування.</Text>
        ) : null}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 6,
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
  },
  controls: {
    gap: 12,
    marginBottom: 18,
  },
  searchInput: {
    backgroundColor: colors.cardAlt,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  activeChip: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  filterText: {
    color: colors.text,
    fontWeight: '600',
  },
  activeChipText: {
    color: '#08262D',
  },
  item: {
    gap: 8,
  },
  day: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  empty: {
    color: colors.textMuted,
  },
});
