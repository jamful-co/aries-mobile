import { track } from '@amplitude/analytics-react-native';
import Button from '@components/Button';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import { deviceConfigState } from '@recoils/deviceConfig.recoil';
import HealthService from '@services/HealthService';
import Close from '@svgs/Close';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { produce } from 'immer';
import { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { useSetRecoilState } from 'recoil';

const garminIcon = require('@images/app_icon_garmin.png');
const samsungHealthIcon = require('@images/app_icon_samsung_health.png');

const DeviceConnectBanner = () => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.DeviceConnection>['navigation']>();

  const setDeviceConfig = useSetRecoilState(deviceConfigState);
  const [isHealthConnectAvailable, setIsHealthConnectAvailable] = useState<boolean>(false);
  const [ready, setReady] = useState<boolean>(Platform.OS === 'ios');

  useEffect(() => {
    if (Platform.OS === 'ios') {
      return;
    }

    HealthService.isHealthConnectAvailable().then(isAvailable => {
      setIsHealthConnectAvailable(isAvailable);
      setReady(true);
    });
  }, []);

  const handleConnectPress = () => {
    track(LoggingEvents.PressedDeviceIntegrationBanner, {
      platform: Platform.OS,
    });

    setDeviceConfig(
      produce(draft => {
        draft.showDeviceConnectBanner = false;
      }),
    );
    navigation.navigate(RouteNames.DeviceConnection);
  };

  const handleClosePress = () => {
    setDeviceConfig(
      produce(draft => {
        draft.showDeviceConnectBanner = false;
      }),
    );
  };

  if (!ready) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={{ marginVertical: sp(8), paddingLeft: sp(isHealthConnectAvailable ? 20 : 10) }}>
        <Image style={styles.appIcon} source={garminIcon} />
        {isHealthConnectAvailable && (
          <Image
            style={[
              styles.appIcon,
              {
                position: 'absolute',
                top: 0,
                right: sp(20),
                bottom: 0,
                zIndex: -1,
              },
            ]}
            source={samsungHealthIcon}
          />
        )}
      </View>

      <Text style={styles.text} lineBreakStrategyIOS={'hangul-word'}>
        {tr(
          Platform.select({
            ios: 'banner.device.connect.ios',
            default: isHealthConnectAvailable ? 'banner.device.connect.aos' : 'banner.device.connect.ios',
          }),
        )}
      </Text>

      <Button style={styles.connectButton} labelStyle={styles.connectButtonLabel} onPress={handleConnectPress}>
        {tr('button.connect')}
      </Button>

      <Touchable style={styles.closeButton} onPress={handleClosePress}>
        <Close size={sp(20)} color={Colors.COOL_GREY_50} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: sp(20),
    marginBottom: sp(20),
    alignItems: 'center',
    height: sp(64),
    borderRadius: sp(16),
    backgroundColor: Colors.WHITE,
    ...Platform.select({
      ios: {
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: 'rgba(0, 0, 0, 0.12)',
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(2, 41, 100, 0.08)',
        shadowOpacity: 1,
      },
      default: {
        marginTop: sp(2),
        elevation: 1,
      },
    }),
  },

  appIcon: {
    width: sp(52),
    height: sp(52),
  },

  text: {
    flex: 1,
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginRight: sp(12),
  },

  connectButton: {
    alignSelf: 'center',
    height: sp(36),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_20,
  },

  connectButtonLabel: {
    marginHorizontal: sp(12),
    color: Colors.PRIMARY_BLUE,
  },

  closeButton: {
    marginHorizontal: sp(12),
  },
});

export default DeviceConnectBanner;
