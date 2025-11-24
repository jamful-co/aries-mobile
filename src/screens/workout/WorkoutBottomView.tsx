import { track } from '@amplitude/analytics-react-native';
import WorkoutAPI from '@apis/WorkoutAPI';
import Bugsnag from '@bugsnag/react-native';
import LoggingEvents from '@constants/LoggingEvents';
import RouteNames from '@constants/RouteNames';
import useCourseChart from '@hooks/useCourseChart';
import useMeQuery from '@hooks/useMeQuery';
import usePopup from '@hooks/usePopup';
import type { MainStackScreenProps } from '@navigators/types';
import type { ExtractedObservables } from '@nozbe/watermelondb/react';
import { withObservables } from '@nozbe/watermelondb/react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { voiceGuideConfigState } from '@recoils/voiceGuideConfig';
import type { WorkoutConfig } from '@recoils/workoutConfig.recoil';
import type { WorkoutInfoViewMethods } from '@screens/workout/WorkoutInfoView';
import WorkoutInfoView from '@screens/workout/WorkoutInfoView';
import type { WorkoutSelectMethods } from '@screens/workout/WorkoutSelectView';
import WorkoutSelect from '@screens/workout/WorkoutSelectView';
import WorkoutService from '@services/WorkoutService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getCourseMatchPct } from '@utils/index';
import { tr } from '@utils/intl';
import dayjs from 'dayjs';
import type { Dispatch, RefObject } from 'react';
import { useCallback, useRef } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useRecoilValue } from 'recoil';
import { of } from 'rxjs';
import type WorkoutModel from 'src/model/Workout';

const getObservables = ({ workout }: { workout: WorkoutModel | undefined }) => ({
  workout: workout ?? of(undefined),
  routes: workout?.locations ?? of(undefined),
  paces: workout?.paces ?? of(undefined),
});

interface Props extends ExtractedObservables<ReturnType<typeof getObservables>> {
  sheetTop: SharedValue<number>;
  setBottomPadding: Dispatch<React.SetStateAction<number>>;
  infoViewRef: RefObject<WorkoutInfoViewMethods>;
}

