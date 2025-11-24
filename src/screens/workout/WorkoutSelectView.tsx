import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useRef, useState, useImperativeHandle } from 'react';
import { StyleSheet, View, Text, Linking, Platform } from 'react-native';
import { RESULTS } from 'react-native-permissions';
import WorkoutButton from '@screens/workout/WorkoutButton';
import type { WorkoutConfig, WorkoutTypeConfig } from '@recoils/workoutConfig.recoil';
import { workoutConfigState } from '@recoils/workoutConfig.recoil';
import { useRecoilState } from 'recoil';
import BottomSheet, { BottomSheetView, useBottomSheetTimingConfigs } from '@gorhom/bottom-sheet';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { SharedValue } from 'react-native-reanimated';
import Button from '@components/Button';
import Touchable from '@components/Touchable';
import { getDistance, sp } from '@utils/index';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import WorkoutConfigSheet from '@screens/workout/WorkoutConfig';
import type { WorkoutConfigMethods } from '@screens/workout/WorkoutConfig';
import GeolocationService from '@services/GeolocationService';
import usePopup from '@hooks/usePopup';
import PedometerService from '@services/PedometerService';
import { produce } from 'immer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackgroundGeolocation from 'react-native-background-geolocation';
import type WorkoutModel from 'src/model/Workout';
import { WorkoutType } from '@constants/index';
import { tr } from '@utils/intl';
import { useRoute } from '@react-navigation/native';
import type { MainStackScreenProps } from '@navigators/types';
import type RouteNames from '@constants/RouteNames';
import useCourseChart from '@hooks/useCourseChart';

interface Props {
  workout?: WorkoutModel;
  sheetTop: SharedValue<number>;
  onCancelWorkout: () => void;
  onStartWorkout: (workoutConfig: WorkoutConfig) => void;
}

export interface WorkoutSelectMethods {
  close: () => void;
  show: () => void;
}

export const InitialContentHeight = sp(360);

