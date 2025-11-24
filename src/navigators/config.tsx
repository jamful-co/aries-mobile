import type { StackNavigationOptions } from '@react-navigation/stack';
import { TransitionPresets } from '@react-navigation/stack';
import Colors from '@constants/Colors';
import Back from '@components/Back';
import Fonts from '@constants/Fonts';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';

export const defaultStackScreenOptions: StackNavigationOptions = {
  title: '',
  headerTitleAlign: 'center',
  detachPreviousScreen: false,
  headerTintColor: Colors.BLACK,
  cardStyle: {
    backgroundColor: Colors.WHITE,
  },
  headerTitleStyle: {
    ...Fonts.b1B,
    color: Colors.BLACK,
  },
  headerStyle: {
    backgroundColor: Colors.WHITE,
    elevation: 0,
    shadowOpacity: 0,
  },
  headerBackTitleVisible: false,
  headerBackImage: ({ tintColor }) => <Back color={tintColor} />,
  headerMode: 'screen',
  ...TransitionPresets.SlideFromRightIOS,
};

export const defaultBottomTabScreenOptions: BottomTabNavigationOptions = {
  headerShown: false,
};
