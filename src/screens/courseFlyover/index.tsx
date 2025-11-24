import { View, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@constants/Colors';
import type { MainStackScreenProps } from '@navigators/types';
import type RouteNames from '@constants/RouteNames';
import Touchable from '@components/Touchable';
import Close from '@svgs/Close';
import { sp } from '@utils/index';
import FlyoverMap from './FlyoverMap';
import useCourseInfo from '@screens/courseDetail/hooks/useCourseInfo';

const CourseFlyoverScreen = ({
  navigation,
  route: {
    params: { courseId },
  },
}: MainStackScreenProps<RouteNames.CourseFlyover>) => {
  const insets = useSafeAreaInsets();
  const { courseInfo, chartInfo } = useCourseInfo(courseId);

  return (
    <View style={styles.container}>
      <FlyoverMap
        courseId={courseInfo.id}
        initialCenter={courseInfo.center}
        coursePath={courseInfo.detail.path}
        courseDistanceInMeter={courseInfo.distanceInMeter}
        durationSeconds={courseInfo.durationSeconds}
        title={courseInfo.name}
        courseInfo={courseInfo}
        chartInfo={chartInfo}
      />
      <Touchable
        style={[styles.closeButton, { top: insets.top + sp(9) }]}
        onPress={() => {
          navigation.goBack();
        }}>
        <Close color={Colors.BLACK} size={sp(24)} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  closeButton: {
    position: 'absolute',
    left: sp(22),
    width: sp(38),
    height: sp(38),
    borderRadius: sp(20),
    backgroundColor: Colors.WHITE,
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: sp(4),
        },
        shadowRadius: sp(8),
        shadowColor: 'rgba(0, 0, 0, 0.15)',
        shadowOpacity: 1,
      },
    }),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CourseFlyoverScreen;
