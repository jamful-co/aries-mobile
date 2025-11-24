import { createStackNavigator } from '@react-navigation/stack';
import type { RootStackParamList } from './types';
import AuthStackNavigator from './AuthStackNavigator';
import MainStackNavigator from './MainStackNavigator';
import OnboardingStackNavigator from './OnboardingStackNavigator';
import RouteNames from '@constants/RouteNames';
import { defaultStackScreenOptions } from '@navigators/config';
import SplashScreen from '@screens/splash';
import { useRecoilValue } from 'recoil';
import LoadingScreen, { LoadingScreenOptions } from '@screens/loading';
import { appFlowState } from '@recoils/appFlow.recoil';

const Stack = createStackNavigator<RootStackParamList>();

interface Props {
  initialized: boolean;
}

const RootStackNavigator = ({ initialized }: Props): JSX.Element => {
  const appFlow = useRecoilValue(appFlowState);

  if (!initialized) {
    return <SplashScreen />;
  }

  const renderAppFlow = (): JSX.Element => {
    switch (appFlow) {
      case 'onboarding':
        return <Stack.Screen name={RouteNames.OnboardingStack} component={OnboardingStackNavigator} />;

      case 'main':
        return <Stack.Screen name={RouteNames.MainStack} component={MainStackNavigator} />;

      default:
        return <Stack.Screen name={RouteNames.AuthStack} component={AuthStackNavigator} />;
    }
  };

  return (
    <Stack.Navigator
      screenOptions={{
        ...defaultStackScreenOptions,
        headerShown: false,
        animationEnabled: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}>
      {renderAppFlow()}

      <Stack.Screen name={RouteNames.Loading} component={LoadingScreen} options={LoadingScreenOptions} />
    </Stack.Navigator>
  );
};

export default RootStackNavigator;
