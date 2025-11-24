import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import type { Ref } from 'react';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface ToastMethods {
  show: (message: string, offsetY?: number) => void;
}

const Toast = ({}, ref: Ref<ToastMethods>) => {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const animation = useSharedValue(0);

  const translateY = useSharedValue(insets.bottom + sp(40));

  useImperativeHandle(
    ref,
    () => {
      return {
        show: (message: string, offsetY: number = sp(40)) => {
          translateY.value = insets.bottom + offsetY;
          setText(message);

          animation.value = withSequence(
            withTiming(1, {
              easing: Easing.ease,
              duration: 500,
            }),
            withDelay(
              3000,
              withTiming(0, {
                easing: Easing.ease,
                duration: 500,
              }),
            ),
          );
        },
      };
    },
    [animation, insets.bottom, translateY],
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: animation.value,
      transform: [
        {
          translateY: interpolate(animation.value, [0, 1], [0, -translateY.value]),
        },
      ],
    };
  }, []);

  return (
    <View pointerEvents={'none'} style={styles.container}>
      <Animated.View style={[styles.toastContainer, animatedStyle]}>
        <Text style={styles.message}>{text}</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: sp(20),
  },

  toastContainer: {
    minHeight: sp(41),
    width: '100%',
    paddingHorizontal: sp(16),
    paddingVertical: sp(12),
    borderRadius: sp(100),
    backgroundColor: Colors.PRIMARY_DARK_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  message: {
    ...Fonts.b2B,
    color: Colors.WHITE,
    textAlign: 'center',
  },
});

export default forwardRef(Toast);
