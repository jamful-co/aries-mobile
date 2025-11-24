import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import { useWorkoutSummary, useWorkoutSummaryRecords } from '@hooks/useWorkoutSummary';
import type { MainTabScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import Medal from '@svgs/Medal';
import { sp } from '@utils/index';
import { StyleSheet, Text, View } from 'react-native';
import type { Workout } from '@apis/WorkoutAPI';
import ProfileImage from '@components/ProfileImage';
import WorkoutImageList from '@screens/workoutDetail/WorkoutImageList';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import dayjs from 'dayjs';
import { WorkoutSourceType } from '@constants/index';
import { tr } from '@utils/intl';
import ChevronRight from '@svgs/ChevronRight';

interface Props {
  workout: Workout;
  writer: User;
}

const WorkoutSummaryCard = ({ workout, writer }: Props) => {
  const navigation = useNavigation<MainTabScreenProps<RouteNames.Home>['navigation']>();
  const { startDate, hasGoal, progress, target, progressPct } = useWorkoutSummary(workout.content);
  const records = useWorkoutSummaryRecords(workout.content);
  const course = workout.course;

  const handleCardPress = () => {
    track(LoggingEvents.PressedWorkoutFeed, {
      'workout id': workout.id,
      'workout source platform': (function () {
        switch (workout.sourceType) {
          case WorkoutSourceType.Apple:
            return 'Apple';
          case WorkoutSourceType.Garmin:
            return 'Garmin';
          case WorkoutSourceType.Peak:
            return 'Peak';
          case WorkoutSourceType.HealthConnect:
            return 'Health Connect';
          default:
            return 'Unknown';
        }
      })(),
      'workout source device': workout.sourceDevice ?? 'Unknown',
      'workout source service': workout.sourceService ?? 'Unknown',
      'workout type': workout.content.type,
      'workout active time': dayjs.duration(workout.content.elapsedTime, 'second').format('HH:mm:ss'),
    });

    navigation.navigate(RouteNames.WorkoutDetail, { workoutId: workout.id });
  };

  return (
    <Touchable style={styles.container} onPress={handleCardPress}>
      {hasGoal && progressPct >= 1 && (
        <View style={styles.successContainer}>
          <View style={styles.medalContainer}>
            <Medal />
            <Text style={styles.medalText}>{tr('label.goal.achive')}</Text>
          </View>
          <View style={styles.resultContainer}>
            <Text style={styles.workoutProgress}>{progress}</Text>
            <Text style={styles.workoutTarget}>・{`${target} ${tr('label.goal')}`}</Text>
          </View>
        </View>
      )}
      <View style={styles.profileContainer}>
        <ProfileImage style={styles.profileImage} imageUrl={writer.thumbUrl} />
        <View>
          <Text style={styles.profileUsername}>{writer.nickname ?? ''}</Text>
          <View style={styles.dateContainer}>
            <WorkoutTypeIcon type={workout.content.type} size={sp(16)} color={Colors.COOL_GREY_80} />
            <Text style={styles.startDate}>{startDate}</Text>
          </View>
        </View>
      </View>

      {/* 코스 정보 */}
      {!!course && (
        <Touchable
          style={styles.courseLink}
          onPress={() => {
            navigation.navigate(RouteNames.CourseDetail, { courseId: course.id });
          }}>
          <Text style={styles.courseLinkText} numberOfLines={1}>
            {course.name}
          </Text>
          <ChevronRight size={sp(12)} color={Colors.COOL_GREY_80} />
        </Touchable>
      )}

      {/* 제목 */}
      {!!workout.title && <Text style={styles.workoutTitle}>{workout.title}</Text>}

      {/* 설명 */}
      {!!workout.description && (
        <Text style={styles.workoutDesc} numberOfLines={2}>
          {workout.description}
        </Text>
      )}

      <View style={styles.mainRecord}>
        {records.map((r, index) => (
          <View style={styles.quantityContainer} key={`${r.key}`}>
            {index !== 0 && <View style={styles.quantitySeparator} />}
            <View style={styles.mainRecordItem}>
              <Text style={styles.quantityType}>{r.label}</Text>
              <Text style={styles.quantityValue}>{r.originalValue > 0 ? r.value + r.unit : '-'}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* 이미지 */}
      <WorkoutImageList workout={workout} />
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: sp(24),
    backgroundColor: Colors.WHITE,
  },

  workoutType: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  progressBar: {
    width: '100%',
    height: sp(6),
  },

  startDate: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    marginLeft: sp(2),
  },

  successContainer: {
    marginHorizontal: sp(20),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: sp(12),
    borderBottomWidth: 1,
    borderColor: Colors.COOL_GREY_20,
  },

  medalContainer: {
    flexDirection: 'row',
  },

  resultContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  workoutProgress: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  workoutTarget: {
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  medalText: {
    marginLeft: sp(7),
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  triangle: {
    alignSelf: 'center',
    top: -sp(3),
  },

  mainRecord: {
    marginHorizontal: sp(22),
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },

  mainRecordItem: {},

  recordItem: {
    marginBottom: sp(12),
  },

  quantityContainer: { flexDirection: 'row' },

  quantityType: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
  },

  quantityValue: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  quantitySeparator: {
    width: sp(1),
    height: sp(33),
    backgroundColor: Colors.COOL_GREY_20,
    marginHorizontal: sp(20),
  },

  profileContainer: {
    marginHorizontal: sp(20),
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: sp(16),
  },

  profileImage: {
    width: sp(36),
    height: sp(36),
    marginRight: sp(9),
  },

  profileUsername: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  dateContainer: {
    flex: 1,
    flexDirection: 'row',
    marginTop: sp(2),
  },

  workoutTitle: {
    marginHorizontal: sp(22),
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  workoutDesc: {
    marginHorizontal: sp(22),
    marginTop: sp(8),
    ...Fonts.b2R,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  courseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: sp(22),
    marginRight: sp(31),
    marginBottom: sp(10),
  },

  courseLinkText: {
    flexShrink: 1,
    marginRight: sp(1),
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },
});

export default WorkoutSummaryCard;
