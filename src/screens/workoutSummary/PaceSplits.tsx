import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { WorkoutType } from '@constants/index';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import dayjs from 'dayjs';
import { min, max, isEmpty } from 'lodash';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  workout: WorkoutContent;
}

const PaceSplits = ({ workout }: Props) => {
  const { paces, type } = workout;
  const [expanded, setExpanded] = useState(paces.length <= 5);

  const data = useMemo(() => paces.slice(0, expanded ? undefined : 5), [expanded, paces]);

  if (isEmpty(data)) {
    return null;
  }

  const handleMoreLessPress = () => {
    setExpanded(prev => !prev);
  };

  const isBiking = type === WorkoutType.Biking || type === WorkoutType.MountainBiking;
  // biking이면 최고 속도, 그 외에는 pace 최소값
  // km/h = (distance / 1000) / (duration / (1000 * 60 * 60)) = distance / duration * 3600
  const bestValue =
    (isBiking
      ? max(paces.map(p => (p.distance / dayjs(p.endDate).diff(dayjs(p.startDate))) * 3600))
      : min(paces.map(p => dayjs(p.endDate).diff(dayjs(p.startDate)) / (p.distance / 1000)))) ?? 0;

  return (
    <View style={styles.container}>
      <Text style={styles.paceTitle}>{tr('workout.summary.segment.record')}</Text>

      <View style={styles.tableRow}>
        <Text style={[styles.tableRowHeaderText, styles.tableCol1]}>km</Text>
        <Text style={[styles.tableRowHeaderText, styles.tableCol2]}>
          {isBiking ? `${tr('label.speed')} km/h` : `${tr('label.pace')} /km`}
        </Text>
        <Text style={[styles.tableRowHeaderText, styles.tableCol3]}>{tr('label.elevation.gain')} m</Text>
        <Text style={[styles.tableRowHeaderText, styles.tableCol4]}>{tr('label.elevation.loss')} m</Text>
      </View>

      {data.map(({ startDate, endDate, distance, elevationGain, elevationLoss }, index) => {
        const duration = dayjs(endDate).diff(dayjs(startDate));
        // biking: speed(km/h), 나머지: pace(miliseconds per kilometer)
        const curValue = isBiking ? (distance / duration) * 3600 : duration / (distance / 1000);
        const progress = isBiking ? (curValue / bestValue) * 100 : (1 - (curValue - bestValue) / curValue) * 100;

        return (
          <View key={`pace-${index}`} style={[styles.tableRow, index === data.length - 1 && { marginBottom: 0 }]}>
            <View style={[styles.tableRowItem, styles.tableCol1]}>
              <Text style={styles.tableRowItemText}>{index + 1}</Text>
            </View>

            <View style={[styles.tableRowItem, styles.tableCol2]}>
              <View style={[styles.tableRowBar, { width: `${progress}%` }]} />
              <Text style={[styles.tableRowItemText, { marginLeft: sp(12) }]}>
                {isBiking ? `${curValue.toFixed(2)}` : dayjs.duration(curValue).format('mm’ss”')}
              </Text>
            </View>

            <View style={[styles.tableRowItem, styles.tableCol3]}>
              <Text style={styles.tableRowItemText}>{elevationGain.toFixed(0)}</Text>
            </View>

            <View style={[styles.tableRowItem, styles.tableCol4]}>
              <Text style={styles.tableRowItemText}>{elevationLoss.toFixed(0)}</Text>
            </View>
          </View>
        );
      })}

      {!expanded && (
        <Text style={styles.moreLess} onPress={handleMoreLessPress}>
          {tr('workout.summary.segment.record.more')}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: sp(24),
  },

  paceTitle: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(20),
  },

  tableRowHeaderText: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  tableRow: {
    flexDirection: 'row',
    marginBottom: sp(13),
  },

  tableRowItem: {
    height: sp(33),
    justifyContent: 'center',
  },

  tableRowItemText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  tableRowBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: Colors.COOL_GREY_5,
    borderRadius: sp(5),
  },

  tableCol1: {
    marginRight: sp(10),
    width: sp(38),
  },

  tableCol2: {
    marginRight: sp(10),
    flex: 1,
  },

  tableCol3: {
    marginRight: sp(10),
    width: sp(62),
  },

  tableCol4: {
    width: sp(62),
  },

  moreLess: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
    textAlign: 'center',
    marginTop: sp(20),
  },
});

export default PaceSplits;
