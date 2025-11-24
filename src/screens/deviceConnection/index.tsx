import DeviceAPI from '@apis/DeviceAPI';
import Loading from '@components/Loading';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import { UserDeviceType } from '@constants/index';
import usePopup from '@hooks/usePopup';
import styles from '@screens/deviceConnection/styles';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Image, Linking, Platform, Switch, Text, View } from 'react-native';
import { useToast } from '@components/Toast/ToastContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tr } from '@utils/intl';
import Button from '@components/Button';
import { sp } from '@utils/index';
import { useEffect, useState } from 'react';
import HealthService from '@services/HealthService';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import { useRecoilState } from 'recoil';
import { produce } from 'immer';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import Config from 'react-native-config';
import useAppState from '@hooks/useAppState';
import NativeUtil from '@utils/NativeUtil';

const appIcon = {
  garmin: require('@images/app_icon_garmin.png'),
  samsungHealth: require('@images/app_icon_samsung_health.png'),
  healthConnect: require('@images/app_icon_health_connect.png'),
};

const DeviceConnectionScreen = () => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const popup = usePopup();
  const toast = useToast();
  const [deviceConfig, setDeviceConfig] = useRecoilState(deviceConfigState);
  const [healthConnectConnected, setHealthConnectConnected] = useState<boolean>(false);
  const [isHealthConnectAvailable, setHealthConnectAvailable] = useState<boolean>(false);

  const appState = useAppState();

  useEffect(() => {
    if (Platform.OS === 'android') {
      HealthService.isAvailable().then(setHealthConnectAvailable);
    }

    HealthService.hasAllPermissions().then(setHealthConnectConnected);
  }, [appState, healthConnectConnected]);

  const disconnectMutation = useMutation<{}, AxiosError<{}>, number>({
    mutationKey: ['disconnect-device'],
    mutationFn: DeviceAPI.disconnectDevice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connected-devices'] });
      toast.show(tr('toast.garmin.disconnected'));
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ['connected-devices'],
    queryFn: DeviceAPI.getConnectedDevices,
  });

  const garminDevice = data?.find(d => d.type === UserDeviceType.Garmin);

  const handleDisconnectPress = () => {
    if (!garminDevice) {
      track(LoggingEvents.StartedGarminIntegration);
      Linking.openURL(`${Config.API_HOST}/garmin/v1/connect`);
      return;
    }

    popup.open({
      title: tr('popup.garmin.disconnect.title'),
      message: tr('popup.garmin.disconnect.message'),
      alignButtons: 'horizontal',
      buttons: [
        {
          text: tr('popup.button.cancel'),
        },
        {
          text: tr('popup.button.disconnect'),
          isActive: true,
          onPress: () => {
            if (garminDevice?.id) {
              disconnectMutation.mutate(garminDevice.id);
            }
          },
        },
      ],
    });
  };

  const handleHealthConnectPress = async () => {
    try {
      await HealthService.requestPermission();
    } catch {
      // TODO: error handling...
    }
  };

  const handleSamsungHealthSettingPress = () => {
    try {
      if (deviceConfig.showSamsungHealthPopup) {
        setDeviceConfig(
          produce(draft => {
            draft.showSamsungHealthPopup = false;
          }),
        );

        popup.open({
          title: tr('popup.samsung.health.title'),
          message: tr('popup.samsung.health.message'),
          buttons: [
            {
              text: tr('button.ok'),
              isActive: true,
              onPress: () => {
                NativeUtil.openSamsungHealthSettings();
              },
            },
          ],
        });

        return;
      }

      NativeUtil.openSamsungHealthSettings();
    } catch (e) {
      // TODO:
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingBottom: insets.bottom }]}>
        <Loading />
      </View>
    );
  }

  return (
    <View>
      <View style={styles.itemContainer}>
        <Image style={styles.icon} source={appIcon.garmin} />

        <View style={styles.itemCenter}>
          <Text style={styles.itemTitle}>Garmin Connect</Text>
          <Text style={styles.itemDesc}>{tr(garminDevice ? 'label.connected' : 'label.disconnected')}</Text>
        </View>

        <Touchable onPress={handleDisconnectPress}>
          <View pointerEvents="none">
            <Switch
              value={!!garminDevice}
              {...Platform.select({
                ios: {
                  trackColor: {
                    false: Colors.COOL_GREY_50,
                    true: Colors.PRIMARY_BLUE,
                  },
                  ios_backgroundColor: Colors.COOL_GREY_50,
                },
                android: {
                  thumbColor: Colors.WHITE,
                  trackColor: {
                    false: Colors.COOL_GREY_50,
                    true: Colors.PRIMARY_BLUE,
                  },
                },
              })}
            />
          </View>
        </Touchable>
      </View>

      {isHealthConnectAvailable && (
        <>
          <View style={styles.itemContainer}>
            <Image style={styles.icon} source={appIcon.healthConnect} />

            <View style={styles.itemCenter}>
              <Text style={styles.itemTitle}>헬스 커넥트</Text>
              <Text style={[styles.itemDesc, healthConnectConnected && { color: Colors.PRIMARY_BLUE }]}>
                {tr(healthConnectConnected ? 'label.connected' : 'label.disconnected')}
              </Text>
            </View>

            {!healthConnectConnected && (
              <Button
                style={styles.connectButton}
                labelStyle={styles.connectButtonLabel}
                onPress={handleHealthConnectPress}>
                {tr('button.connect')}
              </Button>
            )}
          </View>

          <View style={styles.itemContainer}>
            <Image style={styles.icon} source={appIcon.samsungHealth} />

            <View style={styles.itemCenter}>
              <Text style={styles.itemTitle}>삼성 헬스</Text>
              <Text
                style={[
                  styles.itemDesc,
                  { marginTop: sp(3) },
                  !healthConnectConnected && { color: Colors.PRIMARY_BLUE },
                ]}>
                {healthConnectConnected
                  ? '헬스 커넥트와 연결 '
                  : '삼성헬스와 연결을 원하시면 헬스 커넥트를 먼저 연결해주셔야해요.'}
              </Text>
            </View>

            {healthConnectConnected && (
              <Button
                style={styles.connectButton}
                labelStyle={styles.connectButtonLabel}
                onPress={handleSamsungHealthSettingPress}>
                {tr('button.setting')}
              </Button>
            )}
          </View>
        </>
      )}
    </View>
  );
};

export default DeviceConnectionScreen;
