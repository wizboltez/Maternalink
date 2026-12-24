import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import GuidanceScreen from '../screens/guidance/GuidanceScreen';
import ExerciseListScreen from '../screens/guidance/ExerciseListScreen';

export type GuidanceStackParamList = {
  GuidanceHome: undefined;
  Chatbot: undefined;
  Exercises: undefined;
};

const Stack = createStackNavigator<GuidanceStackParamList>();

export const GuidanceNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GuidanceHome" component={GuidanceScreen} />
      <Stack.Screen name="Exercises" component={ExerciseListScreen} />
    </Stack.Navigator>
  );
};

export default GuidanceNavigator;
