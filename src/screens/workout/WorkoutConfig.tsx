import Button from '@components/Button';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { WorkoutType } from '@constants/index';
import type { WorkoutTypeConfig } from '@recoils/workoutConfig.recoil';
import StepCounter from '@screens/workout/StepCounter';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { produce } from 'immer';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AnimatedTouchable = Animated.createAnimatedComponent(Touchable);

interface Props {
  onSave: (draftTypeConfig: WorkoutTypeConfig) => void;
  onCancel: () => void;
  workoutType: WorkoutType;
  workoutTypeConfig: WorkoutTypeConfig;
}

export interface WorkoutConfigMethods {
  show: () => void;
  hide: () => void;
}

const WorkoutConfigSheet: ForwardRefRenderFunction<WorkoutConfigMethods, Props> = (
  { onSave, onCancel, workoutType, workoutTypeConfig },
  ref,
) => {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const height = useSharedValue(windowHeight);
  const [draftState, setDraftState] = useState<WorkoutTypeConfig>(() => {
    return produce(workoutTypeConfig, _ => {});
  });

  useEffect(() => {
    if (!visible) {
      return;
    }

    setDraftState(produce(workoutTypeConfig, _ => {}));
  }, [visible, workoutTypeConfig]);

  useImperativeHandle(
    ref,
    () => {
      return {
        show: () => {
          setVisible(true);
        },
        hide: () => {
          setVisible(false);
        },
      };
    },
    [],
  );

  const handleChangeGoal = (goal: 'distance' | 'time' | 'none') => () => {
    setDraftState(
      produce(draftState, draft => {
        draft.goal = goal;
      }),
    );
  };

  const handleSavePress = () => {
    onSave(draftState);
    setVisible(false);
  };

  const handleCancelPress = () => {
    setVisible(false);
    onCancel();
  };

  const handleValueChanged = (goal: 'distance' | 'time', value: number) => {
    setDraftState(
      produce(draftState, draft => {
        draft.goal = goal;
        draft[goal] = value;
      }),
    );
  };

  const translateStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withTiming(visible ? 0 : height.value, { duration: 200 }),
        },
      ],
    };
  });

  const opacityStyles = useAnimatedStyle(() => {
    return {
      opacity: withTiming(visible ? 0.2 : 0, { duration: 200 }),
    };
  });

  const handleContentLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    height.value = nativeEvent.layout.height;
  };

  return (
    <View style={styles.container} pointerEvents={visible ? 'auto' : 'none'}>
      <AnimatedTouchable style={[styles.scrim, opacityStyles]} onPress={handleCancelPress} />

      <Animated.View
        onLayout={handleContentLayout}
        style={[styles.contentContainer, { paddingBottom: insets.bottom === 0 ? 24 : insets.bottom }, translateStyles]}>
        <>
          <Text style={styles.sectionTitle}>{tr('label.workout.goal')}</Text>

          <View style={styles.goalContainer}>
            <Touchable
              style={[styles.goalItem, draftState.goal === 'distance' && { backgroundColor: Colors.PRIMARY_BLUE }]}
              onPress={handleChangeGoal('distance')}>
              <Text style={[styles.goalText, draftState.goal === 'distance' && { color: Colors.WHITE }]}>
                {tr('label.distance')}
              </Text>
            </Touchable>

            <View style={styles.goalItemDivider} />

            <Touchable
              style={[styles.goalItem, draftState.goal === 'time' && { backgroundColor: Colors.PRIMARY_BLUE }]}
              onPress={handleChangeGoal('time')}>
              <Text style={[styles.goalText, draftState.goal === 'time' && { color: Colors.WHITE }]}>
                {tr('label.time')}
              </Text>
            </Touchable>

            <View style={styles.goalItemDivider} />

            <Touchable
              style={[styles.goalItem, draftState.goal === 'none' && { backgroundColor: Colors.PRIMARY_BLUE }]}
              onPress={handleChangeGoal('none')}>
              <Text style={[styles.goalText, draftState.goal === 'none' && { color: Colors.WHITE }]}>
                {tr('label.none')}
              </Text>
            </Touchable>
          </View>

          <StepCounter
            key={`${workoutType}-${draftState.goal}`}
            type={draftState.goal}
            value={draftState[draftState.goal]}
            onValueChanged={handleValueChanged}
          />
        </>

        <Button style={styles.startButton} onPress={handleSavePress}>
          {tr('button.save')}
        </Button>

        <Touchable style={styles.cancelButton} onPress={handleCancelPress}>
          <Text style={styles.cancelButtonText}>{tr('button.cancel.edit')}</Text>
        </Touchable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'flex-end',
  },

  scrim: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.BLACK,
  },

  contentContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.WHITE,
    paddingTop: sp(24),
    paddingHorizontal: sp(24),
    borderTopLeftRadius: sp(32),
    borderTopRightRadius: sp(32),
  },

  sectionTitle: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  divider: {
    backgroundColor: Colors.COOL_GREY_20,
    height: sp(1),
    width: '100%',
    marginTop: sp(17),
    marginBottom: sp(20),
  },

  selectWorkout: {
    marginTop: sp(16),
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },

  goalContainer: {
    flexDirection: 'row',
    height: sp(34),
    width: '100%',
    borderRadius: sp(6),
    backgroundColor: Colors.COOL_GREY_10,
    marginTop: sp(16),
    marginBottom: sp(30),
  },

  goalItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(6),
  },

  goalText: {
    ...Fonts.b2B,
    color: Colors.COOL_GREY_80,
  },

  goalItemDivider: {
    alignSelf: 'center',
    height: sp(14),
    width: sp(1.5),
    backgroundColor: Colors.COOL_GREY_20,
  },

  cancelButton: {
    alignSelf: 'center',
  },

  startButton: {
    marginTop: sp(32),
    marginBottom: sp(17),
  },

  cancelButtonText: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default forwardRef(WorkoutConfigSheet);
