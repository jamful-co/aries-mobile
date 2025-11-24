import type { FunctionComponent } from 'react';
import React from 'react';
import { TransitionPresets, createStackNavigator } from '@react-navigation/stack';
import SettingsScreen from '@screens/settings';
import RouteNames from '@constants/RouteNames';
import { defaultStackScreenOptions } from '@navigators/config';
import ProfileScreen from '@screens/profile';
import WorkoutScreen from '@screens/workout';
import SummaryScreen from '@screens/workoutSummary';
import type { MainStackParamList } from '@navigators/types';
import FontTestScreen from '@screens/developer/FontTest';
import Config from 'react-native-config';
import WebViewScreen from '@screens/webView';
import type { RouteProp } from '@react-navigation/native';
import type { ForwardedStackScreenProps, NavigationAndRoute } from 'react-navigation-props-mapper';
import HealthConnectGuideScreen from '@screens/settings/healthConnectGuide';
import Close from '@svgs/Close';
import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import WorkoutDetailScreen from '@screens/workoutDetail';
import WorkoutEditScreen, { WorkoutEditScreenOptions } from '@screens/workoutEdit';
import WorkoutShareScreen from '@screens/workoutShare';
import WorkoutRouteMapScreen from '@screens/workoutRouteMap';
import WorkoutImportScreen from '@screens/developer/WorkoutImportScreen';
import GalleryScreen from '@screens/gallery';
import DeviceConnectionScreen from '@screens/deviceConnection';
import NotificationScreen from '@screens/notification';
import LaboratoryScreen from '@screens/laboratory';
import WorkoutVideoScreen from '@screens/workoutVideo';
import OutdoorRaceScreen from '@screens/outdoorRace';
import VoiceGuideScreen from '@screens/voiceGuide';
import DeveloperScreen from '@screens/developer';
import DeviceInfoScreen from '@screens/developer/DeviceInfoScreen';
import LimitedLibraryScreen from '@screens/limitedLibrary';
import { TransitionIOSSpec } from '@react-navigation/stack/src/TransitionConfigs/TransitionSpecs';
import MainTabNavigator from '@navigators/MainTabNavigator';
import AreaScreen from '@screens/areaDetail';
import CourseScreen from '@screens/courseDetail';
import CourseFlyoverScreen from '@screens/courseFlyover';
import CarouselGalleryScreen from '@screens/carouselGallery';
import GridGalleryScreen from '@screens/gridGallery';
import CourseMapScreen from '@screens/courseMap';
import AreaMapScreen from '@screens/areaMap';
import { Easing, Platform } from 'react-native';
import { tr } from '../utils/intl';
import CourseReportScreen from '@screens/courseReport';

const Stack = createStackNavigator<MainStackParamList>();

