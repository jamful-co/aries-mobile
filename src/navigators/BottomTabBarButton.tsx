import BottomTabBarIcon from '@components/BottomTabBarIcon';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { workoutConfigState } from '@recoils/workoutConfig.recoil';
import StorageService, { StorageKey } from '@services/StorageService';
import { sp } from '@utils/index';
import LottieView from 'lottie-react-native';
import type { FunctionComponent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useRecoilValue } from 'recoil';
import HapticFeedback from 'react-native-haptic-feedback';
import { DatabaseTableName, WorkoutType } from '@constants/index';
import { tr } from '@utils/intl';
import database from '@services/DatabaseService';
import type WorkoutModel from 'src/model/Workout';
import { useQueryClient } from '@tanstack/react-query';
import { queries } from '@queries/index';

const LabelMap = {
  home: tr('tab.label.home'),
  location: tr('tab.label.course'),
  bookmark: tr('tab.label.bookmark'),
  settings: tr('tab.label.settings'),
} as const;

const animations = {
  [WorkoutType.Walking]: require('@animations/walking.json'),
  [WorkoutType.Hiking]: require('@animations/hiking.json'),
  [WorkoutType.Running]: require('@animations/running.json'),
  [WorkoutType.Biking]: require('@animations/riding.json'),
  [WorkoutType.MountainBiking]: require('@animations/mtv.json'),
  [WorkoutType.TrailRunning]: require('@animations/trail_running.json'),
} as const;

interface Props {
  iconType: 'home' | 'settings' | 'workout' | 'location' | 'bookmark';
  focused?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}

const BottomTabBarButton: FunctionComponent<Props> = ({ iconType, focused = false, onPress, onLongPress }) => {
  const queryClient = useQueryClient();
  const workoutConfig = useRecoilValue(workoutConfigState);

  const animation = useSharedValue(0);
  const animationStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: interpolate(animation.value, [0, 1], [1, 0.75]),
        },
      ],
    };
  });

  const [workoutId, setWorkoutId] = useState<string | undefined>(() => {
    return StorageService.getValue<{ id: string }>(StorageKey.Workout)?.id;
  });

  const { label, labelStyle } = useMemo(() => {
    if (iconType === 'workout') {
      return {
        label: workoutId ? tr('tab.label.workout.active') : tr('tab.label.workout.inactive'),
        labelStyle: {
          ...Fonts.b3M,
          color: Colors.COOL_GREY_80,
        },
      };
    }

    return {
      label: LabelMap[iconType],
      labelStyle: {
        ...(focused ? Fonts.b3B : Fonts.b3M),
        color: focused ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_80,
      },
    };
  }, [focused, workoutId, iconType]);

  useEffect(() => {
    const subscription = StorageService.getInstance().addOnValueChangedListener(key => {
      if (key !== StorageKey.Workout) {
        return;
      }

      setWorkoutId(StorageService.getValue<{ id: string }>(StorageKey.Workout)?.id);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!workoutId) {
      return;
    }

    database
      .get<WorkoutModel>(DatabaseTableName.WORKOUTS)
      .find(workoutId)
      .then(workout => {
        const courseId = workout?.courseId;
        if (!courseId) {
          return;
        }

        return queryClient.ensureQueryData(queries.courses.detail(courseId));
      })
      .catch(() => {
        // TODO: handle error?
      });
  }, [queryClient, workoutId]);

  const handlePressStatusChanged = (buttonPressed: boolean) => () => {
    if (buttonPressed) {
      animation.value = withTiming(1, { duration: 50, easing: Easing.ease });
    } else {
      HapticFeedback.trigger('impactLight');
      animation.value = withSpring(0, { damping: 20, stiffness: 500 });
    }
  };

  const renderIcon = () => {
    if (iconType === 'home' || iconType === 'settings' || iconType === 'location' || iconType === 'bookmark') {
      return (
        <BottomTabBarIcon name={iconType} color={focused ? Colors.PRIMARY_BLUE : Colors.COOL_GREY_80} size={sp(24)} />
      );
    }

    if (workoutId) {
      return (
        <LottieView
          key={workoutConfig.workoutType}
          style={styles.icon}
          source={animations[workoutConfig.workoutType]}
          loop={true}
          autoPlay={true}
        />
      );
    }

    return <WorkoutTypeIcon type={workoutConfig.workoutType} color={Colors.COOL_GREY_80} size={sp(24)} />;
  };

  return (
    <Pressable
      style={styles.tab}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressStatusChanged(true)}
      onPressOut={handlePressStatusChanged(false)}>
      <Animated.View style={animationStyle}>{renderIcon()}</Animated.View>

      <Text style={labelStyle}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  icon: {
    width: sp(24),
    height: sp(24),
  },
});

export default BottomTabBarButton;
