import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import { useNavigation } from '@react-navigation/native';
import ChevronLeft from '@svgs/ChevronLeft';
import { sp } from '@utils/index';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
  show: boolean;
}

const Header = ({ show }: HeaderProps) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const animation = useSharedValue(show ? 1 : 0);

  const headerHeight = sp(74) + insets.top;

  useEffect(() => {
    animation.value = withTiming(show ? 1 : 0, { duration: 250 });
  }, [animation, show]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: animation.value,
      transform: [
        {
          translateY: interpolate(animation.value, [0, 1], [-headerHeight, 0]),
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.container,
        animatedStyle,
        {
          paddingTop: insets.top,
        },
      ]}>
      <View style={styles.content}>
        <Touchable style={styles.closeButton} onPress={navigation.goBack}>
          <ChevronLeft color={Colors.WHITE} size={sp(16)} />
        </Touchable>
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
  },

  content: {
    height: sp(74),
    paddingHorizontal: sp(14),
    paddingLeft: sp(14),
  },

  closeButton: {
    width: sp(38),
    height: sp(38),
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: sp(100),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: sp(10),
  },
});

export default Header;
