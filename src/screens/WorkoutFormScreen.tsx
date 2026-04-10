import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { RepeatMode, WorkoutFormValues, WorkoutType } from '../types/workout';
import { formatDateTime } from '../utils/date';
import { getRepeatLabel, getWorkoutTypeLabel } from '../utils/workoutLabels';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutForm'>;

const workoutTypes: WorkoutType[] = ['Gym', 'Run', 'Yoga', 'Home', 'Cardio', 'Stretching'];
const repeatModes: RepeatMode[] = ['none', 'daily', 'weekly'];

export function WorkoutFormScreen({ navigation, route }: Props) {
  const { addWorkout, getWorkoutById, settings, updateWorkout } = useWorkoutContext();
  const existing = route.params?.workoutId ? getWorkoutById(route.params.workoutId) : undefined;
  const [showPicker, setShowPicker] = useState(false);
  const [values, setValues] = useState<WorkoutFormValues>(() => ({
    title: existing?.title ?? '',
    type: existing?.type ?? 'Gym',
    date: existing?.date ?? new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    duration: existing ? String(existing.duration) : '60',
    notes: existing?.notes ?? '',
    repeat: existing?.repeat ?? 'none',
    reminderMinutesBefore: existing ? String(existing.reminderMinutesBefore) : String(settings.defaultReminderMinutes),
  }));

  const isValid = useMemo(() => {
    return (
      values.title.trim().length > 1 &&
      Number(values.duration) > 0 &&
      Number(values.reminderMinutesBefore) >= 0 &&
      new Date(values.date).getTime() > Date.now()
    );
  }, [values.date, values.duration, values.reminderMinutesBefore, values.title]);

  const save = async () => {
    if (!isValid) {
      return;
    }

    if (existing) {
      await updateWorkout(existing.id, values);
    } else {
      await addWorkout(values);
    }

    navigation.goBack();
  };

  return (
    <Screen scroll>
      <SectionCard title={existing ? 'Редагування тренування' : 'Нове тренування'}>
        <View style={styles.group}>
          <Text style={styles.label}>Назва</Text>
          <TextInput
            style={styles.input}
            value={values.title}
            onChangeText={(title) => setValues((current) => ({ ...current, title }))}
            placeholder="Наприклад: Силове на верх тіла"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Тип тренування</Text>
          <View style={styles.chips}>
            {workoutTypes.map((type) => {
              const active = values.type === type;
              return (
                <Pressable
                  key={type}
                  style={[styles.chip, active && styles.activeChip]}
                  onPress={() => setValues((current) => ({ ...current, type }))}
                >
                  <Text style={[styles.chipText, active && styles.activeChipText]}>{getWorkoutTypeLabel(type)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Дата і час старту</Text>
          <Pressable style={styles.input} onPress={() => setShowPicker(true)}>
            <Text style={styles.inputText}>{formatDateTime(values.date)}</Text>
          </Pressable>
          {showPicker ? (
            <DateTimePicker
              value={new Date(values.date)}
              mode="datetime"
              minimumDate={new Date()}
              onChange={(_, selectedDate) => {
                if (Platform.OS !== 'ios') {
                  setShowPicker(false);
                }

                if (selectedDate) {
                  setValues((current) => ({ ...current, date: selectedDate.toISOString() }));
                }
              }}
            />
          ) : null}
        </View>

        <View style={styles.row}>
          <View style={[styles.group, styles.flex]}>
            <Text style={styles.label}>Тривалість, хв</Text>
            <TextInput
              style={styles.input}
              value={values.duration}
              onChangeText={(duration) => setValues((current) => ({ ...current, duration }))}
              keyboardType="number-pad"
            />
          </View>
          <View style={[styles.group, styles.flex]}>
            <Text style={styles.label}>Нагадати за, хв</Text>
            <TextInput
              style={styles.input}
              value={values.reminderMinutesBefore}
              onChangeText={(reminderMinutesBefore) => setValues((current) => ({ ...current, reminderMinutesBefore }))}
              keyboardType="number-pad"
            />
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Повторення</Text>
          <View style={styles.chips}>
            {repeatModes.map((repeat) => {
              const active = values.repeat === repeat;
              return (
                <Pressable
                  key={repeat}
                  style={[styles.chip, active && styles.activeChip]}
                  onPress={() => setValues((current) => ({ ...current, repeat }))}
                >
                  <Text style={[styles.chipText, active && styles.activeChipText]}>{getRepeatLabel(repeat)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Нотатки</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={values.notes}
            onChangeText={(notes) => setValues((current) => ({ ...current, notes }))}
            multiline
            textAlignVertical="top"
            placeholder="Що взяти з собою, на чому сфокусуватись, який план вправ"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {!isValid ? <Text style={styles.validation}>Перевір назву, дату, тривалість і час нагадування.</Text> : null}

        <Pressable style={[styles.saveButton, !isValid && styles.disabledButton]} onPress={() => void save()} disabled={!isValid}>
          <Text style={styles.saveText}>{existing ? 'Оновити тренування' : 'Створити тренування'}</Text>
        </Pressable>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  label: {
    color: colors.text,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.cardAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  inputText: {
    color: colors.text,
  },
  textarea: {
    minHeight: 110,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.cardAlt,
  },
  activeChip: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.text,
    fontWeight: '600',
  },
  activeChipText: {
    color: '#08262D',
  },
  validation: {
    color: colors.warning,
    lineHeight: 18,
  },
  saveButton: {
    marginTop: 8,
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  saveText: {
    color: '#062128',
    fontWeight: '800',
  },
});
