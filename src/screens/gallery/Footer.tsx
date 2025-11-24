import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  show: boolean;
  currentIndex: number;
  totalSize: number;
}

const Footer = ({ show, currentIndex, totalSize }: Props) => {
  const insets = useSafeAreaInsets();

  const animation = useSharedValue(show ? 1 : 0);

  const footerHeight = sp(84) + insets.bottom;

  useEffect(() => {
    animation.value = withTiming(show ? 1 : 0, { duration: 250 });
  }, [animation, show]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: animation.value,
      transform: [
        {
          translateY: interpolate(animation.value, [0, 1], [footerHeight, 0]),
        },
      ],
    };
  });

  return (
    <Animated.View style={[styles.container, animatedStyle, { paddingBottom: insets.bottom }]}>
      <View style={styles.content}>
        <Text style={styles.footerText}>
          {currentIndex + 1}/{totalSize}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: '100%',
    backgroundColor: Colors.BLACK,
    zIndex: 1,
    bottom: 0,
  },

  content: {
    height: sp(84),
    paddingRight: sp(16),
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  bottomToolBar: {
    bottom: 0,
    alignItems: 'flex-end',
  },

  footerText: {
    ...Fonts.b2M,
    color: Colors.WHITE,
  },
});

export default Footer;
