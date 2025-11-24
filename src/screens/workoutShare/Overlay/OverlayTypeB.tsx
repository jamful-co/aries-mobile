import PeakLogo from '@components/PeakLogo';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
  workout: WorkoutContent;
}

const OverlayTypeB = ({ workout }: Props) => {
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1.0 }}
        colors={['rgba(255, 255, 255, 0.60)', 'rgba(255, 255, 255, 0)']}
      />
      <View style={styles.top}>
        {/* Top-Left */}
        <PeakLogo style={styles.topLeft} />

        {/* Top-Right */}
        <View style={styles.topRight}>
          <WorkoutTypeIcon type={workout.type} />
          <Text style={styles.startDateText}>{dayjs(workout.startDate).format('YYYY.MM.DD')}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  gradient: {
    height: sp(72),
  },

  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: sp(16),
    paddingHorizontal: sp(16),
    justifyContent: 'space-between',
    flexDirection: 'row',
  },

  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  logo: {
    borderRadius: sp(4),
    overflow: 'hidden',
    marginRight: sp(9),
  },

  startDateText: {
    ...Fonts.b3B,
    color: Colors.PRIMARY_DARK_BLUE,
    marginLeft: sp(6),
  },
});

export default OverlayTypeB;
