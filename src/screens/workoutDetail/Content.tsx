import dayjs from 'dayjs';
import { Fragment } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import styles from './styles';
import PaceSplits from '@screens/workoutSummary/PaceSplits';
import ElevationSummary from '@screens/workoutSummary/ElevationGraph';
import useMeQuery from '@hooks/useMeQuery';
import ProfileImage from '@components/ProfileImage';
import { sp } from '@utils/index';
import WorkoutTypeIcon from '@components/WorkoutTypeIcon';
import type { Workout } from '@apis/WorkoutAPI';
import Colors from '@constants/Colors';
import Description from '@screens/workoutDetail/Description';
import type { RecordItem } from '@hooks/useWorkoutSummary';
import { useWorkoutSummary, useWorkoutSummaryRecords, useWorkoutMainRecords } from '@hooks/useWorkoutSummary';
import Medal from '@svgs/Medal';
import WorkoutImageList from '@screens/workoutDetail/WorkoutImageList';
import Watch from '@svgs/Watch';
import { WorkoutType } from '@constants/index';
import { tr } from '@utils/intl';
import { isEmpty } from 'lodash';
import Button from '@components/Button';
import { useNavigation } from '@react-navigation/native';
import type { MainStackScreenProps } from '@navigators/types';
import RouteNames from '@constants/RouteNames';
import Touchable from '@components/Touchable';
import ChevronRight from '@svgs/ChevronRight';
import CourseMatchingInfo from '@screens/workoutDetail/CourseMatchingInfo';

const gap = sp(12);

interface Props {
  workout: Workout;
}

const Content = ({ workout }: Props) => {
  const user = useMeQuery();
  const dimensions = useWindowDimensions();
  const navigation = useNavigation<MainStackScreenProps<RouteNames.WorkoutDetail>['navigation']>();

  const { type, routes, startDate } = workout.content;
  const course = workout.course;

  const { hasGoal, progress, target, progressPct } = useWorkoutSummary(workout.content);
  const summaryRecords = useWorkoutSummaryRecords(workout.content);
  const records = useWorkoutMainRecords(workout.content);

  const renderRecordItem = (record: RecordItem, index: number) => {
    const itemSize = (dimensions.width - sp(24) * 2 - gap) / 2;
    const layoutStyle = {
      width: itemSize,
      marginRight: index % 2 < 1 ? gap : 0,
      marginBottom: gap,
    };

    return (
      <View key={`sub-record-${index}`} style={layoutStyle}>
        <Text style={styles.quantityType}>{record.label}</Text>
        <Text style={styles.quantityValueLarge}>
          {record.originalValue > 0 ? `${record.value} ${record.unit}` : '-'}
        </Text>
      </View>
    );
  };

  const renderElevationGraph = () => {
    if (type === WorkoutType.Walking || type === WorkoutType.Running) {
      return null;
    }

    if (routes.length < 2) {
      return null;
    }

    return <ElevationSummary workout={workout.content} />;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      {/* 목표 */}
      {hasGoal && progressPct >= 1 && (
        <View style={styles.successContainer}>
          <View style={styles.medalContainer}>
            <Medal />
            <Text style={styles.medalText}>{tr('label.goal.achive')}</Text>
          </View>
          <View style={styles.resultContainer}>
            <Text style={styles.workoutProgress}>{progress}</Text>
            <Text style={styles.workoutTarget}>
              ・{target} {tr('label.goal')}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.header}>
        <ProfileImage style={styles.profileImage} imageUrl={user?.thumbUrl} />

        <View style={styles.infoContainer}>
          <Text style={styles.nickname}>{user?.nickname ?? ''}</Text>

          <View style={styles.workoutDate}>
            <WorkoutTypeIcon type={type} size={sp(16)} color={Colors.COOL_GREY_80} />
            <Text style={styles.workoutDateText}>{dayjs(startDate).format('LLL')}</Text>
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

      {/* 코스 매칭률 */}
      {!!workout.course && <CourseMatchingInfo matchingPct={workout.courseMatchPct ?? 0} />}

      {/* 제목 */}
      {!!workout.title && <Text style={styles.workoutTitle}>{workout.title}</Text>}

      {/* 설명 */}
      {!!workout.description && <Description style={styles.workoutDescription} text={workout.description} />}

      {/* 주요 지표 */}
      <View style={styles.mainRecord}>
        {summaryRecords.map((r, index) => (
          <Fragment key={`workout-main-records=${index}`}>
            {index !== 0 && <View style={styles.mainRecordItemSeperator} />}
            <View>
              <Text style={styles.quantityType}>{r.label}</Text>
              <Text style={styles.quantityValue}>{r.originalValue > 0 ? r.value + r.unit : '-'}</Text>
            </View>
          </Fragment>
        ))}
      </View>

      {/* 지도 */}
      <WorkoutImageList workout={workout} />

      {isEmpty(workout.uploadImages) && (
        <Button
          style={styles.addPhotoButton}
          labelStyle={styles.addPhotoButtonLabel}
          onPress={() => {
            navigation.navigate(RouteNames.WorkoutEdit, { workoutId: workout.id });
          }}>
          {tr('workout.detail.add.photo')}
        </Button>
      )}

      {/* 보조 기록 */}
      <View style={styles.subRecord}>{records.map(renderRecordItem)}</View>

      {/* 데이터 출처 정보 */}
      {(!!workout.sourceDevice || !!workout.sourceService) && (
        <View style={styles.dataSource}>
          <Watch size={sp(13)} color={Colors.COOL_GREY_50} />
          <Text style={styles.dataSourceDevice}>{workout.sourceService || workout.sourceDevice}</Text>
        </View>
      )}

      <View style={styles.divider} />

      {/* 고도 */}
      {renderElevationGraph()}

      <PaceSplits workout={workout.content} />
    </ScrollView>
  );
};

export default Content;
