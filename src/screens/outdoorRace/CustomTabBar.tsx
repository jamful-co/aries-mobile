import type { PushSetting } from '@apis/NotificationAPI';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import React, { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NavigationState, SceneRendererProps } from 'react-native-tab-view';

export type Route = {
  key: keyof PushSetting;
  title: string;
  raceType: OutdoorRaceType;
};

interface Props extends SceneRendererProps {
  navigationState: NavigationState<Route>;
}

const CustomTabBar = ({ navigationState, jumpTo }: Props) => {
  const scrollRef = useRef<ScrollView>(null);
  const currentIndex = navigationState.index;

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.list}
        contentContainerStyle={styles.listContentContainer}
        horizontal={true}
        showsHorizontalScrollIndicator={false}>
        {navigationState.routes.map((route, i) => {
          const focused = currentIndex === i;

          return (
            <Touchable
              key={`tabBarItem-${i}`}
              style={[
                styles.tabBarItem,
                focused && styles.tabBarItemFocused,
                i < navigationState.routes.length - 1 && { marginRight: sp(8) },
              ]}
              onPress={() => {
                if (i === 0) {
                  scrollRef.current?.scrollTo({ x: 0 });
                } else if (i === navigationState.routes.length - 1) {
                  scrollRef.current?.scrollToEnd();
                }
                jumpTo(route.key);
              }}>
              <Text style={[styles.tabBarItemText, focused && { color: Colors.WHITE }]}>{route.title}</Text>
            </Touchable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: sp(38),
    alignItems: 'center',
    marginVertical: sp(10),
  },

  list: {
    height: '100%',
  },

  listContentContainer: {
    paddingHorizontal: sp(20),
  },

  tabBarItem: {
    borderRadius: sp(8),
    minWidth: sp(90),
    paddingHorizontal: sp(12),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.COOL_GREY_20,
  },

  tabBarItemFocused: {
    backgroundColor: Colors.PRIMARY_BLUE,
  },

  tabBarItemText: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default CustomTabBar;
