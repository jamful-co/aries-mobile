import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@constants/Colors';
import { sp } from '@utils/index';
import Touchable from '@components/Touchable';
import type { WorkoutInfoSheetMethods } from '@screens/developer/WorkoutInfoSheet';
import WorkoutInfoSheet from '@screens/developer/WorkoutInfoSheet';
import AppleHealthKit from 'react-native-health';
import HealthService from '@services/HealthService';

const { Observers } = AppleHealthKit.Constants;

export enum DeviceType {
  TYPE_UNKNOWN,
  TYPE_WATCH,
  TYPE_PHONE,
  TYPE_SCALE,
  TYPE_RING,
  TYPE_HEAD_MOUNTED,
  TYPE_FITNESS_BAND,
  TYPE_CHEST_STRAP,
  TYPE_SMART_DISPLAY,
}

export type WorkoutItem = {
  start: string;
  end: string;
  workoutType: string;
  sourceId: string;
  deviceType: string;
  model?: string;
  manufacturer?: string;
  stepCount: number;
  distance: number;
};

const WorkoutImportScreen = () => {
  const insets = useSafeAreaInsets();
  const [workouts, setWorkouts] = useState<WorkoutItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const sheetRef = useRef<WorkoutInfoSheetMethods>(null);
  const [range, setRange] = useState<{
    start: Dayjs;
    end: Dayjs;
  }>(() => {
    const now = dayjs();
    return {
      start: now.subtract(3, 'months'),
      end: now,
    };
  });

  // Android
  useEffect(() => {
    if (Platform.OS === 'ios') {
      return;
    }

    const readExercises = async () => {
      const exercises = await HealthService.getAndroidExerciseRecords({
        startDate: range.start,
        endDate: range.end,
        ascending: false,
      });

      const items: WorkoutItem[] = [];
      for (const exercise of exercises) {
        const workoutType = (() => {
          switch (exercise.exerciseType) {
            case 8:
              return 'Biking';
            case 37:
              return 'Hiking';
            case 56:
              return 'Running';
            case 79:
              return 'Walking';
            default:
              return 'Unknown';
          }
        })();

        const deviceType = (() => {
          switch (exercise.metadata?.device?.type) {
            case DeviceType.TYPE_UNKNOWN:
              return 'Unknown';
            case DeviceType.TYPE_WATCH:
              return 'Watch';
            case DeviceType.TYPE_PHONE:
              return 'Phone';
            default:
              return 'Others';
          }
        })();

        const stepCount = await HealthService.getAggregatedStepCount({
          startDate: dayjs(exercise.startTime),
          endDate: dayjs(exercise.endTime),
        });

        const distance = await HealthService.getAggreagatedDistance({
          startDate: dayjs(exercise.startTime),
          endDate: dayjs(exercise.endTime),
        });

        items.push({
          start: exercise.startTime,
          end: exercise.endTime,
          workoutType,
          sourceId: exercise?.metadata?.dataOrigin ?? 'Unknown',
          deviceType,
          manufacturer: exercise.metadata?.device?.manufacturer ?? 'Unknown',
          model: exercise.metadata?.device?.model ?? 'Unknown',
          stepCount,
          distance,
        });
      }

      setWorkouts(prev => prev.concat(items));
    };

    readExercises();
  }, [range.end, range.start]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      return;
    }

    AppleHealthKit.getAnchoredWorkouts(
      {
        startDate: range.start.toISOString(),
        endDate: range.end.toISOString(),
        type: Observers.Workout,
      },
      (error, results) => {
        if (error) {
          return;
        }

        setWorkouts(prev => {
          return prev.concat(
            results.data
              .filter(s => s.sourceId.includes('com.apple.health') || s.sourceId.includes('com.nike.nikeplus-gps'))
              .filter(
                s =>
                  s.activityName === 'Walking' ||
                  s.activityName === 'Running' ||
                  s.activityName === 'Cycling' ||
                  s.activityName === 'Hiking',
              )
              .reverse()
              .map(w => {
                return {
                  start: w.start,
                  end: w.end,
                  workoutType: w.activityName,
                  sourceId: w.sourceId,
                  deviceType: w.device,
                  stepCount: 0,
                  distance: w.distance,
                };
              }),
          );
        });
      },
    );
  }, [range.end, range.start]);

  const handleEndReached = () => {
    setRange(({ start, end }) => ({
      start: start.subtract(1, 'month'),
      end: end.subtract(1, 'month'),
    }));
  };

  return (
    <>
      <FlatList
        style={styles.container}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom }]}
        data={workouts}
        ItemSeparatorComponent={() => <View style={styles.seperator} />}
        renderItem={({ item, index }) => {
          return (
            <Touchable
              style={styles.item}
              onPress={() => {
                setActiveIndex(index);
                sheetRef.current?.show();
              }}>
              <Text>{`운동 종류: ${item.workoutType}`}</Text>
              <Text>{`운동 시작 시간: ${dayjs(item.start).format('LLL')}`}</Text>
              <Text>{`운동 종료 시간: ${dayjs(item.end).format('LLL')}`}</Text>
              <Text>{`소스: ${item.sourceId}`}</Text>
              <Text>{`기기 타입: ${item.deviceType}`}</Text>
              <Text>{`기기 제조사: ${item.manufacturer}`}</Text>
              <Text>{`기기 모델: ${item.model}`}</Text>
              <Text>{`이동거리: ${item.distance.toFixed(1)} m`}</Text>
              <Text>{`걸음수: ${item.stepCount}`}</Text>
            </Touchable>
          );
        }}
        onEndReached={handleEndReached}
      />

      {workouts.length > 0 && (
        <WorkoutInfoSheet ref={sheetRef} sample={workouts[activeIndex]} onChangeIndex={setActiveIndex} />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  contentContainer: {
    flexGrow: 1,
  },

  item: {
    paddingHorizontal: sp(20),
    paddingVertical: sp(10),
  },

  seperator: {
    width: '100%',
    height: sp(5),
    backgroundColor: Colors.COOL_GREY_10,
  },
});

export default WorkoutImportScreen;
