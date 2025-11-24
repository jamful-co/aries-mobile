import { Fragment, useEffect, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import styles from './styles';
import MapImage from '@components/MapImage';
import WorkoutSummaryHeader from '@screens/workoutSummary/WorkoutSummaryHeader';
import ExternalAPI from '@apis/ExternalAPI';
import PaceSplits from '@screens/workoutSummary/PaceSplits';
import ElevationSummary from '@screens/workoutSummary/ElevationGraph';
import type { RecordItem } from '@hooks/useWorkoutSummary';
import { useWorkoutSummaryRecords, useWorkoutMainRecords } from '@hooks/useWorkoutSummary';
import { sp } from '@utils/index';
import type { Workout } from '@apis/WorkoutAPI';
import Watch from '@svgs/Watch';
import Colors from '@constants/Colors';
import { WorkoutType } from '@constants/index';
import CourseMatchingInfo from '@screens/workoutDetail/CourseMatchingInfo';

const gap = sp(12);

interface Props {
  workout: Workout;
}

const Content = ({ workout }: Props) => {
  const dimensions = useWindowDimensions();
  const [imageUrl, setImageUrl] = useState(workout.content.mapImageUrl);

  useEffect(() => {
    if (workout.content.mapImageUrl) {
      return;
    }

    ExternalAPI.getMapboxSnapshot({ routes: workout.content.routes })
      .then(url => {
        setImageUrl(url);
      })
      .catch(_ => {
        // TODO: 에러 해들링이 필요한가...?
      });
  }, [workout.content.mapImageUrl, workout.content.routes]);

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
        <Text style={styles.quantityValue}>{record.originalValue > 0 ? `${record.value} ${record.unit}` : '-'}</Text>
      </View>
    );
  };

  const renderElevationGraph = () => {
    if (workout.content.type === WorkoutType.Walking || workout.content.type === WorkoutType.Running) {
      return null;
    }

    if (workout.content.routes.length < 2) {
      return null;
    }

    return <ElevationSummary workout={workout.content} />;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      {/* 헤더 */}
      <WorkoutSummaryHeader workout={workout.content} />

      {/* 코스 매칭률 */}
      {!!workout.course && <CourseMatchingInfo matchingPct={workout.courseMatchPct ?? 0} />}

      {/* 주요 지표 */}
      <View style={styles.mainRecord}>
        {summaryRecords.map((r, index) => (
          <Fragment key={`workout-main-records-${index}`}>
            {index !== 0 && <View style={styles.mainRecordItemSeperator} />}
            <View>
              <Text style={styles.quantityType}>{r.label}</Text>
              <Text style={styles.quantityValueSmall}>{r.originalValue > 0 ? r.value + r.unit : '-'} </Text>
            </View>
          </Fragment>
        ))}
      </View>

      {/* 지도 */}
      <View style={styles.map}>
        <MapImage style={styles.mapImage} url={workout.content?.mapImageUrl || imageUrl || ''} />
      </View>

      {/* 보조 기록 */}
      <View style={styles.subRecord}>{records.map(renderRecordItem)}</View>

      {/* 데이터 출처 정보 */}
      {!!workout.sourceDevice && (
        <View style={styles.dataSource}>
          <Watch size={sp(13)} color={Colors.COOL_GREY_50} />
          <Text style={styles.dataSourceDevice}>{workout.sourceDevice}</Text>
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
