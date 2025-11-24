import React, { useMemo } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import RouteNames from '@constants/RouteNames';
import type { CourseStackParamList } from './types';
import { defaultStackScreenOptions } from '@navigators/config';
import CourseScreen from '@screens/course';
import SearchScreen from '@screens/search';
import { Easing } from 'react-native';

const Stack = createStackNavigator<CourseStackParamList>();

const CourseStackNavigator = (): JSX.Element => {
  const screenOptions = useMemo(() => {
    return {
      ...defaultStackScreenOptions,
      headerShown: false,
    };
  }, []);

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name={RouteNames.Course} component={CourseScreen} />
      <Stack.Screen
        name={RouteNames.Search}
        component={SearchScreen}
        options={{
          transitionSpec: {
            open: {
              animation: 'timing',
              config: { duration: 0, easing: Easing.linear },
            },
            close: {
              animation: 'timing',
              config: { duration: 0, easing: Easing.linear },
            },
          },
          headerStyleInterpolator: () => ({}),
          cardStyleInterpolator: () => ({}),
        }}
      />
    </Stack.Navigator>
  );
};

export default CourseStackNavigator;
