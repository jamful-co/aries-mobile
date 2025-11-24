import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutDetailViewMethods } from '@screens/workout/WorkoutDetailView';
import Pause from '@svgs/Pause';
import Start from '@svgs/Start';
import Stop from '@svgs/Stop';
import { sp, numberFormatFixed } from '@utils/index';
import dayjs from 'dayjs';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useRef, useCallback, useImperativeHandle } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetFooter } from '@gorhom/bottom-sheet';
import type { BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, interpolate } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useWorkoutLiveSummaryRecords } from '@hooks/useWorkoutSummary';
import Loading from '@components/Loading';
import type WorkoutModel from 'src/model/Workout';
import WorkoutDetailView from '@screens/workout/WorkoutDetailView';
import type LocationModel from 'src/model/Location';
import type PaceModel from 'src/model/Pace';
import Config from 'react-native-config';
import { WorkoutType } from '@constants/index';
import { tr } from '@utils/intl';
import GoalProgressBar from '@screens/workout/GoalProgressBar';
import MatchProgressBar from '@screens/workout/MatchProgressBar';

interface Props {
  workout: WorkoutModel;
  routes: LocationModel[];
  paces: PaceModel[];
  isLoading: boolean;
  sheetTop: SharedValue<number>;
  onChangeHeight: (height: number) => void;
  completeWorkout: () => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
}

export interface WorkoutInfoViewMethods {
  sheetDown: () => void;
}

