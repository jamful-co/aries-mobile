import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { produce } from 'immer';
import React, { useEffect, useState } from 'react';
import type { LayoutRectangle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolate,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { NavigationState, SceneRendererProps } from 'react-native-tab-view';

export interface Route {
  key: 'video' | 'image';
  title: string;
}

interface Props extends SceneRendererProps {
  navigationState: NavigationState<Route>;
}

const CustomTabBar = ({ navigationState, jumpTo }: Props) => {
  const [itemLayouts, setItemLayouts] = useState<LayoutRectangle[]>(() => {
    return navigationState.routes.map(_ => ({ width: 0, height: 0, x: 0, y: 0 }));
  });

  const offset = useSharedValue(0);
  const inputRange = navigationState.routes.map((_, i) => i);
  const currentIndex = navigationState.index;

  useEffect(() => {
    offset.value = withTiming(currentIndex, {
      duration: 200,
    });
  }, [currentIndex, offset]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: interpolate(
        offset.value,
        inputRange,
        itemLayouts.map(l => l.width),
        Extrapolate.CLAMP,
      ),
      transform: [
        {
          translateX: interpolate(
            offset.value,
            inputRange,
            itemLayouts.map(l => l.x),
            Extrapolate.CLAMP,
          ),
        },
      ],
    };
  }, [itemLayouts]);

  return (
    <View style={styles.container}>
      <View style={styles.items}>
        <Animated.View style={[styles.indicator, animatedStyle]} />

        {navigationState.routes.map((route, i) => {
          const focused = navigationState.index === i;

          return (
            <Touchable
              onLayout={({ nativeEvent }) => {
                setItemLayouts(prev =>
                  produce(prev, draft => {
                    draft[i] = nativeEvent.layout;
                  }),
                );
              }}
              key={`tabBarItem-${i}`}
              style={styles.tabBarItem}
              onPress={() => {
                jumpTo(route.key);
              }}>
              <Text style={[styles.tabBarItemText, focused && { color: Colors.WHITE }]}>{route.title}</Text>
            </Touchable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: sp(36),
    alignItems: 'center',
    marginBottom: sp(20),
  },

  items: {
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(20),
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },

  indicator: {
    position: 'absolute',
    backgroundColor: Colors.PRIMARY_BLUE,
    borderRadius: sp(20),
    height: '100%',
  },

  tabBarItem: {
    paddingHorizontal: sp(20),
    justifyContent: 'center',
    alignSelf: 'stretch',
  },

  tabBarItemText: {
    ...Fonts.b2B,
    color: Colors.COOL_GREY_50,
  },
});

export default CustomTabBar;
