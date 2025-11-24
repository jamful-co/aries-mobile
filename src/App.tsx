import React, { useEffect, useRef, useState } from 'react';
import RootStackNavigator from '@navigators/RootStackNavigator';
import Config from 'react-native-config';
import Mapbox from '@rnmapbox/maps';
import Bugsnag, { type Event } from '@bugsnag/react-native';
import BugsnagPluginReactNavigation from '@bugsnag/plugin-react-navigation';
import type { NavigationState } from '@react-navigation/native';
import { NavigationContainer } from '@react-navigation/native';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import duration from '@utils/duration';
import timezone from 'dayjs/plugin/timezone';
import isToday from 'dayjs/plugin/isToday';
import isBetween from 'dayjs/plugin/isBetween';
import { useSetRecoilState } from 'recoil';
import { navigationRef } from '@utils/NavigationUtil';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppState, StyleSheet } from 'react-native';
import { appFlowState } from '@recoils/appFlow.recoil';
import { PopupProvider } from '@components/Popup/PopupContext';
import useAuth from '@hooks/useAuth';
import HealthService from '@services/HealthService';
import BootSplash from 'react-native-bootsplash';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { focusManager, onlineManager, useQueryClient } from '@tanstack/react-query';
import { ToastProvider } from '@components/Toast/ToastContext';
import { init, track } from '@amplitude/analytics-react-native';
import NetInfo from '@react-native-community/netinfo';
import LoggingEvents from '@constants/LoggingEvents';
import BackgroundGeolocation from 'react-native-background-geolocation';
import { useDatabase } from '@nozbe/watermelondb/react';
import RouteNames from '@constants/RouteNames';
import { LogLevel, OneSignal } from 'react-native-onesignal';
import Colors from '@constants/Colors';

dayjs.extend(localizedFormat);
dayjs.extend(isSameOrAfter);
dayjs.extend(duration);
dayjs.extend(timezone);
dayjs.extend(isToday);
dayjs.extend(isBetween);

Mapbox.setAccessToken(Config.MAPBOX_DOWNLOADS_TOKEN);

Bugsnag.start({
  plugins: [new BugsnagPluginReactNavigation()],
  onError: (event: Event) => {
    if (event.app.releaseStage === 'development') {
      return false;
    }

    return true;
  },
});

onlineManager.setEventListener(setOnline => {
  return NetInfo.addEventListener(state => {
    setOnline(!!state.isConnected);
  });
});

const BugsnagNavigationContainer =
  Bugsnag.getPlugin('reactNavigation')?.createNavigationContainer(NavigationContainer) ?? NavigationContainer;

function App(): JSX.Element {
  const [initialized, setInitialized] = useState(false);
  const { loginWithToken } = useAuth();
  const setAppFlow = useSetRecoilState(appFlowState);
  const queryClient = useQueryClient();
  const database = useDatabase();
  const routeNameRef = useRef<string | undefined>();

  useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      focusManager.setFocused(status === 'active');
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (initialized) {
      return;
    }

    // 앱 초기화 과정에서 필요한 것들을 처리한다.
    const initializeApp = async () => {
      try {
        await HealthService.initialize();
        await init(Config.AMPLITUDE_API_KEY, undefined, {
          minIdLength: 1,
        }).promise;
        await BackgroundGeolocation.ready({
          // Geolocation Options
          desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_HIGH,
          disableElasticity: true,
          locationAuthorizationRequest: 'WhenInUse',
          disableLocationAuthorizationAlert: true,
          showsBackgroundLocationIndicator: true, // iOS Only

          // Activity Recognition Options
          disableStopDetection: true,
          pausesLocationUpdatesAutomatically: false, // iOS Only
          activityType: BackgroundGeolocation.ACTIVITY_TYPE_FITNESS, // iOS Only

          // Persistence Options
          maxRecordsToPersist: 0,

          // Application Options
          preventSuspend: true, // iOS Only
          foregroundService: true, // Android Only
          notification: {
            channelName: '실시간 운동 알림',
            color: Colors.PRIMARY_BLUE,
            smallIcon: 'drawable/ic_stat_onesignal_default',
            title: 'Peak',
            text: '사용자 활동 인식 중입니다.',
            priority: BackgroundGeolocation.NOTIFICATION_PRIORITY_MIN,
          }, // Android Only

          // Logging & Debug Options
          debug: __DEV__,
          logLevel:
            Config.APP_ENV === 'development'
              ? BackgroundGeolocation.LOG_LEVEL_VERBOSE
              : BackgroundGeolocation.LOG_LEVEL_ERROR,
        });

        if (__DEV__) {
          OneSignal.Debug.setLogLevel(LogLevel.Verbose);
        }
        OneSignal.initialize(Config.ONE_SIGNAL_APP_ID);

        await loginWithToken();

        // DB 테이블에 있는 모든 데이터 삭제
        // await database.write(async () => {
        //   await database.adapter.unsafeExecute({
        //     sqls: [
        //       [`DELETE FROM ${DatabaseTableName.LOCATIONS}`, []],
        //       [`DELETE FROM ${DatabaseTableName.PACES}`, []],
        //       [`DELETE FROM ${DatabaseTableName.STEP_COUNTS}`, []],
        //       [`DELETE FROM ${DatabaseTableName.WORKOUTS}`, []],
        //     ],
        //   });
        // });
      } catch (error) {
        // TODO: 뭔가 처리를 해야 할지...
      } finally {
        setInitialized(true);
        await BootSplash.hide({ fade: true });
        track(LoggingEvents.InitializedApp);
      }
    };

    initializeApp();
  }, [initialized, setAppFlow, queryClient, loginWithToken, database]);

  const handleReady = () => {
    routeNameRef.current = navigationRef.current?.getCurrentRoute()?.name;
  };

  const handleStateChange = (state: NavigationState | undefined) => {
    if (!state) {
      return;
    }

    const currentRoute = navigationRef.current?.getCurrentRoute();
    if (!currentRoute) {
      return;
    }

    const previousRouteName = routeNameRef.current;
    const currentRouteName = currentRoute.name as RouteNames;

    if (previousRouteName !== currentRouteName) {
      routeNameRef.current = currentRouteName;

      switch (currentRouteName) {
        case RouteNames.Course: {
          track(LoggingEvents.ViewedCourseTabPage);
          break;
        }

        default:
          break;
      }
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <BottomSheetModalProvider>
        <KeyboardProvider>
          <BugsnagNavigationContainer ref={navigationRef} onReady={handleReady} onStateChange={handleStateChange}>
            <PopupProvider>
              <ToastProvider>
                <RootStackNavigator initialized={initialized} />
              </ToastProvider>
            </PopupProvider>
          </BugsnagNavigationContainer>
        </KeyboardProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