const WorkoutInfoView: ForwardRefRenderFunction<WorkoutInfoViewMethods, Props> = (
  {
    workout,
    routes = [],
    paces = [],
    completeWorkout,
    pauseWorkout,
    resumeWorkout,
    onChangeHeight,
    isLoading,
    sheetTop,
  },
  ref,
) => {
  const dimensions = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheet>(null);
  const workoutDetailRef = useRef<WorkoutDetailViewMethods>(null);

  const elapsedTimeInMinutes = workout.elapsedTime / 60;
  // TODO: 디자인 맞춰서 변경
  const snapBottomPadding = insets.bottom || sp(16);
  const snapPoints: number[] = [
    sp(168) + snapBottomPadding,
    sp(!!workout?.courseId || workout.goal ? 374 : 302) + snapBottomPadding,
  ]; // bottom에서부터의 거리 snap point들
  const snapDiff = snapPoints[1] - snapPoints[0];
  const snapOffsetsNormal: number[] = [
    dimensions.height - snapPoints[1] + snapDiff * 0.5,
    dimensions.height - snapPoints[0] - snapDiff * 0.2,
  ]; // [opacity가 줄어들기 시작할 offset, opacity가 0이 될 offset]
  const snapOffsetsSlim: number[] = [
    dimensions.height - snapPoints[1] + snapDiff * 0.7,
    dimensions.height - snapPoints[0] - snapDiff * 0.2,
  ]; // [opacity가 0보다 커지기 시작할 offset, opacity가 1이 될 offset]

  useImperativeHandle(
    ref,
    () => {
      return {
        sheetDown: () => {
          sheetRef.current?.snapToIndex(0);
        },
      };
    },
    [],
  );

  const handleWorkoutDetailPress = () => {
    workoutDetailRef.current?.show();
  };

  const renderOptionalItem = (isCompact: boolean) => {
    const quantityData = ((): { title: string; value: string | number } => {
      switch (workout.type) {
        case 'walking':
          return {
            title: tr('label.calories'),
            value: numberFormatFixed(workout.calorie, 0),
          };
        default:
          return {
            title: `${tr('label.pace')} /km`,
            value: dayjs.duration(workout.currentPace, 'minute').format(workout.currentPace > 10 ? 'mm’ss”' : 'm’ss”'),
          };
      }
    })();

    return (
      <>
        <Text style={styles.quantityType}>{quantityData.title}</Text>
        <Text style={[styles.quantityValue, isCompact ? Fonts.h5 : null]}>{quantityData.value}</Text>
      </>
    );
  };

  const renderOptionalRow = () => {
    const hasThirdInfo = workout.type !== WorkoutType.Walking && workout.type !== WorkoutType.Running;
    const gridStyle = hasThirdInfo ? styles.compactGridItem : styles.gridItem;

    return (
      <View style={[styles.gridRow, hasThirdInfo && { justifyContent: 'space-between' }]}>
        {/* 속도 */}
        <View style={gridStyle}>
          <Text style={styles.quantityType}>{tr('label.speed')} km/h</Text>
          <Text style={[styles.quantityValue, hasThirdInfo && Fonts.h5]}>{workout.currentSpeed.toFixed(1)}</Text>
        </View>

        {!hasThirdInfo && <View style={styles.dividerVertical} />}

        {/* 운동에 따라 다른 정보 */}
        <View style={gridStyle}>{renderOptionalItem(hasThirdInfo)}</View>

        {/* 고도 정보 필요한 경우 */}
        {hasThirdInfo && (
          <View style={gridStyle}>
            <Text style={styles.quantityType}>{tr('course.detail.elevation.gain')} m</Text>
            <Text style={[styles.quantityValue, Fonts.h5]}>{workout.elevationGain.toFixed(0)}</Text>
          </View>
        )}
      </View>
    );
  };

  const handleSheetIndexChange = (index: number) => {
    const sheetHeight = snapPoints[index] + insets.bottom;
    onChangeHeight(sheetHeight);
  };

  const sheetFooter = useCallback(
    (props: BottomSheetFooterProps) => {
      return (
        <BottomSheetFooter {...props}>
          <View style={[styles.buttonControl, { paddingBottom: snapBottomPadding }]}>
            {workout.status === 'ongoing' ? (
              <View style={styles.workoutButtons}>
                <Touchable style={styles.workoutButtonPause} onPress={pauseWorkout}>
                  <Pause />
                </Touchable>

                {Config.APP_ENV === 'development' && (
                  <Touchable style={styles.detailInfoButton} onPress={handleWorkoutDetailPress}>
                    <Text>상세 정보</Text>
                  </Touchable>
                )}
              </View>
            ) : (
              <View style={styles.workoutButtons}>
                <Touchable style={styles.workoutButtonStop} disabled={isLoading} onPress={completeWorkout}>
                  {isLoading ? <Loading size={sp(23)} thickness={sp(2)} gradation={true} /> : <Stop size={sp(23)} />}
                  <Text style={styles.workoutButtonTextStop}>{tr('label.workout.stop')}</Text>
                </Touchable>

                <Touchable style={styles.workoutButtonStart} disabled={isLoading} onPress={resumeWorkout}>
                  <Start size={sp(23)} />
                  <Text style={styles.workoutButtonTextStart}>{tr('label.workout.resume')}</Text>
                </Touchable>
              </View>
            )}
          </View>
        </BottomSheetFooter>
      );
    },
    [snapBottomPadding, workout.status, pauseWorkout, isLoading, completeWorkout, resumeWorkout],
  );

  const sheetNormalStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(sheetTop.value, snapOffsetsNormal, [1, 0], 'clamp'),
    };
  });

  const sheetSlimStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(sheetTop.value, snapOffsetsSlim, [0, 1], 'clamp'),
    };
  });

  const summaryRecords = useWorkoutLiveSummaryRecords(workout);

  return (
    <BottomSheet
      ref={sheetRef}
      index={1}
      style={styles.sheetContainer}
      backgroundStyle={styles.sheetContainer}
      snapPoints={snapPoints}
      animatedPosition={sheetTop}
      enableOverDrag={false}
      enableContentPanningGesture={true}
      enablePanDownToClose={false}
      handleStyle={styles.sheetHandleContainer}
      handleIndicatorStyle={styles.sheetHandle}
      footerComponent={sheetFooter}
      onChange={handleSheetIndexChange}>
      <BottomSheetView>
        <Animated.View style={[styles.container, sheetNormalStyle]}>
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              {/* 시간 */}
              <View style={styles.gridItem}>
                <Text style={[styles.quantityType, { color: Colors.PRIMARY_BLUE }]}>{tr('label.elapsed.time')}</Text>
                <Text style={[styles.quantityValue, { color: Colors.PRIMARY_BLUE }]}>
                  {dayjs.duration(elapsedTimeInMinutes, 'm').format(elapsedTimeInMinutes >= 60 ? 'HH:mm:ss' : 'mm:ss')}
                </Text>
              </View>

              <View style={styles.dividerVertical} />

              {/* 거리 */}
              <View style={styles.gridItem}>
                <Text style={styles.quantityType}>{tr('label.workout.distance')} km</Text>
                <Text style={styles.quantityValue}>{(workout.distance / 1000).toFixed(2)}</Text>
              </View>
            </View>

            <View style={styles.dividerHorizontal} />

            {renderOptionalRow()}
          </View>

          <GoalProgressBar workout={workout} />
          {!!workout.courseId && <MatchProgressBar workout={workout} routes={routes} />}
        </Animated.View>

        <Animated.View style={[styles.container, sheetSlimStyle]}>
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              {summaryRecords.map((r, idx) => (
                <View style={styles.compactGridItem} key={`summary-record-${idx}`}>
                  <Text style={[styles.quantityType, idx === 0 && { color: Colors.PRIMARY_BLUE }]}>
                    {r.label} {r.unit}
                  </Text>
                  <Text style={[styles.quantityValue, Fonts.h5, idx === 0 && { color: Colors.PRIMARY_BLUE }]}>
                    {r.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        {Config.APP_ENV === 'development' && (
          <WorkoutDetailView ref={workoutDetailRef} workout={workout} routes={routes} paces={paces} />
        )}
      </BottomSheetView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  sheetContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: sp(37),
    borderTopRightRadius: sp(37),
    overflow: 'hidden',
  },

  sheetHandleContainer: {
    paddingTop: sp(8),
    paddingBottom: sp(16),
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  sheetHandle: {
    width: sp(37),
    height: sp(5),
    backgroundColor: Colors.COOL_GREY_50,
    borderRadius: sp(3),
  },

  container: {
    width: '100%',
    position: 'absolute',
  },

  grid: {
    width: '100%',
  },

  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: sp(20),
  },

  gridItem: {
    flex: 1,
  },

  compactGridItem: {
    flex: 1,
    flexGrow: 1,
  },

  dividerHorizontal: {
    height: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
    marginTop: sp(15),
    marginBottom: sp(13),
    marginHorizontal: sp(40),
  },

  dividerVertical: {
    width: sp(1),
    height: sp(65),
    backgroundColor: Colors.COOL_GREY_20,
    marginHorizontal: sp(10),
  },

  quantityType: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
    textAlign: 'center',
  },

  quantityValue: {
    ...Fonts.h3,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
    lineHeight: sp(44),
  },

  buttonControl: {
    // height: sp(90),
    backgroundColor: Colors.WHITE,
  },

  detailInfoButton: {
    position: 'absolute',
    right: sp(50),
    top: sp(40),
  },

  workoutButtons: {
    height: sp(90),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  workoutButtonStart: {
    width: sp(152),
    height: sp(50),
    borderRadius: sp(16),
    backgroundColor: Colors.PRIMARY_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginHorizontal: sp(5),
  },

  workoutButtonTextStart: {
    ...Fonts.b2B,
    color: Colors.WHITE,
    marginLeft: sp(6),
  },

  workoutButtonPause: {
    width: sp(90),
    height: sp(90),
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: sp(23),
  },

  workoutButtonStop: {
    width: sp(152),
    height: sp(50),
    borderRadius: sp(16),
    backgroundColor: Colors.COOL_GREY_20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginHorizontal: sp(5),
  },

  workoutButtonTextStop: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
    marginLeft: sp(6),
  },
});

export default forwardRef(WorkoutInfoView);
