import Fonts from '@constants/Fonts';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type WorkoutContent } from '@services/WorkoutService';
import WorkoutAPI from '@apis/WorkoutAPI';
import Button from '@components/Button';
import useQueryRefresh from '@hooks/useQueryRefresh';
import { tr } from '@utils/intl';
import type { WorkoutItem } from '@screens/developer/WorkoutImportScreen';

// const getWorkoutTypeFromActivityName = (activityName: string) => {
//   switch (activityName) {
//     case 'Cycling':
//       return WorkoutType.Biking;

//     case 'Running':
//       return WorkoutType.Running;

//     case 'Hiking':
//       return WorkoutType.Hiking;

//     default:
//       return WorkoutType.Walking;
//   }
// };

interface Props {
  sample: WorkoutItem;
  onChangeIndex: (index: number) => void;
}

export interface WorkoutInfoSheetMethods {
  show: () => void;
}

const WorkoutInfoSheet: ForwardRefRenderFunction<WorkoutInfoSheetMethods, Props> = (__, ref) => {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [content, _] = useState<WorkoutContent | undefined>();
  const { refreshInfiniteQuery } = useQueryRefresh();
  const [isLoading, setIsLoading] = useState(false);

  // useEffect(() => {
  //   const createWorkout = async (workoutSample: HKWorkoutQueriedSampleType, routeSample: HKWorkoutRouteSampleType) => {
  //     const workout: WorkoutContent = {
  //       startDate: workoutSample.start,
  //       endDate: workoutSample.end,
  //       mapImageUrl: '',
  //       elapsedTime: 0,
  //       distance: 0,
  //       currentSpeed: 0,
  //       avgSpeed: 0,
  //       maxSpeed: 0,
  //       currentElevation: 0,
  //       elevationGain: 0,
  //       elevationLoss: 0,
  //       maxElevation: 0,
  //       minElevation: 0,
  //       calorie: 0,
  //       mets: 1,
  //       stepCount: 0,
  //       currentPace: 0,
  //       avgPace: 0,
  //       maxPace: 0,
  //       avgCadence: 0,
  //       currentCadence: 0,
  //       maxCadence: 0,
  //       routes: [],
  //       paces: [],
  //       goal: undefined,
  //       type: getWorkoutTypeFromActivityName(workoutSample.activityName),
  //       weight: 70,
  //     };

  //     workout.stepCount = await new Promise(resolve => {
  //       AppleHealthKit.getDailyStepCountSamples(
  //         {
  //           startDate: workout.startDate,
  //           endDate: workout.endDate,
  //         },
  //         (error: Object, results: Array<HealthValue>) => {
  //           resolve(error ? 0 : Math.ceil(results.reduce((prev, current) => prev + current.value, 0)));
  //         },
  //       );
  //     });

  //     routeSample.locations.forEach(loc => {
  //       const currentLocation = convertLocationToRoute(loc);

  //       if (isEmpty(workout.routes)) {
  //         workout.routes.push(currentLocation);
  //         return;
  //       }

  //       const lastLocation = last(workout.routes) as WorkoutRoute;

  //       const lastTime = dayjs(lastLocation.timestamp); // 마지막 위치 정보를 받은 시간
  //       const currentTime = dayjs(currentLocation.timestamp); // 현재 위치 정보를 받은 시간

  //       // 현재 구간 운동 시간
  //       const durationPerInterval = dayjs.duration(currentTime.diff(lastTime), 'millisecond');

  //       // 현재 구간 운동 거리 (meter)
  //       const distancePerInterval = length(
  //         lineString([
  //           [lastLocation.lng, lastLocation.lat],
  //           [currentLocation.lng, currentLocation.lat],
  //         ]),
  //         { units: 'meters' },
  //       );
  //       const distancePerIntervalAsKilometer = distancePerInterval / 1000;

  //       // 총 운동 시간
  //       workout.elapsedTime = workout.elapsedTime + currentTime.diff(lastTime, 's');
  //       const totalDuration = dayjs.duration(workout.elapsedTime, 'second');

  //       // 아래 조건에 만족한다면 무시한다.
  //       if (workout.elapsedTime <= 0 || distancePerInterval <= 0 || durationPerInterval.seconds() <= 0) {
  //         return;
  //       }

  //       // 총 이동 거리 (meter)
  //       workout.distance = workout.distance + distancePerInterval;

  //       // 총 이동 거리를 km 으로 변환
  //       const totalDistanceAsKilometer = workout.distance / 1000;

  //       //////////////////////////////////////////////////////////
  //       // 속도 계산 (평균, 현재, 최고) - km per hour
  //       //////////////////////////////////////////////////////////
  //       workout.avgSpeed = totalDistanceAsKilometer / totalDuration.asHours();
  //       workout.currentSpeed = distancePerIntervalAsKilometer / durationPerInterval.asHours();
  //       workout.maxSpeed = max([workout.maxSpeed, workout.currentSpeed]) as number;

  //       //////////////////////////////////////////////////////////
  //       // 페이스 계산 (평균, 현재, 최고) - minutes per km
  //       //////////////////////////////////////////////////////////
  //       workout.avgPace = totalDuration.asMinutes() / totalDistanceAsKilometer;
  //       workout.currentPace = durationPerInterval.asMinutes() / distancePerIntervalAsKilometer;
  //       workout.maxPace = min([workout.maxPace || workout.currentPace, workout.currentPace]) as number; // 페이스는 숫자가 작을 수록 빠른거임

  //       //////////////////////////////////////////////////////////
  //       // 고도 계산 (최대 상승고도, 누적 고도, 현재 고도)
  //       //////////////////////////////////////////////////////////
  //       const currentAltitude = currentLocation.alt;
  //       const previousAtitude = lastLocation.alt;

  //       workout.currentElevation = currentAltitude;
  //       workout.maxElevation = max([workout.maxElevation, currentAltitude]) as number;
  //       workout.minElevation = min([workout.minElevation || workout.currentElevation, workout.currentPace]) as number;

  //       if (currentAltitude > previousAtitude) {
  //         workout.elevationGain += currentAltitude - previousAtitude;
  //       } else {
  //         workout.elevationLoss += previousAtitude - currentAltitude;
  //       }

  //       //////////////////////////////////////////////////////////
  //       // 구간 별 페이스 계산
  //       //////////////////////////////////////////////////////////
  //       const lastPace = last(workout.paces);
  //       // 페이스 구간 정보가 없거나, 현재 구간이 1km 를 넘어가면 새로운 구간을 생성한다.
  //       if (!lastPace || lastPace.distance + distancePerInterval > 1000) {
  //         workout.paces.push({
  //           startDate: currentTime.toISOString(),
  //           endDate: currentTime.toISOString(),
  //           distance: distancePerInterval,
  //           elevationGain: 0,
  //           elevationLoss: 0,
  //         });
  //       } else {
  //         lastPace.endDate = currentTime.toISOString();
  //         lastPace.distance += distancePerInterval;

  //         if (currentAltitude > previousAtitude) {
  //           lastPace.elevationGain += currentAltitude - previousAtitude;
  //         } else {
  //           lastPace.elevationLoss += previousAtitude - currentAltitude;
  //         }
  //       }

  //       //////////////////////////////////////////////////////////
  //       // 현재 소모한 칼로리 샘플 추가
  //       //////////////////////////////////////////////////////////
  //       // 평균 METs
  //       workout.mets = getMETs(workout.type, workout.avgSpeed);

  //       // 구간 METs
  //       const mets = getMETs(workout.type, workout.currentSpeed); // kcal/(kg*hr)
  //       const caloriePerInterval = ((mets * 3.5 * workout.weight) / 200) * durationPerInterval.asMinutes();

  //       // 누적 칼로리
  //       workout.calorie += caloriePerInterval;

  //       // 현재 위치 정보 저장
  //       workout.routes.push(currentLocation);
  //     });

  //     return workout;
  //   };

  //   AppleHealthKit.getWorkoutRouteSamples({ id: sample.id }, (error, results) => {
  //     if (error) {
  //       return;
  //     }

  //     createWorkout(sample, results.data).then(workoutContent => {
  //       setContent(workoutContent);
  //     });
  //   });
  // }, [sample]);

  useImperativeHandle(ref, () => {
    return {
      show: () => {
        sheetRef.current?.present();
      },
    };
  });

  const saveWorkout = async () => {
    try {
      if (!content) {
        return;
      }

      setIsLoading(true);
      await WorkoutAPI.createWorkout(content);
      refreshInfiniteQuery(['home-feed']);
      sheetRef.current?.dismiss();
    } catch (error) {
      Alert.alert('오류', '운동 정보 가져오다가 에러 났어요!' + `${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const renderPaceSplits = () => {
    if (!content) {
      return null;
    }

    return (
      <>
        <Text style={styles.itemText}>{'구간 정보'}</Text>
        {content.paces.map((p, index) => {
          const duration = dayjs(p.endDate).diff(dayjs(p.startDate));
          const pace = p.distance > 0 ? duration / (p.distance / 1000) : 0;
          const no = index + 1;

          return (
            <Text key={`${no}`}>{`${no} / 페이스: ${dayjs
              .duration(pace)
              .format('mm’ss”')} / 상승 고도: ${p.elevationGain.toFixed(1)} m / 하강 고도: ${p.elevationLoss.toFixed(
              1,
            )} m`}</Text>
          );
        })}
      </>
    );
  };

  const renderContent = () => {
    if (!content) {
      return;
    }

    return (
      <>
        <Text style={styles.itemText}>{`운동 시작: ${dayjs(content.startDate).format(
          'M월 D일(dd) A h시 mm분 ',
        )}, `}</Text>
        <Text style={styles.itemText}>{`운동 종료: ${dayjs(content.endDate).format('M월 D일(dd) A h시 mm분 ')}`}</Text>
        <Text style={styles.itemText2}>{'[운동 정보]'}</Text>
        <Text style={styles.itemText}>{`총 운동 시간: ${dayjs
          .duration(content.elapsedTime, 's')
          .format('HH mm:ss')}`}</Text>
        <Text style={styles.itemText}>{`총 이동 거리: ${content.distance.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`평균 속도: ${content.avgSpeed.toFixed(1)} km/h`}</Text>
        <Text style={styles.itemText}>{`최고 속도: ${content.maxSpeed.toFixed(1)} km/h`}</Text>
        <Text style={styles.itemText}>{`누적 상승 고도: ${content.elevationGain.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`누적 하강 고도: ${content.elevationLoss.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`최대 상승 고도: ${content.maxElevation.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`칼로리: ${content.calorie.toFixed(1)}`}</Text>
        <Text style={styles.itemText}>{`평균 METs: ${content.mets.toFixed(1)}`}</Text>

        <Text style={styles.itemText}>{`평균 페이스: ${content.avgPace.toFixed(1)} minutes/km`}</Text>
        <Text style={styles.itemText}>{`최고 페이스: ${content.maxPace.toFixed(1)} minutes/km`}</Text>
        {renderPaceSplits()}

        <Text style={styles.itemText}>{`걸음수: ${content.stepCount.toFixed(1)}`}</Text>
      </>
    );
  };

  const renderBackdrop = useCallback((props: BottomSheetBackdropProps) => {
    return <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />;
  }, []);

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={['60%']}
      handleComponent={null}
      backdropComponent={renderBackdrop}>
      <View style={{ flex: 1, paddingBottom: insets.bottom }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.contentContainer}>
          {renderContent()}
        </ScrollView>

        <Button style={{ marginHorizontal: sp(20) }} isLoading={isLoading} onPress={saveWorkout}>
          {tr('button.save')}
        </Button>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    padding: sp(10),
  },

  itemText: {
    ...Fonts.b2R,
    marginVertical: sp(3),
  },

  itemText2: {
    ...Fonts.b1B,
    marginVertical: sp(5),
  },
});

export default forwardRef(WorkoutInfoSheet);