const MainStackNavigator = (): JSX.Element => {
  return (
    <Stack.Navigator screenOptions={defaultStackScreenOptions}>
      <Stack.Screen
        name={RouteNames.MainTab}
        component={MainTabNavigator}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name={RouteNames.Workout}
        component={WorkoutScreen}
        options={{
          headerShown: false,
          ...TransitionPresets.ModalSlideFromBottomIOS,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name={RouteNames.Summary}
        component={SummaryScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name={RouteNames.Profile}
        component={ProfileScreen}
        options={{ title: tr('screen.title.profile') }}
      />
      <Stack.Screen
        name={RouteNames.Settings}
        component={SettingsScreen}
        options={{ title: tr('screen.title.settings') }}
      />
      <Stack.Screen
        name={RouteNames.WebView}
        component={
          WebViewScreen as FunctionComponent<
            NavigationAndRoute<ForwardedStackScreenProps<MainStackParamList, RouteNames.WebView>>
          >
        }
        options={({ route }: { route: RouteProp<MainStackParamList, RouteNames.WebView> }) => {
          const title = route.params?.title ?? '';
          return {
            title,
          };
        }}
      />
      <Stack.Screen
        name={RouteNames.HealthConnectGuide}
        component={HealthConnectGuideScreen}
        options={{
          headerBackImage: () => <Close color={Colors.BLACK} />,
          headerLeftContainerStyle: {
            paddingLeft: sp(16),
          },
          ...TransitionPresets.ModalSlideFromBottomIOS,
        }}
      />
      <Stack.Screen
        name={RouteNames.WorkoutDetail}
        component={WorkoutDetailScreen}
        options={{ title: tr('screen.title.workout.detail') }}
      />
      <Stack.Screen name={RouteNames.WorkoutEdit} component={WorkoutEditScreen} options={WorkoutEditScreenOptions} />
      <Stack.Screen
        name={RouteNames.WorkoutShare}
        component={WorkoutShareScreen}
        options={({ route }) => {
          return {
            headerBackImage: route.params.canGoBack ? defaultStackScreenOptions.headerBackImage : () => null,
            headerTitle: tr('screen.title.workout.share'),
            gestureEnabled: Platform.select({ ios: route.params.canGoBack, default: false }),
          };
        }}
      />
      <Stack.Screen
        name={RouteNames.WorkoutRouteMap}
        component={WorkoutRouteMapScreen}
        options={{
          ...TransitionPresets.ModalFadeTransition,
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={RouteNames.Gallery}
        component={GalleryScreen}
        options={{
          ...TransitionPresets.ModalFadeTransition,
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={RouteNames.DeviceConnection}
        component={DeviceConnectionScreen}
        options={{ title: tr('screen.title.device.connection') }}
      />
      <Stack.Screen
        name={RouteNames.Notification}
        component={NotificationScreen}
        options={{ title: tr('screen.title.notification') }}
      />
      <Stack.Screen
        name={RouteNames.WorkoutVideo}
        component={WorkoutVideoScreen}
        options={{
          headerShown: false,
          ...TransitionPresets.ModalFadeTransition,
        }}
      />
      <Stack.Screen
        name={RouteNames.OutdoorRace}
        component={OutdoorRaceScreen}
        options={{ title: tr('screen.title.outdoor.race') }}
      />
      <Stack.Screen
        name={RouteNames.VoiceGuide}
        component={VoiceGuideScreen}
        options={{ title: tr('screen.title.voice.guide') }}
      />

      <Stack.Screen
        name={RouteNames.LimitedLibary}
        component={LimitedLibraryScreen}
        options={{
          cardStyle: { backgroundColor: 'transparent' },
          headerShown: false,
          gestureDirection: 'vertical',
          transitionSpec: {
            open: TransitionIOSSpec,
            close: TransitionIOSSpec,
          },
          headerStyleInterpolator: () => ({}),
          cardStyleInterpolator: () => ({}),
        }}
      />

      <Stack.Screen
        name={RouteNames.AreaDetail}
        component={AreaScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name={RouteNames.CourseDetail}
        component={CourseScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name={RouteNames.CourseFlyover}
        component={CourseFlyoverScreen}
        options={{
          headerShown: false,
          ...TransitionPresets.ModalSlideFromBottomIOS,
        }}
      />

      <Stack.Screen
        name={RouteNames.CarouselGallery}
        component={CarouselGalleryScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name={RouteNames.GridGallery}
        component={GridGalleryScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name={RouteNames.CourseMap}
        component={CourseMapScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name={RouteNames.AreaMap}
        component={AreaMapScreen}
        options={({ route }) => {
          return {
            headerShown: false,
            transitionSpec: {
              open: route.params?.replace
                ? {
                    animation: 'timing',
                    config: {
                      duration: 0,
                      easing: Easing.linear,
                    },
                  }
                : TransitionIOSSpec,
              close: TransitionIOSSpec,
            },
          };
        }}
      />

      <Stack.Screen name={RouteNames.CourseReport} component={CourseReportScreen} />

      {Config.APP_ENV === 'development' && (
        <>
          <Stack.Screen
            name={RouteNames.Developer}
            component={DeveloperScreen}
            options={{ title: tr('screen.title.developer') }}
          />
          <Stack.Screen
            name={RouteNames.DeviceInfo}
            component={DeviceInfoScreen}
            options={{ title: tr('screen.title.device.info') }}
          />
          <Stack.Screen
            name={RouteNames.FontTest}
            component={FontTestScreen}
            options={{ title: tr('screen.title.font.test') }}
          />
          <Stack.Screen
            name={RouteNames.WorkoutImport}
            component={WorkoutImportScreen}
            options={{ title: tr('screen.title.workout.import') }}
          />
          <Stack.Screen
            name={RouteNames.Laboratory}
            component={LaboratoryScreen}
            options={{ title: tr('screen.title.laboratory') }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default MainStackNavigator;
