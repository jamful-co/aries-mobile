import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutStatus } from '@services/WorkoutService';
import TrackingActive from '@svgs/TrackingActive';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  style?: StyleProp<ViewStyle>;
  accuracy: number;
  workoutStatus: WorkoutStatus;
}

const WorkoutStatusBadge = ({ style, accuracy, workoutStatus }: Props) => {
  if (workoutStatus === 'paused') {
    return (
      <View style={[styles.container, style]}>
        <TrackingActive color={Colors.PRIMARY_ORANGE} />
        <Text style={styles.label}>{tr('label.workout.paused')}</Text>
      </View>
    );
  }

  if (accuracy > 50) {
    return (
      <View style={[styles.container, style]}>
        <TrackingActive color={Colors.PRIMARY_ORANGE} />
        <Text style={styles.label}>{tr('label.gps.weak')}</Text>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sp(10),
    paddingVertical: sp(6),
    backgroundColor: 'rgba(255, 255, 255, 0.71)',
    borderRadius: sp(8),
  },

  label: {
    ...Fonts.b2M,
    color: Colors.PRIMARY_DARK_BLUE,
    marginLeft: sp(2),
  },
});

export default WorkoutStatusBadge;
