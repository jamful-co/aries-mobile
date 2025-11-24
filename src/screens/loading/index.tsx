import type {
  StackCardInterpolatedStyle,
  StackCardInterpolationProps,
  StackNavigationOptions,
} from '@react-navigation/stack';
import {
  FadeInFromBottomAndroidSpec,
  FadeOutToBottomAndroidSpec,
} from '@react-navigation/stack/src/TransitionConfigs/TransitionSpecs';
import conditional from '@react-navigation/stack/src/utils/conditional';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Colors from '@constants/Colors';

const LoadingScreen = (): JSX.Element => {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={Colors.PRIMARY_BLUE} size="small" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
});

export const LoadingScreenOptions = (): StackNavigationOptions => {
  return {
    animationEnabled: true,
    transitionSpec: {
      open: FadeInFromBottomAndroidSpec,
      close: FadeOutToBottomAndroidSpec,
    },
    cardStyleInterpolator: ({ current, closing }: StackCardInterpolationProps): StackCardInterpolatedStyle => {
      return {
        cardStyle: {
          opacity: conditional(
            closing,
            current.progress,
            current.progress.interpolate({
              inputRange: [0, 0.5, 0.9, 1],
              outputRange: [0, 0.25, 0.7, 1],
            }),
          ),
        },
      };
    },
  };
};

export default LoadingScreen;
