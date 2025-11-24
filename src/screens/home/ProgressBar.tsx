import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { DimensionValue, LayoutChangeEvent, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';

interface Props {
  style?: StyleProp<ViewStyle>;
  progress?: number; // 0 to 1
  color?: Colors; //
  width?: DimensionValue;
  height?: number;
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
}

const ProgressBar = ({
  style,
  width = '100%',
  height = sp(20),
  progress = 0,
  color = Colors.PRIMARY_BLUE,
  label,
}: Props) => {
  const [layoutWidth, setLayoutWidth] = useState(() => {
    return typeof width === 'number' ? width : 0;
  });

  const barWidth = useDerivedValue(() => {
    return layoutWidth * progress;
  }, [layoutWidth, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(barWidth.value, {
        duration: 300,
      }),
    };
  }, [barWidth]);

  const containerStyle: StyleProp<ViewStyle> = {
    width,
    height,
    borderRadius: height / 2,
    backgroundColor: Colors.COOL_GREY_20,
    overflow: 'hidden',
  };

  const handleLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    setLayoutWidth(nativeEvent.layout.width);
  };

  return (
    <View style={[containerStyle, style]} onLayout={handleLayout}>
      <Animated.View
        style={[
          {
            backgroundColor: color,
            borderRadius: height / 2,
            height: '100%',
          },
          animatedStyle,
        ]}
      />
      {!!label && (
        <View style={[StyleSheet.absoluteFill, { justifyContent: 'center' }]}>
          <Text style={styles.label}>{label}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginLeft: sp(8),
    ...Fonts.b3M,
    color: Colors.WHITE,
  },
});

export default ProgressBar;
