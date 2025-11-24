import { track } from '@amplitude/analytics-react-native';
import Button from '@components/Button';
import TeleportView from '@components/TeleportView';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import useBackHandler from '@hooks/useBackHandler';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import HealthService from '@services/HealthService';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { produce } from 'immer';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { Animated, Image, LayoutAnimation, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSetRecoilState } from 'recoil';

const garmingIcon = require('@images/app_icon_garmin.png');
const samsungHealthIcon = require('@images/app_icon_samsung_health.png');

export interface DeviceConnectPopupMethods {
  show: (duration?: number) => void;
}

const DeviceConnectPopup: ForwardRefRenderFunction<DeviceConnectPopupMethods> = (_, ref) => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.DeviceConnection>['navigation']>();
  const [isShow, setIsShow] = useState(false);
  const dimensions = useWindowDimensions();
  const setDeviceConfig = useSetRecoilState(deviceConfigState);

  const [isHealthConnectAvailable, setIsHealthConnectAvailable] = useState<boolean>(false);

  useBackHandler(() => {
    if (!isShow) {
      return false;
    }

    return true;
  });

  useEffect(() => {
    HealthService.isHealthConnectAvailable().then(setIsHealthConnectAvailable);
  }, []);

  const setAnimationConfig = useCallback((show: boolean) => {
    LayoutAnimation.configureNext({
      duration: 300,
      ...(show
        ? {
            create: { type: 'linear', property: 'opacity' },
          }
        : {
            delete: { type: 'linear', property: 'opacity' },
          }),
    });
  }, []);

  const showPopup = useCallback(() => {
    setAnimationConfig(true);
    setIsShow(true);
  }, [setAnimationConfig]);

  const closePopup = useCallback(() => {
    setAnimationConfig(false);
    setDeviceConfig(
      produce(draft => {
        draft.showDeviceConnectPopup = false;
        draft.showDeviceConnectBanner = true;
      }),
    );
    setIsShow(false);
  }, [setAnimationConfig, setDeviceConfig]);

  useImperativeHandle(
    ref,
    () => {
      return {
        show: showPopup,
        close: closePopup,
      };
    },
    [closePopup, showPopup],
  );

  if (!isShow) {
    return;
  }

  const handleLaterPress = () => {
    closePopup();
  };

  const handleConnectPress = () => {
    track(LoggingEvents.PressedDeviceIntegrationPopup, {
      platform: Platform.OS,
    });

    closePopup();
    navigation.navigate(RouteNames.DeviceConnection);
  };

  return (
    <TeleportView style={styles.container}>
      <Animated.View style={styles.container}>
        <View style={styles.background} />

        <View style={[styles.inner, { width: dimensions.width - sp(29) * 2 }]}>
          <View style={{ flexDirection: 'row' }}>
            {isHealthConnectAvailable && <Image style={styles.appIcon} source={samsungHealthIcon} />}
            <Image style={styles.appIcon} source={garmingIcon} />
          </View>

          <View style={{ marginTop: sp(2), marginBottom: sp(13) }}>
            <Text style={styles.text}>
              {tr(
                Platform.select({
                  ios: 'popup.device.connect.ios.title',
                  default: isHealthConnectAvailable
                    ? 'popup.device.connect.aos.title'
                    : 'popup.device.connect.ios.title',
                }),
              )}
            </Text>
            <Text style={styles.text}>{tr('popup.device.connect.message')}</Text>
          </View>

          <View style={{ flexDirection: 'row' }}>
            <Button
              style={[styles.button, { backgroundColor: Colors.COOL_GREY_20 }]}
              labelStyle={{ color: Colors.PRIMARY_BLUE }}
              onPress={handleLaterPress}>
              {tr('popup.button.later')}
            </Button>
            <View style={{ width: sp(12) }} />
            <Button style={styles.button} onPress={handleConnectPress}>
              {tr('popup.button.connect')}
            </Button>
          </View>
        </View>
      </Animated.View>
    </TeleportView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.BLACK,
    opacity: 0.5,
  },

  inner: {
    backgroundColor: Colors.WHITE,
    padding: sp(22),
    borderRadius: sp(16),
    alignItems: 'center',
  },

  appIcon: {
    width: sp(80),
    height: sp(80),
  },

  text: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
  },

  button: {
    flex: 1,
  },
});

export default forwardRef(DeviceConnectPopup);
