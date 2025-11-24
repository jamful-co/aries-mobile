import PeakLogo from '@components/PeakLogo';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import { StyleSheet, Text, View } from 'react-native';
import { useWorkoutSummaryRecords } from '@hooks/useWorkoutSummary';

interface Props {
  workout: WorkoutContent;
}

const OverlayTypeA = ({ workout }: Props) => {
  const summaryRecords = useWorkoutSummaryRecords(workout);

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Top */}
      <PeakLogo style={styles.logo} />

      {/* Bottom */}
      <View style={styles.records}>
        {summaryRecords.map(r => (
          <View style={styles.recordItem} key={`record-item-${r.key}`}>
            <Text style={styles.quantityType}>{r.label}</Text>
            <Text style={styles.quantityValue}>{r.originalValue > 0 ? r.value + r.unit : '-'}</Text>
          </View>
        ))}

        <View style={styles.workoutIcon}>
          <WorkoutTypeIcon type={workout.type} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  logo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: sp(16),
    paddingHorizontal: sp(16),
  },

  records: {
    position: 'absolute',
    bottom: sp(12),
    left: sp(12),
    right: sp(12),
    paddingHorizontal: sp(12),
    paddingVertical: sp(8),
    backgroundColor: Colors.WHITE,
    flexDirection: 'row',
    borderRadius: sp(16),
  },

  recordItem: {
    marginRight: sp(12),
  },

  quantityType: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },

  quantityValue: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  workoutIcon: {
    position: 'absolute',
    right: sp(6),
    top: sp(6),
  },
});

export default OverlayTypeA;
