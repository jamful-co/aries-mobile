import Colors from '@constants/Colors';
import RouteNames from '@constants/RouteNames';
import BottomTabBar from '@navigators/BottomTabBar';
import CourseStackNavigator from '@navigators/CourseStackNavigator';
import { defaultBottomTabScreenOptions } from '@navigators/config';
import type { MainTabParamList } from '@navigators/types';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import BookmarkScreen from '@screens/bookmark';
import HomeScreen from '@screens/home';
import SettingsScreen from '@screens/settings';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  const renderBottomTabBar = (tabBarProps: BottomTabBarProps) => {
    return <BottomTabBar {...tabBarProps} />;
  };

  return (
    <Tab.Navigator
      screenOptions={defaultBottomTabScreenOptions}
      sceneContainerStyle={{
        backgroundColor: Colors.WHITE,
      }}
      tabBar={renderBottomTabBar}>
      <Tab.Screen name={RouteNames.Home} component={HomeScreen} />
      <Tab.Screen name={RouteNames.CourseStack} component={CourseStackNavigator} />
      <Tab.Screen name={RouteNames.Bookmark} component={BookmarkScreen} />
      <Tab.Screen name={RouteNames.Settings} component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