const WorkoutSelect: ForwardRefRenderFunction<WorkoutSelectMethods, Props> = (
  { workout, onCancelWorkout, onStartWorkout, sheetTop },
  ref,
): JSX.Element => {
  const insets = useSafeAreaInsets();
  const initialSnapPoints = [InitialContentHeight + (insets.bottom || sp(16))];
  const selectSheet = useRef<BottomSheetModal>(null);
  const configSheet = useRef<WorkoutConfigMethods>(null);
  const animationConfig = useBottomSheetTimingConfigs({ duration: 100 });
  const [workoutConfig, setWorkoutConfig] = useRecoilState(workoutConfigState);
  const [draftState, setDraftState] = useState(() => {
    return produce(workoutConfig, _ => {});
  });
  const popup = usePopup();

  const { params } = useRoute<MainStackScreenProps<RouteNames.Workout>['route']>();
  const followMode = !!params?.courseId;
  const courseChart = useCourseChart(params?.courseId);

  useImperativeHandle(
    ref,
    () => {
      return {
        close: () => {
          selectSheet.current?.close();
        },
        show: () => {
          selectSheet.current?.expand();
        },
      };
    },
    [],
  );

  const generateWorkoutGoalButton = () => {
    if (followMode) {
      return null;
    }

    if ([WorkoutType.Hiking, WorkoutType.TrailRunning, WorkoutType.MountainBiking].includes(draftState.workoutType)) {
      return null;
    }

    return (
      <Touchable
        style={styles.goalTextButton}
        onPress={() => {
          selectSheet.current?.close();
          configSheet.current?.show();
        }}>
        <Text style={styles.goalText}>{generateWorkoutGoalText()}</Text>
      </Touchable>
    );
  };

  const generateWorkoutGoalText = () => {
    const selectedConfig = draftState[draftState.workoutType];
    if (selectedConfig.goal === 'none') {
      return tr('workout.set.goal');
    }

    if (selectedConfig.goal === 'distance') {
      return tr('workout.goal.distance', { distance: selectedConfig.distance });
    }

    return tr('workout.goal.time', { time: selectedConfig.time });
  };

  const handleWorkoutTypePress = (workoutType: WorkoutType) => () => {
    setDraftState(
      produce(draftState, draft => {
        draft.workoutType = workoutType;
      }),
    );
  };

  const checkRequirements = async (): Promise<boolean> => {
    const locationStatus = await GeolocationService.checkAuthorization();
    if (
      locationStatus !== BackgroundGeolocation.AUTHORIZATION_STATUS_ALWAYS &&
      locationStatus !== BackgroundGeolocation.AUTHORIZATION_STATUS_WHEN_IN_USE
    ) {
      popup.open({
        title: tr('popup.location.permission.title'),
        message: tr('popup.location.permission.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
          },
          {
            text: tr('popup.button.gotosetting'),
            isActive: true,
            onPress: () => {
              Linking.openSettings();
            },
          },
        ],
      });

      return false;
    }

    if (
      [WorkoutType.Walking, WorkoutType.Running, WorkoutType.TrailRunning, WorkoutType.Hiking].includes(
        draftState.workoutType,
      )
    ) {
      const permissionStatus = await PedometerService.requestPermission();
      if (permissionStatus !== RESULTS.GRANTED) {
        popup.open({
          title: Platform.select({
            ios: tr('popup.fitness.access.ios.title'),
            default: tr('popup.fitness.access.aos.title'),
          }),
          message: Platform.select({
            ios: tr('popup.fitness.access.ios.message'),
            default: tr('popup.fitness.access.aos.message'),
          }),
          alignButtons: 'horizontal',
          buttons: [
            {
              text: tr('popup.button.cancel'),
            },
            {
              text: tr('popup.button.gotosetting'),
              isActive: true,
              onPress: () => {
                Linking.openSettings();
              },
            },
          ],
        });

        return false;
      }
    }

    return true;
  };

  const handleStartPress = async () => {
    setWorkoutConfig(draftState);
    const result = await checkRequirements();
    if (!result) {
      return;
    }

    // 현재 위치에서 시작지점까지 거리 확인
    try {
      if (courseChart) {
        const startLocation = courseChart.routes[0];
        const currentLocation = await BackgroundGeolocation.getCurrentPosition({
          timeout: 1, // seconds
          maximumAge: 5000, // Accept the last-known-location if not older than 5000 ms.
        });

        if (startLocation && currentLocation) {
          const distanceToStart = getDistance(
            [
              [startLocation.lng, startLocation.lat],
              [currentLocation.coords.longitude, currentLocation.coords.latitude],
            ],
            { units: 'meters' },
          );

          if (distanceToStart > 100) {
            popup.open({
              title: tr('popup.start.position.title'),
              message: tr('popup.start.position.message'),
              alignButtons: 'horizontal',
              buttons: [
                {
                  text: tr('button.cancel'),
                },
                {
                  text: tr('button.start.workout'),
                  isActive: true,
                  onPress: () => {
                    selectSheet.current?.close();
                    onStartWorkout(draftState);
                  },
                },
              ],
            });
            return;
          }
        }
      }
    } catch {
      // TODO: handle error
    }

    selectSheet.current?.close();
    onStartWorkout(draftState);
  };

  const handleConfigSave = (draftTypeState: WorkoutTypeConfig) => {
    const newState = produce(draftState, draft => {
      draft[draftState.workoutType] = draftTypeState;
    });
    setDraftState(newState);
    setWorkoutConfig(newState);
    selectSheet.current?.expand();
  };

  const handleConfigCancel = () => {
    selectSheet.current?.expand();
  };

  return (
    <>
      <BottomSheet
        ref={selectSheet}
        index={workout ? -1 : 0}
        style={styles.sheetContainer}
        backgroundStyle={styles.sheetContainer}
        animateOnMount={false}
        snapPoints={initialSnapPoints}
        handleComponent={null}
        animatedPosition={sheetTop}
        animationConfigs={animationConfig}
        enableOverDrag={false}
        enableContentPanningGesture={false}
        enablePanDownToClose={false}>
        <BottomSheetView>
          <View style={styles.bottomContent}>
            <View style={styles.contentContainer}>
              <View style={styles.contentHeader}>
                <Text style={styles.sectionTitle}>운동 선택</Text>
                {generateWorkoutGoalButton()}
              </View>

              <View style={styles.container}>
                <View style={styles.selectWorkout}>
                  <WorkoutButton
                    type={WorkoutType.Walking}
                    selected={draftState.workoutType === WorkoutType.Walking}
                    onPress={handleWorkoutTypePress(WorkoutType.Walking)}
                  />
                  <WorkoutButton
                    type={WorkoutType.Running}
                    selected={draftState.workoutType === WorkoutType.Running}
                    onPress={handleWorkoutTypePress(WorkoutType.Running)}
                  />
                  <WorkoutButton
                    type={WorkoutType.Biking}
                    selected={draftState.workoutType === WorkoutType.Biking}
                    onPress={handleWorkoutTypePress(WorkoutType.Biking)}
                  />
                </View>
                <View style={[styles.selectWorkout, { marginTop: sp(16) }]}>
                  <WorkoutButton
                    type={WorkoutType.Hiking}
                    selected={draftState.workoutType === WorkoutType.Hiking}
                    onPress={handleWorkoutTypePress(WorkoutType.Hiking)}
                  />
                  <WorkoutButton
                    type={WorkoutType.TrailRunning}
                    selected={draftState.workoutType === WorkoutType.TrailRunning}
                    onPress={handleWorkoutTypePress(WorkoutType.TrailRunning)}
                  />
                  <WorkoutButton
                    type={WorkoutType.MountainBiking}
                    selected={draftState.workoutType === WorkoutType.MountainBiking}
                    onPress={handleWorkoutTypePress(WorkoutType.MountainBiking)}
                  />
                </View>
              </View>

              <Button style={styles.startButton} isLoading={false} onPress={handleStartPress}>
                {tr('home.banner.start')}
              </Button>

              <Touchable onPress={onCancelWorkout}>
                <Text style={styles.laterButton}>{tr('button.cancel')}</Text>
              </Touchable>
            </View>
          </View>
        </BottomSheetView>
      </BottomSheet>

      <WorkoutConfigSheet
        ref={configSheet}
        workoutType={draftState.workoutType}
        workoutTypeConfig={draftState[draftState.workoutType]}
        onSave={handleConfigSave}
        onCancel={handleConfigCancel}
      />
    </>
  );
};

