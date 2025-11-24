import type { FunctionComponent } from 'react';
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import RouteNames from '@constants/RouteNames';
import type { AuthStackParamList } from './types';
import LandingScreen from '@screens/authentication/landing';
import WebViewScreen from '@screens/webView';
import { defaultStackScreenOptions } from '@navigators/config';
import type { RouteProp } from '@react-navigation/native';
import type { ForwardedStackScreenProps, NavigationAndRoute } from 'react-navigation-props-mapper';

const Stack = createStackNavigator<AuthStackParamList>();

const AuthStackNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator screenOptions={defaultStackScreenOptions}>
      <Stack.Screen name={RouteNames.Landing} component={LandingScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name={RouteNames.AgreementWebView}
        component={
          WebViewScreen as FunctionComponent<
            NavigationAndRoute<ForwardedStackScreenProps<AuthStackParamList, RouteNames.AgreementWebView>>
          >
        }
        options={({ route }: { route: RouteProp<AuthStackParamList, RouteNames.AgreementWebView> }) => {
          const title = route.params?.title ?? '';
          return {
            title,
          };
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthStackNavigator;
