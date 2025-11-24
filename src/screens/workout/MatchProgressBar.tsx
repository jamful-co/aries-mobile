import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import useCourseChart from '@hooks/useCourseChart';
import { getCourseMatchPct, sp } from '@utils/index';
import LottieView from 'lottie-react-native';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type LocationModel from 'src/model/Location';
import type WorkoutModel from 'src/model/Workout';

interface Props {
  workout: WorkoutModel;
  routes: LocationModel[];
}

const MatchProgressBar = ({ workout, routes }: Props) => {
  const courseChart = useCourseChart(workout.courseId);

  const coursePath = useMemo(() => courseChart?.routes.map(r => [r.lng, r.lat]) ?? [], [courseChart?.routes]);
  const trackingPath = useMemo(() => routes.map(r => [r.lng, r.lat]), [routes]);
  const courseMatchPct = useMemo(() => getCourseMatchPct(coursePath, trackingPath), [coursePath, trackingPath]);

  return (
    <View style={styles.progress}>
      <LottieView
        style={styles.progressBar}
        source={require('@animations/progress_bar.json')}
        progress={courseMatchPct / 100}
        loop={false}
      />
      <Text style={styles.goalText}>코스 매칭 {courseMatchPct.toFixed(0)} %</Text>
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

export default MatchProgressBar;
