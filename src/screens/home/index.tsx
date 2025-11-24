import { Linking, Platform, View } from 'react-native';
import styles from './styles';
import { useEffect } from 'react';
import PeakLogo from '@components/PeakLogo';
import ProcessingBanner from '@components/ProcessingBanner';
import FeedList from '@screens/home/FeedList';
import { UserDeviceType } from '@constants/index';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UserDevice } from '@apis/DeviceAPI';
import DeviceAPI from '@apis/DeviceAPI';
import { useToast } from '@components/Toast/ToastContext';
import type { AxiosError } from 'axios';
import { useSetRecoilState } from 'recoil';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { produce } from 'immer';
import WorkoutService from '@services/WorkoutService';
import useMeQuery from '@hooks/useMeQuery';
import RefreshToken from '@screens/home/RefreshToken';
import NotificationEvent from '@screens/home/NotificationEvent';
import LoggingEvents from '@constants/LoggingEvents';
import { track } from '@amplitude/analytics-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DeeplinkEvent from '@screens/home/DeeplinkEvent';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

const HomeScreen = (): JSX.Element => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const setDeviceConfig = useSetRecoilState(deviceConfigState);
  const insets = useSafeAreaInsets();

  const user = useMeQuery();

  useEffect(() => {
    WorkoutService.syncWorkouts(
      Platform.select({
        ios: user?.lastAppleHealthSyncedAt,
        default: user?.lastHealthConnectSyncedAt,
      }),
    ).then(success => {
      if (!success) {
        return;
      }

      queryClient.invalidateQueries({ queryKey: queries.users.me.queryKey });
    });
  }, [queryClient, user?.lastAppleHealthSyncedAt, user?.lastHealthConnectSyncedAt]);

  useEffect(() => {
    WorkoutService.restore();
  }, []);

  useEffect(() => {
    const subscription = WorkoutService.onHealthStoreUpdated(() => {
      try {
        const lastSyncDate = user?.lastAppleHealthSyncedAt;
        if (!lastSyncDate) {
          return;
        }

        WorkoutService.syncWorkouts(lastSyncDate);
      } catch {}
    });

    return () => {
      subscription.remove();
    };
  }, [queryClient, user?.lastAppleHealthSyncedAt]);

  const connectGarminMutation = useMutation<UserDevice, AxiosError<UserDevice>, string>({
    mutationKey: ['connect-garmin'],
    mutationFn: DeviceAPI.connectGarminDevice,
    onSuccess: () => {
      setDeviceConfig(
        produce(draft => {
          draft.showDeviceConnectBanner = false;
        }),
      );
      queryClient.invalidateQueries({ queryKey: ['connected-devices'] });
      toast.show(tr('toast.garmin.connected'));
      track(LoggingEvents.CompletedGarminIntegration);
    },
  });

  useEffect(() => {
    const subscription = Linking.addEventListener('url', async ({ url }) => {
      const { hostname, protocol, searchParams } = new URL(url);

      if (!protocol.includes('peakapp')) {
        return;
      }

      if (hostname !== 'connect') {
        return;
      }

      const accessToken = searchParams.get('accessToken');
      if (searchParams.get('provider') === UserDeviceType.Garmin && accessToken) {
        setTimeout(() => {
          connectGarminMutation.mutate(accessToken);
        }, 200);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [connectGarminMutation, queryClient]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <RefreshToken />
      <NotificationEvent />
      <DeeplinkEvent />

      <View style={styles.headerContainer}>
        <PeakLogo style={styles.logo} textWidth={52} textHeight={19} />
      </View>

      <ProcessingBanner />

      <FeedList />
    </View>
  );
};

export default HomeScreen;
