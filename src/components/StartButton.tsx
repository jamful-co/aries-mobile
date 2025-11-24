import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Arc from '@components/Arc';
import { sp } from '@utils/index';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { LinearGradient, Stop } from 'react-native-svg';
import { tr } from '@utils/intl';

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

interface Props {
  step?: 'continue' | 'start';
  onPress: () => void;
}

const deg2rad = (deg: number) => {
  return deg * (Math.PI / 180);
};

const StartButton = ({ step = 'start', onPress }: Props) => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (step === 'continue') {
      return;
    }

    rotation.value = withRepeat(
      withTiming(1, {
        easing: Easing.linear,
        duration: 3000,
      }),
      -1,
      false,
    );
  }, [step, rotation]);

  const aniamtedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          rotateZ: `${interpolate(rotation.value, [0, 1], [0, 360])}deg`,
        },
      ],
    };
  });

  return (
    <View style={styles.container}>
      <AnimatedSvg style={aniamtedStyle} width={sp(128)} height={sp(128)} viewBox={`0 0 ${sp(128)} ${sp(128)}`}>
        <LinearGradient id="linearColors1" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#2969FF" />
          <Stop offset="100%" stopColor="#2DD4BF" />
        </LinearGradient>
        <LinearGradient id="linearColors2" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#2969FF" />
          <Stop offset="100%" stopColor="#2DD4BF" />
        </LinearGradient>

        <Arc
          startAngle={0}
          endAngle={deg2rad(180)}
          radius={sp(128) / 2}
          stroke={'url(#linearColors1)'}
          strokeWidth={sp(4)}
        />
        {step === 'start' && (
          <Arc
            startAngle={deg2rad(180)}
            endAngle={0}
            radius={sp(128) / 2}
            stroke={'url(#linearColors2)'}
            strokeWidth={sp(4)}
          />
        )}
      </AnimatedSvg>
      <Touchable style={styles.startButton} onPress={onPress}>
        <Text style={styles.startButtonText}>
          {step === 'continue' ? tr('button.workout.resume') : tr('button.workout.start')}
        </Text>
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: sp(128),
    height: sp(128),
    alignItems: 'center',
    justifyContent: 'center',
  },

  startButton: {
    ...StyleSheet.absoluteFillObject,
    margin: sp(14),
    borderRadius: sp(100),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2969FF',
  },

  startButtonText: {
    ...Fonts.h7,
    textAlign: 'center',
    color: Colors.WHITE,
  },
});

export default StartButton;
