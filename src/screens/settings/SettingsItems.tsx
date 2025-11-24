import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import { showWebView } from '@routes/Settings';
import VoiceGuideService from '@services/VoiceGuideService';
import Bell from '@svgs/Bell';
import HelpCenter from '@svgs/HelpCenter';
import VoiceGuide from '@svgs/VoiceGuide';
import Watch from '@svgs/Watch';
import { Locked, Location, Info, Document, ChevronRight, Settings } from '@svgs/index';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';

const SettingsItems = (): JSX.Element => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.Settings>['navigation']>();
  const appVersion = DeviceInfo.getVersion();

  const items = useMemo(() => {
    let result: { icon: JSX.Element; title: string; subDirectory?: string }[] = [
      {
        icon: <Watch size={sp(20)} />,
        title: tr('settings.label.device.connection'),
        subDirectory: 'connection',
      },
      {
        icon: <Bell size={sp(20)} />,
        title: tr('settings.label.notification'),
        subDirectory: 'notification',
      },
    ];

    if (VoiceGuideService.isAvailable) {
      result = result.concat({
        icon: <VoiceGuide size={sp(20)} />,
        title: tr('settings.label.voice.guide'),
        subDirectory: 'voice-guide',
      });
    }

    result = result.concat([
      {
        icon: <Document size={sp(20)} />,
        title: tr('settings.label.tos'),
        subDirectory: 'tos',
      },
      {
        icon: <Locked size={sp(20)} />,
        title: tr('settings.label.privacy'),
        subDirectory: 'privacy',
      },
      {
        icon: <Location size={sp(20)} />,
        title: tr('settings.label.tos.location'),
        subDirectory: 'location',
      },
      {
        icon: <HelpCenter size={sp(20)} />,
        title: tr('settings.label.help.center'),
        subDirectory: 'help-center',
      },
      {
        icon: <Info size={sp(20)} />,
        title: tr('settings.label.version'),
      },
    ]);

    if (Config.APP_ENV === 'development') {
      result = result.concat({
        icon: <Settings size={sp(20)} color={Colors.PRIMARY_BLUE} />,
        title: tr('settings.label.developer'),
        subDirectory: 'developer',
      });
    }

    return result;
  }, []);

  const handlePress = (idx: number) => (): void => {
    const { subDirectory, title } = items[idx];

    switch (subDirectory) {
      case 'developer':
        navigation.navigate(RouteNames.Developer);
        return;

      case 'connection':
        navigation.navigate(RouteNames.DeviceConnection);
        return;

      case 'help-center':
        showWebView({ title, url: 'https://peakapp.zendesk.com/hc/ko' });
        return;

      case 'notification':
        navigation.navigate(RouteNames.Notification);
        return;

      case 'voice-guide':
        navigation.navigate(RouteNames.VoiceGuide);
        return;

      default:
        showWebView({ title, url: `${Config.WEB_HOST}/policy/${subDirectory}` });
    }
  };

  return (
    <>
      {items.map((item, idx) => (
        <Touchable disabled={!item.subDirectory} key={idx} style={styles.container} onPress={handlePress(idx)}>
          <View style={styles.iconCircle}>{item.icon}</View>

          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>

          <View style={styles.right}>
            {item.subDirectory ? (
              <ChevronRight size={20} color={Colors.COOL_GREY_50} />
            ) : (
              <Text style={styles.appVersion}>{`(V ${appVersion})`}</Text>
            )}
          </View>
        </Touchable>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: sp(72),
    alignItems: 'center',
  },

  iconCircle: {
    width: sp(40),
    height: sp(40),
    borderRadius: sp(20),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.COOL_GREY_20,
  },

  title: {
    flex: 1,
    marginLeft: sp(16),
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  right: {
    alignItems: 'flex-end',
  },

  appVersion: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },
});

export default SettingsItems;
