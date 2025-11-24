import RouteNames from '@constants/RouteNames';
import useCurrentWorkout from '@hooks/useCurrentWorkout';
import usePopup from '@hooks/usePopup';
import BottomTabBarButton from '@navigators/BottomTabBarButton';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { Route } from '@react-navigation/native';
import GeolocationService from '@services/GeolocationService';
import NativeUtil from '@utils/NativeUtil';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { Animated, StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const BottomTabBarHeight = sp(64);

type Props = BottomTabBarProps & {
  style?: Animated.WithAnimatedValue<StyleProp<ViewStyle>>;
};

const BottomTabBar = ({ state, navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const popup = usePopup();
  const currentWorkout = useCurrentWorkout();

  const { routes } = state;

  const cuurentRoute = routes[state.index];

  const handlePress = (route: Route<string>) => () => {
    const focused = route.key === cuurentRoute.key;
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!focused && !event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  const handleLongPress = (route: Route<string>) => () => {
    navigation.emit({
      type: 'tabLongPress',
      target: route.key,
    });
  };

  const handleStartPress = async () => {
    try {
      const status = await GeolocationService.requestAuthorization();
      let initialPosition: [number, number] = [127.010677, 37.4899087]; // 하품 싱글즈 위치

      if (status === 3 || status === 4) {
        try {
          const { coords } = await GeolocationService.getCurrentPosition({
            timeout: 1,
            maximumAge: 5000,
          });
          initialPosition = [coords.longitude, coords.latitude];
        } catch {}
      }

      if (Platform.OS === 'ios') {
        navigation.navigate(RouteNames.Workout, { initialPosition });
        return;
      }

      const enabled = await NativeUtil.isBatteryOptEnabled();
      if (currentWorkout || !enabled) {
        navigation.navigate(RouteNames.Workout, { initialPosition });
        return;
      }

      popup.open({
        title: tr('popup.battery.optimization.title'),
        message: tr('popup.battery.optimization.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
            onPress: () => {
              navigation.navigate(RouteNames.Workout, { initialPosition });
            },
          },
          {
            text: tr('popup.button.ok'),
            isActive: true,
            onPress: () => {
              NativeUtil.requestDisableBatteryOptimization().finally(() => {
                navigation.navigate(RouteNames.Workout, { initialPosition });
              });
            },
          },
        ],
      });
    } catch (error) {
      // TODO: 에러 핸들링을 어떻게 할지 고민 필요
    }
  };

  return (
    <View style={{ paddingBottom: insets.bottom }}>
      <View style={styles.tabBar}>
        <BottomTabBarButton
          iconType={'home'}
          focused={routes[0].name === cuurentRoute.name}
          onPress={handlePress(routes[0])}
          onLongPress={handleLongPress(routes[0])}
        />

        <BottomTabBarButton
          iconType={'location'}
          focused={routes[1].name === cuurentRoute.name}
          onPress={handlePress(routes[1])}
          onLongPress={handleLongPress(routes[1])}
        />

        <BottomTabBarButton iconType={'workout'} onPress={handleStartPress} />

        <BottomTabBarButton
          iconType={'bookmark'}
          focused={routes[2].name === cuurentRoute.name}
          onPress={handlePress(routes[2])}
          onLongPress={handleLongPress(routes[2])}
        />

        <BottomTabBarButton
          iconType={'settings'}
          focused={routes[3].name === cuurentRoute.name}
          onPress={handlePress(routes[3])}
          onLongPress={handleLongPress(routes[3])}
        />
      </View>

      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255, 255, 255, 0)', 'rgba(93, 112, 140, 0.05)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradation}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    height: BottomTabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
  },

  gradation: {
    position: 'absolute',
    top: -sp(10),
    left: 0,
    right: 0,
    height: sp(10),
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export default BottomTabBar;
