import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Theme from '../theme/theme';
import { SosButton } from '../components/SosButton';

import HealthDashboardScreen from '../screens/health/HealthDashboardScreen';
import HeartRateDetailScreen from '../screens/health/HeartRateDetailScreen';
import TemperatureDetailScreen from '../screens/health/TemperatureDetailScreen';
import StressDetailScreen from '../screens/health/StressDetailScreen';
import ActivityDetailScreen from '../screens/health/ActivityDetailScreen';
import ContractionDetailScreen from '../screens/health/ContractionDetailScreen';
import SyncStatusScreen from '../screens/health/SyncStatusScreen';
import SpO2DetailScreen from '../screens/health/SpO2DetailScreen';

// In a real app we would define the param list type.
const Stack = createStackNavigator();

export const MaternalHealthNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="HealthDashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: Theme.colors.background,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: Theme.colors.divider,
        },
        headerTintColor: Theme.colors.text,
        headerTitleStyle: {
          fontWeight: Theme.typography.weights.semibold as any,
          fontSize: Theme.typography.sizes.lg,
        },
        headerBackTitleVisible: false,
        cardStyle: { backgroundColor: Theme.colors.background },
        headerRight: () => <SosButton />,
      }}
    >
      <Stack.Screen 
        name="HealthDashboard" 
        component={HealthDashboardScreen} 
        options={{ title: 'Maternal Health', headerLeft: () => null }} 
      />
      <Stack.Screen 
        name="HeartRateDetail" 
        component={HeartRateDetailScreen} 
        options={{ title: 'Heart Rate' }} 
      />
      <Stack.Screen 
        name="TemperatureDetail" 
        component={TemperatureDetailScreen} 
        options={{ title: 'Body Temperature' }} 
      />
      <Stack.Screen 
        name="StressDetail" 
        component={StressDetailScreen} 
        options={{ title: 'Stress Level' }} 
      />
      <Stack.Screen 
        name="ActivityDetail" 
        component={ActivityDetailScreen} 
        options={{ title: 'Activity & Sleep' }} 
      />
      <Stack.Screen 
        name="ContractionDetail" 
        component={ContractionDetailScreen} 
        options={{ title: 'Contractions' }} 
      />
      <Stack.Screen 
        name="SyncStatus" 
        component={SyncStatusScreen} 
        options={{ title: 'Cloud Sync Status' }} 
      />
      <Stack.Screen 
        name="SpO2Detail" 
        component={SpO2DetailScreen} 
        options={{ title: 'Blood Oxygen' }} 
      />
    </Stack.Navigator>
  );
};

export default MaternalHealthNavigator;
