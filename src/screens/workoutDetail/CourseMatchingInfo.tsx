import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import EndPoint from '@assets/svgs/end_point.svg';

interface Props {
  style?: StyleProp<ViewStyle>;
  matchingPct: number;
}

const CourseMatchingInfo = ({ style, matchingPct }: Props) => {
  return (
    <View style={[styles.container, style]}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
        <EndPoint />
        <Text style={styles.text}>코스 따라가기 매칭률</Text>
      </View>

      <Text style={styles.percentage}>{matchingPct.toFixed(0)}%</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: sp(20),
    marginBottom: sp(16),
    paddingHorizontal: sp(16),
    height: sp(52),
    borderRadius: sp(8),
    backgroundColor: Colors.COOL_GREY_10,
  },

  destinationPin: {
    width: sp(20),
    height: sp(24),
    borderWidth: 1,
    borderColor: 'red',
  },

  text: {
    ...Fonts.b2B,
    color: Colors.BLACK,
    marginLeft: sp(8),
  },

  percentage: {
    ...Fonts.h7,
    color: Colors.PRIMARY_BLUE,
  },
});

export default CourseMatchingInfo;
