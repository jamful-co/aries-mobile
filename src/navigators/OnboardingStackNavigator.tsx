import RouteNames from '@constants/RouteNames';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import UserInfoFormScreen from '@screens/onboarding/userInfoForm';
import type { OnboardingStackParamList } from './types';
import React, { useEffect, useState } from 'react';
import { defaultStackScreenOptions } from './config';
import HealthConnectScreen from '@screens/onboarding/healthConnect';
import HealthService from '@services/HealthService';
import { StyleSheet, View } from 'react-native';

const Stack = createStackNavigator<OnboardingStackParamList>();

const OnboardingStackNavigator = (): JSX.Element => {
  const [initialRouteName, setInitialRouteName] = useState<keyof OnboardingStackParamList | undefined>();

  useEffect(() => {
    HealthService.isAvailable()
      .then(available => {
        setInitialRouteName(available ? RouteNames.HealthConnenct : RouteNames.UserInfoForm);
      })
      .catch(() => {
        setInitialRouteName(RouteNames.UserInfoForm);
      });
  }, []);

  if (!initialRouteName) {
    return <View style={StyleSheet.absoluteFill} />;
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        ...defaultStackScreenOptions,
        headerTransparent: true,
        gestureEnabled: false,
        headerShown: false,
        ...TransitionPresets.SlideFromRightIOS,
      }}>
      <Stack.Screen name={RouteNames.HealthConnenct} component={HealthConnectScreen} />
      <Stack.Screen
        name={RouteNames.UserInfoForm}
        component={UserInfoFormScreen}
        options={{ headerShown: initialRouteName === RouteNames.HealthConnenct }}
      />
    </Stack.Navigator>
  );
};

export default OnboardingStackNavigator;
