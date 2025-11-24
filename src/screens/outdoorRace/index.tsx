import Button from '@components/Button';
import type { Route } from '@screens/outdoorRace/CustomTabBar';
import CustomTabBar from '@screens/outdoorRace/CustomTabBar';
import RaceScheduleScene from '@screens/outdoorRace/RaceScheduleScene';
import styles from '@screens/outdoorRace/styles';
import { sp } from '@utils/index';
import { useEffect, useState } from 'react';
import { Linking, Platform, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SceneRendererProps } from 'react-native-tab-view';
import { TabView } from 'react-native-tab-view';
import { useRecoilState } from 'recoil';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { produce } from 'immer';
import type { PushSetting } from '@apis/NotificationAPI';
import NotificationAPI from '@apis/NotificationAPI';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import usePopup from '@hooks/usePopup';
import useNotificationStatus from '@hooks/useNotificationStatus';
import type { MainStackScreenProps } from '@navigators/types';
import type RouteNames from '@constants/RouteNames';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import { useToast } from '@components/Toast/ToastContext';
import { tr } from '@utils/intl';
import { AuthorizationStatus } from '@services/PedometerService';
import { OneSignal } from 'react-native-onesignal';

const OutdoorRaceScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.OutdoorRace>) => {
  const insets = useSafeAreaInsets();
  const layout = useWindowDimensions();
  const toast = useToast();
  const [, setDeviceConfig] = useRecoilState(deviceConfigState);

  const [routes] = useState<Route[]>([
    { key: 'allowMarathonPush', title: tr('notification.race.marathon'), raceType: 'marathon' },
    { key: 'allowCyclingPush', title: tr('notification.race.biking'), raceType: 'cycling' },
    { key: 'allowTrailRunningPush', title: tr('notification.race.trail'), raceType: 'trailRunning' },
    { key: 'allowTrackingHikingPush', title: tr('notification.race.tracking.hiking'), raceType: 'trackingHiking' },
  ]);
  const [index, setIndex] = useState(() => {
    const raceType = route.params?.raceType ?? 'marathon';
    const initialIndex = routes.findIndex(r => r.raceType === raceType);
    return initialIndex < 0 ? 0 : initialIndex;
  });
  const [order, setOrder] = useState<OutdoorRaceScheduleOrder>('start');

  const popup = usePopup();
  const status = useNotificationStatus();

  useEffect(() => {
    navigation.setOptions({ title: route.params.title });
  }, [navigation, route.params.title]);

  const { data: pushSettings, refetch } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: NotificationAPI.getNotificationSettings,
  });

  const updateNotificationSettingsMutation = useMutation<PushSetting, AxiosError<PushSetting>, Partial<PushSetting>>({
    mutationKey: ['update-notification-settings'],
    mutationFn: params => NotificationAPI.updateNotificationSettings(params),
    onSuccess: () => {
      refetch();

      toast.show(tr('toast.notification.on'));
    },
  });

  const authorizationStatus = useNotificationStatus();

  const handleNotificationPress = (pushKey: keyof PushSetting) => async () => {
    try {
      track(LoggingEvents.PressedCompetitionNotification, {
        'workout type': routes[index].raceType.toLowerCase(),
      });

      if (updateNotificationSettingsMutation.isPending) {
        return;
      }

      if (authorizationStatus === AuthorizationStatus.notDetermined) {
        const permitted = await OneSignal.Notifications.requestPermission(false);
        if (Platform.OS === 'android') {
          setDeviceConfig(
            produce(draft => {
              draft.isAndroidNotificationPermissionDetermined = true;
            }),
          );
        }

        if (permitted) {
          updateNotificationSettingsMutation.mutate({ [pushKey]: true });
          return;
        }
      }

      if (authorizationStatus === AuthorizationStatus.denied) {
        popup.open({
          title: tr('popup.outdoor.race.title'),
          message: tr('popup.outdoor.race.meesage'),
          alignButtons: 'horizontal',
          buttons: [
            { text: tr('popup.button.cancel') },
            {
              text: tr('popup.button.gotosetting'),
              isActive: true,
              onPress: () => {
                updateNotificationSettingsMutation.mutate({ [pushKey]: true });
                Linking.openSettings();
              },
            },
          ],
        });
      }

      updateNotificationSettingsMutation.mutate({ [pushKey]: true });
    } catch {}
  };

  const renderScene = (
    sceneProps: SceneRendererProps & {
      route: Route;
    },
  ) => {
    return <RaceScheduleScene {...sceneProps} order={order} setOrder={setOrder} />;
  };

  return (
    <View style={styles.container}>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        renderTabBar={props => <CustomTabBar {...props} />}
        animationEnabled={false}
        swipeEnabled={false}
        lazy={true}
      />

      {/* 알리 받기 버튼 */}
      {(status !== AuthorizationStatus.authorized || pushSettings?.[routes[index].key] === false) && (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: insets.bottom + sp(12),
            },
          ]}>
          <Button onPress={handleNotificationPress(routes[index].key)}>
            {tr('outdoor.button.schedule.notification', { workout: routes[index].title })}
          </Button>
        </View>
      )}
    </View>
  );
};

export default OutdoorRaceScreen;
