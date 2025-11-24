import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { WorkoutActivityName } from '@constants/index';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import dayjs from 'dayjs';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  workout: WorkoutContent;
}

const WorkoutSummaryHeader = ({ workout }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.workoutDate}>
        <WorkoutTypeIcon type={workout.type} size={sp(18)} />
        <Text style={styles.workoutDateText}>{dayjs(workout.startDate).format('LLL ')}</Text>
      </View>
      <Text style={styles.title}>
        {tr('workout.summary.complete', { workoutType: WorkoutActivityName[workout.type] })}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(4),
    paddingLeft: sp(24),
    paddingRight: sp(12),
    marginBottom: sp(20),
  },

  workoutDate: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: sp(6),
  },

  workoutDateText: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_BLUE,
    marginLeft: sp(4),
  },

  title: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
  },
});

export default WorkoutSummaryHeader;
