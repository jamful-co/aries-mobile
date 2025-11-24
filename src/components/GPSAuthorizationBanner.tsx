import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import ChevronRight from '@svgs/ChevronRight';
import { sp } from '@utils/index';
import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Touchable from './Touchable';
import { openSettings } from 'react-native-permissions';
import usePopup from '@hooks/usePopup';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import BackgroundGeolocation from 'react-native-background-geolocation';
import { tr } from '@utils/intl';
import useAppState from '@hooks/useAppState';

const GPSAuthorizationBanner = (): JSX.Element => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const showBanner = useSharedValue(false);
  const appState = useAppState();

  const height = insets.top + sp(68);

  useEffect(() => {
    BackgroundGeolocation.getProviderState(state => {
      showBanner.value = state.status === BackgroundGeolocation.AUTHORIZATION_STATUS_DENIED;
    });
  }, [showBanner, appState]);

  const handlePress = (): void => {
    popup.open({
      title: tr('popup.location.permission.title'),
      message: tr('popup.location.permission.message'),
      alignButtons: 'horizontal',
      buttons: [
        {
          text: tr('popup.button.cancel'),
        },
        {
          text: tr('popup.button.gotosetting'),
          isActive: true,
          onPress: () => {
            openSettings().catch(() => {});
          },
        },
      ],
    });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withTiming(showBanner.value ? 0 : -height, {
            duration: 500,
          }),
        },
      ],
      opacity: withTiming(showBanner.value ? 1 : 0, {
        duration: 500,
      }),
    };
  }, [showBanner.value]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          height,
          paddingTop: insets.top,
        },
        animatedStyle,
      ]}>
      <Touchable activeOpacity={0.8} style={styles.meta} onPress={handlePress}>
        <Image source={require('@images/location.png')} />

        <View style={styles.middleColumn}>
          <Text style={styles.title}>{tr('banner.gps.auth.title')}</Text>
          <Text style={styles.subtitle}>{tr('banner.gps.auth.message')}</Text>
        </View>

        <View style={styles.rightColumn}>
          <ChevronRight color={Colors.WHITE} size={16} />
        </View>
      </Touchable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.PRIMARY_BLUE,
  },

  meta: {
    padding: sp(12),
    flexDirection: 'row',
  },

  middleColumn: {
    marginLeft: sp(4),
  },

  title: {
    ...Fonts.b1B,
    color: Colors.WHITE,
  },

  subtitle: {
    ...Fonts.b2R,
    color: Colors.COOL_GREY_20,
  },

  rightColumn: {
    flex: 1,
    alignSelf: 'center',
    alignItems: 'flex-end',
  },
});

export default GPSAuthorizationBanner;
