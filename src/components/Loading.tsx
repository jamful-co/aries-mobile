/**
 * Reference:
 * https://github.com/oblador/react-native-progress/blob/master/CircleSnail.js
 */

import Arc from '@components/Arc';
import Colors from '@constants/Colors';
import React, { useCallback, useEffect, useRef } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, Easing } from 'react-native';
import { LinearGradient, Stop, Svg } from 'react-native-svg';
import { sp } from '@utils/index';

const AnimatedArc = Animated.createAnimatedComponent(Arc);

const MIN_ARC_ANGLE = 0.1;
const MAX_ARC_ANGLE = 1.5 * Math.PI;

export interface LoadingProps {
  animating?: boolean;
  color?: string;
  direction?: 'clockwise' | 'counter-clockwise';
  duration?: number;
  hidesWhenStopped?: boolean;
  size?: number;
  spinDuration?: number;
  style?: StyleProp<ViewStyle>;
  thickness?: number;
  strokeCap?: 'butt' | 'square' | 'round';
  gradation?: boolean;
}

const Loading = (props: LoadingProps): JSX.Element | null => {
  const {
    animating = true,
    color = Colors.PRIMARY_BLUE,
    direction = 'counter-clockwise',
    duration = 1000,
    hidesWhenStopped = false,
    size = 40,
    spinDuration = 2000,
    style,
    thickness = sp(4),
    strokeCap = 'square',
    gradation = true,
  } = props;

  const startAngle = useRef<Animated.Value>(new Animated.Value(-MIN_ARC_ANGLE));
  const endAngle = useRef<Animated.Value>(new Animated.Value(0));
  const rotation = useRef<Animated.Value>(new Animated.Value(0));

  const animate = useCallback(
    (iteration = 1): void => {
      Animated.sequence([
        Animated.timing(startAngle.current, {
          toValue: -MAX_ARC_ANGLE * iteration - MIN_ARC_ANGLE,
          duration,
          isInteraction: false,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.timing(endAngle.current, {
          toValue: -MAX_ARC_ANGLE * iteration,
          duration,
          isInteraction: false,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ]).start(endState => {
        if (endState.finished) {
          animate(iteration + 1);
        }
      });
    },
    [duration],
  );

  const spin = useCallback((): void => {
    Animated.timing(rotation.current, {
      toValue: 1,
      duration: spinDuration,
      easing: Easing.linear,
      isInteraction: false,
      useNativeDriver: false,
    }).start(endState => {
      if (endState.finished) {
        rotation.current.setValue(0);
        spin();
      }
    });
  }, [spinDuration]);

  const stopAnimations = (): void => {
    startAngle.current.stopAnimation();
    endAngle.current.stopAnimation();
    rotation.current.stopAnimation();
  };

  useEffect(() => {
    if (animating) {
      animate();
      spin();
    } else {
      stopAnimations();
    }
  }, [animating, animate, spin]);

  if (!animating && hidesWhenStopped) {
    return null;
  }

  const radius = size / 2;
  const offset = {
    top: 0,
    left: 0,
  };
  const directionFactor = direction === 'counter-clockwise' ? -1 : 1;

  return (
    <Animated.View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
          overflow: 'hidden',
          transform: [
            {
              rotate: rotation.current.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', `${directionFactor * 360}deg`],
              }),
            },
          ],
        },
        style,
      ]}>
      <Svg width={size} height={size}>
        {gradation && (
          <LinearGradient id="linearColors1" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#2969FF" />
            <Stop offset="100%" stopColor="#2DD4BF" />
          </LinearGradient>
        )}

        <AnimatedArc
          direction={direction === 'counter-clockwise' ? 'clockwise' : 'counter-clockwise'}
          radius={radius}
          stroke={gradation ? 'url(#linearColors1)' : color}
          offset={offset}
          startAngle={startAngle.current}
          endAngle={endAngle.current}
          strokeCap={strokeCap}
          strokeWidth={thickness}
        />
      </Svg>
    </Animated.View>
  );
};

export default Loading;
