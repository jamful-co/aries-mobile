import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import LottieView from 'lottie-react-native';
import { StyleSheet, Text, View } from 'react-native';
import type WorkoutModel from 'src/model/Workout';

interface Props {
  workout: WorkoutModel;
}

const GoalProgressBar = ({ workout }: Props) => {
  const { goal, distance, elapsedTime } = workout;

  if (!goal) {
    return null;
  }

  const progress =
    goal.quantityType === 'distance'
      ? Math.min(distance / 1000 / goal.value, 1)
      : Math.min(elapsedTime / 60 / goal.value, 1);

  const goalText =
    goal.quantityType === 'distance'
      ? `${tr('label.goal')}: ${goal.value.toFixed(1)} km`
      : `${tr('label.goal')}: ${goal.value.toFixed(0)} ${tr('time.minute')}`;

  return (
    <View style={styles.progress}>
      <LottieView
        style={styles.progressBar}
        source={require('@animations/progress_bar.json')}
        progress={progress}
        loop={false}
      />
      <Text style={styles.goalText}>{goalText}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  progress: {
    marginTop: sp(30),
    paddingHorizontal: sp(30),
  },

  progressBar: {
    width: '100%',
    height: sp(40),
  },

  goalText: {
    ...Fonts.b2M,
    textAlign: 'right',
    color: Colors.COOL_GREY_80,
  },
});

export default GoalProgressBar;
