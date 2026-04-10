import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';

export function SettingsScreen() {
  const { settings, updateSettings, workouts } = useWorkoutContext();

  return (
    <Screen scroll>
      <SectionCard title="Налаштування застосунку">
        <View style={styles.row}>
          <View style={styles.textBlock}>
            <Text style={styles.label}>Локальні сповіщення</Text>
            <Text style={styles.caption}>Увімкни нагадування перед початком кожного тренування.</Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={(value) => void updateSettings({ notificationsEnabled: value })}
            trackColor={{ true: colors.accentStrong }}
          />
        </View>

        <View style={styles.textBlock}>
          <Text style={styles.label}>Нагадування за замовчуванням, хв</Text>
          <TextInput
            style={styles.input}
            value={String(settings.defaultReminderMinutes)}
            onChangeText={(value) => void updateSettings({ defaultReminderMinutes: Number(value || 0) })}
            keyboardType="number-pad"
          />
        </View>
      </SectionCard>

      <View style={styles.spacer} />

      <SectionCard title="Дані проєкту">
        <Text style={styles.caption}>Усього тренувань у базі: {workouts.length}</Text>
        <Text style={styles.caption}>Дані зберігаються локально на пристрої через AsyncStorage.</Text>
        <Text style={styles.caption}>Нагадування працюють як локальні сповіщення Expo.</Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
    alignItems: 'center',
  },
  textBlock: {
    gap: 6,
    flex: 1,
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  caption: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    color: colors.text,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  spacer: {
    height: 16,
  },
});
