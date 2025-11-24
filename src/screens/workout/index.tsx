import React, { useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GPSAuthorizationBanner from '@components/GPSAuthorizationBanner';
import type { WorkoutInfoViewMethods } from '@screens/workout/WorkoutInfoView';
import { InitialContentHeight } from '@screens/workout/WorkoutSelectView';
import WorkoutMapView from '@screens/workout/WorkoutMapView';
import { useSharedValue } from 'react-native-reanimated';
import WorkoutBottomView from './WorkoutBottomView';
import useCurrentWorkout from '@hooks/useCurrentWorkout';

const WorkoutScreen = () => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();

  const workoutInfoView = useRef<WorkoutInfoViewMethods>(null);

  const [bottomPadding, setBottomPadding] = useState<number>(InitialContentHeight + insets.bottom);
  const sheetTop = useSharedValue(dimensions.height - InitialContentHeight); // 지금은 start 전 하단 ui 높이 고정.

  const currentWorkout = useCurrentWorkout();

  const handleMapPress = () => {
    workoutInfoView.current?.sheetDown();
  };

  return (
    <View style={{ flex: 1 }}>
      {/* 상단 지도 영역 */}
      <WorkoutMapView
        workout={currentWorkout}
        bottomPadding={bottomPadding}
        sheetTop={sheetTop}
        onMapPress={handleMapPress}
      />

      {/* 하단 운동 정보 영역 */}
      <WorkoutBottomView
        workout={currentWorkout}
        infoViewRef={workoutInfoView}
        sheetTop={sheetTop}
        setBottomPadding={setBottomPadding}
      />

      {/* 위치 권한 배너 */}
      <GPSAuthorizationBanner />
    </View>
  );
};

export default WorkoutScreen;