const WorkoutBottomView = ({ infoViewRef, workout, routes = [], paces = [], sheetTop, setBottomPadding }: Props) => {
  const queryClient = useQueryClient();
  const navigation = useNavigation<MainStackScreenProps<RouteNames.Workout>['navigation']>();
  const route = useRoute<MainStackScreenProps<RouteNames.Workout>['route']>();
  const workoutSelectRef = useRef<WorkoutSelectMethods>(null);
  const voiceGuideConfig = useRecoilValue(voiceGuideConfigState);

  const user = useMeQuery();
  const popup = usePopup();

  const courseId = route.params?.courseId || workout?.courseId;
  const followMode = !!courseId;

  const courseChart = useCourseChart(courseId);

  const { mutate, isPending } = useMutation({
    mutationKey: ['save-workout'],
    mutationFn: async () => {
      if (!workout) {
        throw new Error('There is no workout data.');
      }

      return workout.toWorkoutContent().then(content => {
        return WorkoutAPI.createWorkout({
          ...content,
          courseMatchPct: getCourseMatchPct(
            courseChart?.routes.map(r => [r.lng, r.lat]) ?? [],
            routes.map(r => [r.lng, r.lat]),
          ),
        });
      });
    },
    onSuccess: result => {
      if (workout?.id) {
        WorkoutService.saveWorkoutToDevice(workout.id);
      }

      const loggingProps: Record<string, any> = {
        'workout id': result.id,
        'workout type': result.content.type,
        'workout active time': dayjs.duration(result.content.elapsedTime, 'second').format('HH:mm:ss'),
        'workout end date': dayjs(result.content.endDate).format('YYYY-MM-DD HH:mm'),
      };

      if (result.content.goal) {
        loggingProps['workout goal type'] = result.content.goal.quantityType;

        const normalizedValue =
          result.content.goal.quantityType === 'time'
            ? result.content.elapsedTime / 60
            : result.content.distance / 1000;
        const targetValue = result.content.goal.value;

        loggingProps['achieved workout goal'] = normalizedValue >= targetValue ? 'archieved' : 'not archived';
      } else {
        loggingProps['workout goal type'] = 'none';
        loggingProps['achieved workout goal'] = 'none';
      }

      track(LoggingEvents.CompletedWorkout, loggingProps);

      navigation.goBack();
      navigation.navigate(RouteNames.Summary, { workoutId: result.id });

      WorkoutService.currentWorkoutId = undefined;

      queryClient.invalidateQueries({ queryKey: ['home-feed'] });
    },
    onError: () => {
      popup.open({
        title: tr('popup.resave.workout.title'),
        message: tr('popup.resave.workout.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.ok'),
            isActive: true,
          },
        ],
      });
    },
  });

  const cancelWorkout = () => {
    navigation.goBack();
  };

  const startWorkout = async (workoutConfig: WorkoutConfig) => {
    try {
      const goalType = workoutConfig[workoutConfig.workoutType].goal;
      const workoutStartOptions = {
        type: workoutConfig.workoutType,
        weight: user?.weight ?? 0,
        goal:
          !followMode && goalType !== 'none'
            ? {
                quantityType: goalType,
                value: workoutConfig[workoutConfig.workoutType][goalType],
              }
            : undefined,
        courseId,
        voiceGuideEnabled: voiceGuideConfig.courseDeviationGuide || voiceGuideConfig.distanceGuide,
      };

      await WorkoutService.start(workoutStartOptions);
    } catch (error) {
      workoutSelectRef.current?.show();

      popup.open({
        title: tr('popup.start.workout.error.title'),
        message: tr('popup.start.workout.error.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });

      Bugsnag.notify({ name: 'Workout Service', message: 'Failed to start workout' }, event => {
        event.addMetadata('Error Info', { message: (error as any)?.message ?? '' });
      });
    }
  };

  const pauseWorkout = useCallback(() => {
    WorkoutService.pause();
  }, []);

  const resumeWorkout = useCallback(() => {
    WorkoutService.resume();
  }, []);

  const completeWorkout = useCallback(async () => {
    try {
      if (!workout) {
        return;
      }

      if (workout.distance <= 10 || workout.elapsedTime <= 13) {
        popup.open({
          title: tr('popup.stop.workout.error.title'),
          message: tr('popup.stop.workout.error.message'),
          alignButtons: 'horizontal',
          buttons: [
            {
              text: tr('popup.button.back'),
              onPress: () => {
                WorkoutService.resume();
              },
            },
            {
              text: tr('popup.button.stop.workout'),
              isActive: true,
              onPress: async () => {
                await WorkoutService.stop();
                WorkoutService.currentWorkoutId = undefined;
                navigation.goBack();
              },
            },
          ],
        });

        return;
      }

      await WorkoutService.stop();

      mutate();
    } catch (error) {
      Bugsnag.notify({ name: 'Workout', message: (error as any)?.message ?? 'There is unknown error' });
    }
  }, [workout, mutate, popup, navigation]);

  const handleSheetHeightChange = (newHeight: number) => {
    setBottomPadding(newHeight);
  };

  return (
    <>
      {/* 운동 시작 전 설정 */}
      <WorkoutSelect
        ref={workoutSelectRef}
        workout={workout}
        sheetTop={sheetTop}
        onCancelWorkout={cancelWorkout}
        onStartWorkout={startWorkout}
      />

      {/* 운동 시작 후 정보 */}
      {workout && (
        <WorkoutInfoView
          ref={infoViewRef}
          workout={workout}
          routes={routes}
          paces={paces}
          isLoading={isPending}
          sheetTop={sheetTop}
          pauseWorkout={pauseWorkout}
          resumeWorkout={resumeWorkout}
          completeWorkout={completeWorkout}
          onChangeHeight={handleSheetHeightChange}
        />
      )}
    </>
  );
};

const enhance = withObservables(['workout'], getObservables);
const EnhancedWorkoutBottomView = enhance(WorkoutBottomView);

export default EnhancedWorkoutBottomView;
