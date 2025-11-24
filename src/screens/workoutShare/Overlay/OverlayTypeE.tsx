import PeakLogo from '@components/PeakLogo';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import MapPolylineView from '@screens/workoutShare/Overlay/MapPolylineView';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useWorkoutSummaryRecords } from '@hooks/useWorkoutSummary';

interface Props {
  workout: WorkoutContent;
}

const OverlayTypeE = ({ workout }: Props) => {
  const summaryRecords = useWorkoutSummaryRecords(workout);

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={styles.overlay} />

      <LinearGradient
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1.0 }}
        colors={['rgba(41, 105, 255, 0.00)', 'rgba(41, 105, 255, 1)']}
      />

      <View style={styles.top}>
        <PeakLogo style={styles.topLeft} textColor={Colors.WHITE} />

        <View style={styles.topRight}>
          <WorkoutTypeIcon type={workout.type} color={Colors.WHITE} />
          <Text style={styles.startDateText}>{dayjs(workout.startDate).format('YYYY.MM.DD')}</Text>
        </View>
      </View>

      <View style={styles.bottom}>
        {summaryRecords.map(r => (
          <View key={`record-item-${r.key}`}>
            <Text style={styles.quantityType}>{r.label}</Text>
            <Text style={styles.quantityValue}>{r.originalValue > 0 ? r.value + r.unit : '-'} </Text>
          </View>
        ))}
      </View>

      {workout.routes.length >= 2 && <MapPolylineView style={styles.mapView} routes={workout.routes} />}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.20)',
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
    ...Fonts.b2B,
    color: Colors.WHITE,
    marginLeft: sp(6),
  },

  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: sp(20),
    paddingBottom: sp(30),
  },

  quantityType: {
    ...Fonts.b2B,
    color: Colors.WHITE,
    marginTop: sp(10),
    marginBottom: sp(2),
  },

  quantityValue: {
    ...Fonts.h4,
    color: Colors.WHITE,
  },

  mapView: {
    position: 'absolute',
    top: sp(60),
    right: sp(12),
  },
});

export default OverlayTypeE;
