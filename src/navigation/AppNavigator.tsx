import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, Pressable, Text } from 'react-native';

import { colors } from '../constants/theme';
import { useWorkoutContext } from '../context/WorkoutContext';
import { DashboardScreen } from '../screens/DashboardScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { WorkoutDetailsScreen } from '../screens/WorkoutDetailsScreen';
import { WorkoutFormScreen } from '../screens/WorkoutFormScreen';
import { WorkoutListScreen } from '../screens/WorkoutListScreen';

export type RootStackParamList = {
  Tabs: undefined;
  WorkoutForm: { workoutId?: string } | undefined;
  WorkoutDetails: { workoutId: string };
};

export type TabsParamList = {
  Home: undefined;
  Schedule: undefined;
  History: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabsParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function AddButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10}>
      <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '800' }}>+ Додати</Text>
    </Pressable>
  );
}

function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { color: colors.text },
        headerTintColor: colors.text,
        headerRight: () => <AddButton onPress={() => navigation.getParent()?.navigate('WorkoutForm')} />,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ title: 'Головна' }} />
      <Tab.Screen name="Schedule" component={WorkoutListScreen} options={{ title: 'Розклад' }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'Історія' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Налаштування' }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isReady } = useWorkoutContext();

  if (!isReady) {
    return (
      <ActivityIndicator
        size="large"
        color={colors.accent}
        style={{ flex: 1, backgroundColor: colors.background }}
      />
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Tabs" component={TabsNavigator} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutForm" component={WorkoutFormScreen} options={{ title: 'Тренування' }} />
        <Stack.Screen name="WorkoutDetails" component={WorkoutDetailsScreen} options={{ title: 'Деталі' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
