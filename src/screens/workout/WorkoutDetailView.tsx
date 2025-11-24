import Fonts from '@constants/Fonts';
import { BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { sp } from '@utils/index';
import dayjs from 'dayjs';
import { last } from 'lodash';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type LocationModel from 'src/model/Location';
import type PaceModel from 'src/model/Pace';
import type WorkoutModel from 'src/model/Workout';

interface Props {
  workout: WorkoutModel;
  routes: LocationModel[];
  paces: PaceModel[];
}

export interface WorkoutDetailViewMethods {
  show: () => void;
}

const WorkoutDetailView: ForwardRefRenderFunction<WorkoutDetailViewMethods, Props> = (
  { workout, routes, paces },
  ref,
) => {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);

  const currentLocation = last(routes);

  useImperativeHandle(ref, () => {
    return {
      show: () => {
        sheetRef.current?.present();
      },
    };
  });

  if (!workout) {
    return null;
  }

  const {
    startDate,
    endDate,
    elapsedTime,
    currentSpeed,
    avgSpeed,
    maxSpeed,
    avgPace,
    currentElevation,
    maxElevation,
    elevationGain,
    elevationLoss,
    calorie,
    mets,
    distance,
    stepCount,
    currentPace,
    maxPace,
    currentCadence,
    avgCadence,
    maxCadence,
  } = workout;

  const renderPaceSplits = () => {
    return (
      <>
        <Text style={styles.itemText}>{'구간 정보'}</Text>
        {paces?.map((p, index) => {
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

  return (
    <BottomSheetModal ref={sheetRef} index={0} snapPoints={['60%']}>
      <BottomSheetScrollView contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom }]}>
        <Text style={styles.itemText}>{`운동 시작: ${dayjs(startDate).format('MM/D HH:mm:ss')}, `}</Text>
        <Text style={styles.itemText}>{`운동 종료: ${dayjs(endDate).format('MM/D HH:mm:ss')}`}</Text>
        <Text style={styles.itemText2}>{'[운동 정보]'}</Text>
        <Text style={styles.itemText}>{`총 운동 시간: ${dayjs
          .duration(elapsedTime, 's')
          .format('HH : mm : ss')}`}</Text>
        <Text style={styles.itemText}>{`총 이동 거리: ${distance.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`현재 속도: ${currentSpeed.toFixed(1)} km/h`}</Text>
        <Text style={styles.itemText}>{`평균 속도: ${avgSpeed.toFixed(1)} km/h`}</Text>
        <Text style={styles.itemText}>{`최고 속도: ${maxSpeed.toFixed(1)} km/h`}</Text>
        <Text style={styles.itemText}>{`현재 고도: ${currentElevation.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`누적 상승 고도: ${elevationGain.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`누적 하강 고도: ${elevationLoss.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`최대 상승 고도: ${maxElevation.toFixed(1)} m`}</Text>
        <Text style={styles.itemText}>{`칼로리: ${calorie.toFixed(1)}`}</Text>
        <Text style={styles.itemText}>{`평균 METs: ${mets.toFixed(1)}`}</Text>

        <Text style={styles.itemText}>{`현재 페이스: ${currentPace.toFixed(1)} minutes/km`}</Text>
        <Text style={styles.itemText}>{`평균 페이스: ${avgPace.toFixed(1)} minutes/km`}</Text>
        <Text style={styles.itemText}>{`최고 페이스: ${maxPace.toFixed(1)} minutes/km`}</Text>
        {renderPaceSplits()}

        <Text style={styles.itemText2}>{'[만보기 정보]'}</Text>
        <Text style={styles.itemText}>{`걸음수: ${stepCount.toFixed(1)}`}</Text>
        <Text style={styles.itemText}>{`현재 케이던스: ${currentCadence.toFixed(1)} spm`}</Text>
        <Text style={styles.itemText}>{`평균 케이던스: ${avgCadence.toFixed(1)} spm`}</Text>
        <Text style={styles.itemText}>{`최고 케이던스: ${maxCadence.toFixed(1)} spm`}</Text>

        {currentLocation && (
          <>
            <Text style={styles.itemText2}>{'[GPS 정보]'}</Text>
            <Text>{`Timestamp: ${dayjs(currentLocation.timestamp).format('MM/DD, HH:mm:ss')}`}</Text>
            <Text>Longitude: {currentLocation.lng.toFixed(2)}</Text>
            <Text>Latitude: {currentLocation.lat.toFixed(2)}</Text>
            <Text>Altitude: {currentLocation.alt?.toFixed(2)}</Text>
            <Text>Heading: {currentLocation.heading?.toFixed(2)}</Text>
            <Text>Accuracy: {currentLocation.acc.toFixed(2)} m</Text>
            <Text>Speed: {currentLocation.speed?.toFixed(2)} m/s</Text>
          </>
        )}
      </BottomSheetScrollView>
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

export default forwardRef(WorkoutDetailView);