const styles = StyleSheet.create({
  sheetContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: sp(37),
    borderTopRightRadius: sp(37),
  },

  contentHeader: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: sp(24),
  },

  bottomContent: {
    backgroundColor: Colors.WHITE,
    borderTopLeftRadius: sp(37),
    borderTopRightRadius: sp(37),
  },

  contentContainer: {
    paddingTop: sp(20),
    alignItems: 'center',
  },

  container: {
    alignSelf: 'stretch',
    marginTop: sp(16),
    marginBottom: sp(24),
  },

  selectWorkout: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: sp(40),
  },

  goalTextButton: {
    height: sp(32),
    position: 'absolute',
    top: sp(-8),
    right: sp(-8),
    justifyContent: 'center',
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(20),
  },

  goalText: {
    paddingHorizontal: sp(10),
    ...Fonts.b3B,
    lineHeight: sp(32),
    color: Colors.PRIMARY_BLUE,
  },

  sectionTitle: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  startButton: {
    marginBottom: sp(12),
    marginHorizontal: sp(24),
  },

  laterButton: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
    paddingBottom: 400,
  },

  title: {
    ...Fonts.h5,
    color: Colors.PRIMARY_DARK_BLUE,
    textAlign: 'center',
  },

  pendingContainer: {
    paddingHorizontal: sp(24),
    paddingBottom: sp(66),
    alignItems: 'center',
  },

  counting: {
    marginTop: sp(29),
    width: sp(195),
    height: sp(195),
  },
});

export default forwardRef(WorkoutSelect);
