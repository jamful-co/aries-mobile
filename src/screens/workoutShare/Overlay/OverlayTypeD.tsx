import PeakLogo from '@components/PeakLogo';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { type WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
  workout: WorkoutContent;
}

const OverlayTypeD = ({ workout }: Props) => {
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Logo */}
      <PeakLogo style={styles.logoContainer} textColor={Colors.WHITE} />

      {/* Bottom */}
      <View style={styles.footer}>
        <LinearGradient
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1.0 }}
          colors={['rgba(0, 18, 60, 0)', 'rgba(0, 14, 48, 0.5)']}
        />

        <View style={styles.workoutDate}>
          <WorkoutTypeIcon type={workout.type} color={Colors.WHITE} />
          <Text style={styles.startDateText}>{dayjs(workout.startDate).format('YYYY.MM.DD')}</Text>
        </View>

        <View style={styles.records}>
          {/* 운동 시간 */}
          <Text style={[styles.quantityValue, { marginRight: sp(16) }]}>
            {dayjs.duration(workout.elapsedTime, 'second').format('HH:mm:ss')}
          </Text>

          {/* 이동 거리 */}
          <Text style={styles.quantityValue}>{`${(workout.distance / 1000).toFixed(2)}km`}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  logoContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: sp(16),
    paddingHorizontal: sp(16),
    alignItems: 'center',
    flexDirection: 'row',
  },

  logo: {
    borderRadius: sp(4),
    overflow: 'hidden',
    marginRight: sp(9),
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: sp(20),
    paddingBottom: sp(24),
  },

  workoutDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  startDateText: {
    ...Fonts.b2B,
    color: Colors.WHITE,
    marginLeft: sp(5),
  },

  records: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  quantityValue: {
    ...Fonts.h4,
    color: Colors.WHITE,
  },
});

export default OverlayTypeD;
