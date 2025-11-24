import { useMemo } from 'react';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import ProcessingActivity from '@svgs/ProcessingActivity';
import { sp } from '@utils/index';
import { StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import WorkoutAPI from '@apis/WorkoutAPI';
import { isEmpty } from 'lodash';
import { tr } from '@utils/intl';

const ProcessingBanner = () => {
  const { data } = useQuery({
    queryKey: ['processing-workout-jobs'],
    queryFn: WorkoutAPI.getProcessingWorkoutJobs,
  });

  const message = useMemo(() => {
    if (data?.find(job => job.task.includes('image'))) {
      return tr('banner.processing.image.message');
    }

    if (data?.find(job => job.task.includes('video'))) {
      return tr('banner.processing.video.message');
    }

    return '';
  }, [data]);

  if (isEmpty(message)) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ProcessingActivity />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: sp(16),
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(16),
    marginHorizontal: sp(16),
    marginBottom: sp(16),
  },

  text: {
    marginLeft: sp(8),
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },
});

export default ProcessingBanner;
