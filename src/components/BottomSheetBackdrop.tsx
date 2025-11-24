import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import React from 'react';
import { StyleSheet, TouchableWithoutFeedback } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

interface IProps extends BottomSheetBackdropProps {
  onPress: () => void;
}

const BottomSheetBackdrop = ({ animatedIndex, style, onPress }: IProps): JSX.Element => {
  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(animatedIndex.value, [-1, 0], ['rgba(0,0,0,0)', 'rgba(0,0,0,0.2)']);

    return {
      backgroundColor,
    };
  });

  return (
    <TouchableWithoutFeedback style={StyleSheet.absoluteFill} onPress={onPress}>
      <Animated.View style={[style, animatedStyle]} />
    </TouchableWithoutFeedback>
  );
};

export default BottomSheetBackdrop;
