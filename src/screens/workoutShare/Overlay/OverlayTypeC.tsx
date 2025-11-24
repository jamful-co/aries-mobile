import PeakLogo from '@components/PeakLogo';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import MapPolylineView from '@screens/workoutShare/Overlay/MapPolylineView';
import Dashboard from '@svgs/Dashboard';
import StopWatch from '@svgs/StopWatch';
import Pace from '@svgs/Pace';
import Steps from '@svgs/Steps';
import Elevation from '@svgs/Elevation';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useWorkoutSummaryRecords } from '@hooks/useWorkoutSummary';
import type { WorkoutContent } from '@services/WorkoutService';
import { WorkoutTypeName, type WorkoutType } from '@constants/index';
import { tr } from '@utils/intl';

interface Props {
  workout: WorkoutContent;
}

const IconByType = ({ typeKey, workoutType }: { typeKey: string; workoutType: WorkoutType }) => {
  switch (typeKey) {
    case 'elapsedTime':
      return <StopWatch size={sp(18)} color={Colors.WHITE} />;

    case 'distance':
      return <WorkoutTypeIcon type={workoutType} size={sp(18)} color={Colors.WHITE} />;

    case 'avgSpeed':
      return <Dashboard size={sp(18)} color={Colors.WHITE} />;

    case 'avgPace':
      return <Pace size={sp(18)} color={Colors.WHITE} />;

    case 'stepCount':
      return <Steps size={sp(18)} color={Colors.WHITE} />;

    case 'elevationGain':
      return <Elevation size={sp(18)} color={Colors.WHITE} />;

    default:
      return null;
  }
};

const OverlayTypeC = ({ workout }: Props) => {
  const summaryRecords = useWorkoutSummaryRecords(workout);

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1.0 }}
        colors={['rgba(2, 41, 100, 0)', 'rgba(2, 41, 100, 0.5)']}
      />

      {/* Logo */}
      <PeakLogo style={styles.logoContainer} textColor={Colors.WHITE} />

      {/* Bottom */}
      <View style={styles.footer}>
        <Text style={styles.startDateText}>{dayjs(workout.startDate).format('YYYY.MM.DD')}</Text>

        <Text style={styles.completeText}>
          {tr('share.workout.complete', { workoutType: WorkoutTypeName[workout.type] })}
        </Text>

        <View style={styles.records}>
          {summaryRecords
            .filter(r => r.originalValue > 0)
            .map(r => (
              <View style={styles.recordItem} key={`record-item-${r.key}`}>
                <IconByType typeKey={r.key} workoutType={workout.type} />
                <Text style={styles.quantityValue}>{r.originalValue > 0 ? r.value + r.unit : '-'} </Text>
              </View>
            ))}
        </View>
      </View>

      {workout.routes.length >= 2 && <MapPolylineView style={styles.mapView} routes={workout.routes} />}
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
    paddingHorizontal: sp(16),
    paddingBottom: sp(24),
  },

  startDateText: {
    ...Fonts.b3M,
    color: Colors.WHITE,
  },

  completeText: {
    ...Fonts.h6,
    color: Colors.WHITE,
    marginTop: sp(2),
    marginBottom: sp(10),
  },

  records: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  recordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: sp(16),
  },

  quantityValue: {
    ...Fonts.b1B,
    color: Colors.WHITE,
    marginLeft: sp(6),
  },

  workoutIcon: {
    position: 'absolute',
    right: sp(6),
    top: sp(6),
  },

  mapView: {
    position: 'absolute',
    top: sp(36),
    right: sp(12),
  },
});

export default OverlayTypeC;
