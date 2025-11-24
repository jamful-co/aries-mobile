import Button from '@components/Button';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { CourseStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import Information from '@svgs/Information';
import { sp } from '@utils/index';
import { Platform, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';

interface Props {
  showBanner: boolean;
}

const CourseRequestBanner = ({ showBanner }: Props) => {
  const navigation = useNavigation<CourseStackScreenProps<RouteNames.Search>['navigation']>();

  const offset = useDerivedValue(() => (showBanner ? 0 : 100), [showBanner]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withTiming(offset.value),
        },
      ],
    };
  });

  return (
    <Animated.View style={[styles.requestCourseBanner, animatedStyle]}>
      <Information />

      <Text style={styles.message}>찾고 있는 코스가 없나요?</Text>

      <Button
        style={styles.button}
        labelStyle={styles.buttonLabel}
        onPress={() => {
          navigation.navigate(RouteNames.CourseReport);
        }}>
        등록 요청
      </Button>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  requestCourseBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: sp(12),
    marginBottom: sp(12),
    marginHorizontal: sp(20),
    height: sp(64),
    borderRadius: sp(16),
    backgroundColor: Colors.WHITE,
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(2, 41, 100, 0.08)',
        shadowOpacity: 1,
      },
      default: {
        elevation: 1,
      },
    }),
  },

  message: {
    flex: 1,
    marginHorizontal: sp(8),
    ...Fonts.b2M,
    color: '#424242',
  },

  button: {
    height: sp(35),
    paddingHorizontal: sp(20),
    backgroundColor: Colors.COOL_GREY_20,
    alignSelf: undefined,
  },

  buttonLabel: {
    color: Colors.PRIMARY_BLUE,
  },
});

export default CourseRequestBanner;
