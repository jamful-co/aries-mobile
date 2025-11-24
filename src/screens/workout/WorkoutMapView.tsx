import type { CameraPadding, CameraStop, MapState } from '@rnmapbox/maps';
import { Camera, MapView, Images, UserTrackingMode, Viewport } from '@rnmapbox/maps';
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { StyleSheet, View, Image, Platform, useWindowDimensions } from 'react-native';
import Config from 'react-native-config';
import { sp } from '@utils/index';
import { useRecoilValue } from 'recoil';
import { workoutConfigState } from '@recoils/workoutConfig.recoil';
import WorkoutStatusBadge from '@screens/workout/WorkoutStatusBadge';
import Touchable from '@components/Touchable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDerivedValue, runOnJS } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import CustomUserLocation from './CustomUserLocation';
import { useDebouncedCallback } from 'use-debounce';
import type { ExtractedObservables } from '@nozbe/watermelondb/react';
import { withObservables } from '@nozbe/watermelondb/react';
import type WorkoutModel from 'src/model/Workout';
import { of } from 'rxjs';
import { useRoute } from '@react-navigation/native';
import type { MainStackScreenProps } from '@navigators/types';
import type RouteNames from '@constants/RouteNames';
import useCourseChart from '@hooks/useCourseChart';
import type { CameraProps } from '@rnmapbox/maps/lib/typescript/src/components/Camera';
import Header from '@screens/workout/Header';
import CoursePath from '@screens/workout/CoursePath';
import CompassHeading from '@screens/workout/CompassHeading';
import UserPath from '@screens/workout/UserPath';
import { voiceGuideConfigState } from '@recoils/voiceGuideConfig';
import LoggingEvents from '@constants/LoggingEvents';
import { track } from '@amplitude/analytics-react-native';
import type { Location } from 'react-native-background-geolocation';

const iconRecenter = require('@images/recenter.png');
const iconRecenterHeading = require('@images/recenter_heading.png');
const voiceOn = require('@images/voice_on.png');
const voiceOff = require('@images/voice_off.png');

const getObservables = ({ workout }: { workout: WorkoutModel | undefined }) => ({
  workout: workout ?? of(null),
  routes: workout?.locations ?? of(null),
});

interface Props extends ExtractedObservables<ReturnType<typeof getObservables>> {
  bottomPadding: number;
  sheetTop: SharedValue<number>;
  onMapPress: () => void;
}

type MapMode = 'fixed' | 'heading' | 'free';

const WorkoutMapView = ({ workout, routes, bottomPadding, onMapPress, sheetTop }: Props) => {
  const { params } = useRoute<MainStackScreenProps<RouteNames.Workout>['route']>();

  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();

  const workoutConfig = useRecoilValue(workoutConfigState);
  const voiceGuideConfig = useRecoilValue(voiceGuideConfigState);

  const hasActiveWorkout = !!workout;
  const isFollowingCourse = !!workout?.courseId || !!params?.courseId;
  const isUserFollowMode = hasActiveWorkout || !isFollowingCourse;

  const mapView = useRef<MapView>(null);
  const camera = useRef<Camera>(null);
  const zoomLevel = useRef<number>(isUserFollowMode ? 16 : 9);

  const [mapMode, setMapMode] = useState<MapMode>('fixed');
  const [isMapInteractable, setIsMapInteractable] = useState<boolean>(!isUserFollowMode);
  const [followUserLocation, setFollowUserLocation] = useState<boolean>(isUserFollowMode);
  const [userTrackingMode, setUserTrackingMode] = useState<UserTrackingMode>(UserTrackingMode.Follow);
  const [userHeading, setUserHeading] = useState<number>(0);
  const [compassShouldHeadNorth, setCompassShouldHeadNorth] = useState<boolean>(false);
  const [sheetTopOffset, setSheetTopOffset] = useState<number>(0);
  const [userLocation, setUserLocation] = useState<Location | undefined>(undefined);

  const deviceVoiceGuideEnabled = voiceGuideConfig.courseDeviationGuide || voiceGuideConfig.distanceGuide;
  const cameraPadding = useMemo<CameraPadding>(
    () => ({
      paddingTop: insets.top,
      paddingRight: 0,
      paddingBottom: bottomPadding - insets.top + sp(10),
      paddingLeft: 0,
    }),
    [insets.top, bottomPadding],
  );
  const mapUiPosition = useMemo(() => {
    const mapBottomOffset = sheetTopOffset - insets.top;
    return {
      logoPosition: { left: sp(8), top: mapBottomOffset - sp(32) },
      attributionPosition: {
        left: Platform.OS === 'android' ? 96 : sp(86), // mapbox 10.0.대의 버그로 aos에서는 sp를 쓰지 않고 지정
        top: mapBottomOffset - sp(Platform.OS === 'android' ? 32 : 54),
      },
    };
  }, [sheetTopOffset, insets.top]);
  const [isMapLoaded, setIsMapLoaded] = useState<boolean>(false);

  const courseChart = useCourseChart(params?.courseId || workout?.courseId);

  const cameraOptions = useMemo<CameraProps>(() => {
    const commonOptions: CameraProps = {
      padding: cameraPadding,
      zoomLevel: zoomLevel.current,
    };

    // 맵이 로딩되기 전에 지도의 중심 위치는 다음과 같다.
    // 1. 운동 중인 경우 - 사용자 현재 위치
    // 2. 운동 중이 아닌 경우
    //   2.1. 따라가기 모드인 경우 - 코스의 중심 위치
    //   2.2. 따라가기 모드가 아닌 경우 - 사용자 현재 위치

    if (!isMapLoaded) {
      return {
        ...commonOptions,
        zoomLevel: zoomLevel.current,
        centerCoordinate: isUserFollowMode ? params.initialPosition : courseChart?.centerCoordinate,
        animationDuration: 1,
        animationMode: 'none',
      };
    }

    // 맵이 로딩 된 후에는 다음과 같이 처리한다.
    // 1. 운동 중인 경우 - 사용자 현재 위치
    // 2. 운동 중이 아닌 경우
    //   2.1. 따라가기 모드인 경우 - 코스의 중심 위치
    //   2.2. 따라가기 모드가 아닌 경우 - 사용자 현재 위치

    if (isUserFollowMode) {
      return {
        ...commonOptions,
        followUserLocation,
        animationDuration: 200,
        animationMode: 'linearTo',
      };
    }

    return {};
  }, [
    cameraPadding,
    isMapLoaded,
    followUserLocation,
    isUserFollowMode,
    params.initialPosition,
    courseChart?.centerCoordinate,
  ]);

  // sheet의 sharedValue를 지도 위치 계산에 사용
  const setSheetTopOffsetDebounced = useDebouncedCallback(
    (value: number) => {
      setSheetTopOffset(value);
    },
    100,
    { leading: false },
  );

  useDerivedValue(() => {
    runOnJS(setSheetTopOffsetDebounced)(sheetTop.value);
  }, [sheetTop.value]);

  // workout.status를 보고 시작, 재개를 판단해서 설정
  useEffect(() => {
    if (workout?.status === 'ongoing') {
      setIsMapInteractable(false);
      setFollowUserLocation(true);
      setUserTrackingMode(UserTrackingMode.FollowWithHeading);
      setMapMode('heading');
    }
  }, [workout?.status]);

  const setCamera = useCallback(
    (cameraConfig: CameraStop) => {
      camera.current?.setCamera({
        ...cameraConfig,
        padding: cameraPadding,
      });
    },
    [cameraPadding],
  );

  // 시간차 북쪽으로 돌리기
  useEffect(() => {
    if (compassShouldHeadNorth) {
      setCamera({ heading: 0, animationDuration: 300 });
      setCompassShouldHeadNorth(false);
      setTimeout(() => {
        if (mapMode === 'fixed') {
          // fixed에서 나침반만 누른 경우 follow를 다시 복구시켜줌
          setFollowUserLocation(true);
          setUserTrackingMode(UserTrackingMode.Follow);
        } else {
          setMapMode('fixed');
        }
      }, 400); // camera animation 끝난 후에 followUserLocation 변경되도록
    }
  }, [followUserLocation, mapMode, compassShouldHeadNorth, setCamera]);

  const handleCameraChanged = (state: MapState) => {
    if (isMapLoaded) {
      zoomLevel.current = state.properties.zoom;
    }

    // mapMode가 free가 아닌 상태에서 빠른 swipe로 map을 움직이는 경우 free 모드로 전환
    // 관성 스크롤 때문에 맵이 계속 이동을 하면서 이벤트가 발생하기 때문에 조건을 강하게 걸어줌
    // isMapInteractable은 mode transition중인 경우에는 false이기 때문에 mode 변경중에 다시 돌아가는 것을 방지
    // transition 도중에 drag는 되지만 swipe 동작은 되지 않기 때문에 아래의 조건으로 처리가 가능하다고 가정함.
    if (state.gestures.isGestureActive && mapMode !== 'free' && isMapInteractable) {
      setMapMode('free');
      setFollowUserLocation(false);
    }
  };

  // FIXME: evt 타입이 ViewportStatusChangedEvent 인데 export 되지 않아서 일단 any 로 처리
  const handleViewportStatusChange = (evt: any) => {
    switch (evt.reason) {
      // camera의 followMode 등의 변경으로 이동이 시작되는 경우
      case 'TransitionStarted':
        setIsMapInteractable(false);
        break;

      // 이동이 끝난 경우 (다른 transition start가 시작되면 이전 start의 succeeded는 발생하지 않을 수도 있음)
      case 'TransitionSucceeded':
        setIsMapInteractable(true);
        break;

      // 맵을 드래그하거나 하는 경우
      case 'UserInteraction':
        setMapMode('free');
        setFollowUserLocation(false);
        setIsMapInteractable(true); // transition 도중에 터치로 잡은 경우를 고려해서 true로 set
        break;

      // 'IdleRequested' : 나침반 누르는 경우 등 Map이 능동적으로 움직임 등을 주지 않아도 되는 상태로 들어갈 때
      default:
        break;
    }
  };

  const handleUserLocationUpdate = useCallback((location: Location) => {
    setUserLocation(location);
  }, []);

  const handleVoiceGuideButtonPress = () => {
    if (courseChart) {
      const courseId = courseChart.origin?.courseId;
      const courseName = courseChart.origin?.name;
      const voiceGuideEnabled = !!workout?.voiceGuideEnabled;

      track(LoggingEvents.PressedVoiceGuidanceButton, {
        'voice guidance status': voiceGuideEnabled ? 'off' : 'on',
        'course id': courseId,
        'course name': courseName,
      });
    }

    workout?.updateVoiceGuide();
  };

  const handleSetMapModePress = useCallback(() => {
    // 현재 모드에서 변경되는 모드가 정해져있음
    const mapModeChain: {
      [key in MapMode]: MapMode;
    } = {
      fixed: 'heading',
      heading: 'fixed',
      free: 'heading',
    };
    const targetMapMode = mapModeChain[mapMode];
    switch (targetMapMode) {
      case 'heading':
        setIsMapInteractable(false);
        setFollowUserLocation(true);
        setUserTrackingMode(UserTrackingMode.FollowWithHeading);
        break;

      case 'free':
        setFollowUserLocation(false);
        setUserTrackingMode(UserTrackingMode.Follow);
        break;

      default: // 'fixed'
        setIsMapInteractable(false);
        setFollowUserLocation(true);
        setUserTrackingMode(UserTrackingMode.Follow);
        break;
    }
    setMapMode(mapModeChain[mapMode]);
  }, [mapMode]);

  const handleCompassCoverPress = () => {
    // transition 도중에 아래의 복합 동작을 진행하기 어려워 가능한 경우만 동작
    if (!isMapInteractable) {
      return;
    }
    // mode변경과 setCamera를 동시에 돌릴 수 없어서 followUserLocation을 풀고 기능 적용
    setFollowUserLocation(false);
    setCompassShouldHeadNorth(true);
  };

  const handleDidFinishLoadingMap = () => {
    setIsMapLoaded(true);

    if (isUserFollowMode) {
      return;
    }

    if (courseChart?.boundBox) {
      camera.current?.fitBounds(
        courseChart.boundBox.slice(0, 2),
        courseChart.boundBox.slice(2, 4),
        [insets.top + sp(58) + sp(15), sp(15), insets.bottom + sp(360) + sp(15), sp(15)],
        1000,
      );
    }
  };

  return (
    <View style={styles.container}>
      <CompassHeading onHeadingChange={setUserHeading} />

      <MapView
        ref={mapView}
        style={styles.container}
        projection="mercator"
        styleURL={`mapbox://styles/${Config.MAPBOX_STYLE_URL}`}
        logoEnabled={true}
        {...mapUiPosition}
        attributionEnabled={true}
        scaleBarEnabled={false}
        pitchEnabled={false}
        scrollEnabled={true}
        rotateEnabled={true}
        localizeLabels={{ locale: 'ko' }}
        compassEnabled={true}
        compassFadeWhenNorth={true}
        compassImage={'compass_icon'}
        onPress={onMapPress}
        onCameraChanged={handleCameraChanged}
        onDidFinishLoadingMap={handleDidFinishLoadingMap}>
        <Images images={{ compass_icon: require('@images/compass.png') }} />

        <Camera
          ref={camera}
          {...(isUserFollowMode && {
            followUserMode: userTrackingMode,
            followZoomLevel: zoomLevel.current,
            followPadding: cameraPadding,
          })}
          {...cameraOptions}
        />

        <Viewport onStatusChanged={handleViewportStatusChange} />

        <CoursePath isMapLoaded={isMapLoaded} courseChart={courseChart} />

        <UserPath isMapLoaded={isMapLoaded} routes={routes} />

        <CustomUserLocation
          hasActiveWorkout={hasActiveWorkout}
          onUpdate={handleUserLocationUpdate}
          minDisplacement={workoutConfig.workoutType === 'biking' ? 10 : 5}
          heading={mapMode === 'heading' ? 0 : userHeading} // TODO: 실제 방향을 사용할 것인지 디바이스 정면 사용할 것인지 결정
          rotationAlignment={mapMode === 'heading' ? 'viewport' : 'map'} // TODO: heading 결정에 따라 viewport, map 전환할 것인지 결정
        />
      </MapView>

      <Header workout={workout} />

      {/* 운동 및 GPS 상태 배지 */}
      <WorkoutStatusBadge
        style={{ top: sheetTopOffset - sp(50) }}
        accuracy={userLocation?.coords.accuracy ?? 0}
        workoutStatus={workout?.status ?? 'idle'}
      />

      <View style={[styles.overlayButtonContainer, { bottom: dimensions.height - (sheetTopOffset - sp(5)) }]}>
        {/* 음성 안내 버튼 */}
        {deviceVoiceGuideEnabled && workout && (
          <Touchable style={styles.voideGuideButton} onPress={handleVoiceGuideButtonPress}>
            <Image source={workout?.voiceGuideEnabled ? voiceOn : voiceOff} />
          </Touchable>
        )}

        {/* recenter 버튼 */}
        {isUserFollowMode && (
          <Touchable style={styles.recenterButton} onPress={handleSetMapModePress}>
            <Image source={mapMode === 'heading' ? iconRecenterHeading : iconRecenter} />
          </Touchable>
        )}
      </View>

      {/* 안드로이드나 heading -> fixed 모드로의 전환 기능을 위해서 compass위에 기능 버튼을 올려둠 */}
      {mapMode !== 'free' && (
        <Touchable onPress={handleCompassCoverPress} style={[styles.compassCover, { marginTop: insets.top }]} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  overlayButtonContainer: {
    position: 'absolute',
    right: sp(8),
    alignItems: 'flex-end',
  },

  recenterButton: {
    marginTop: sp(7),
    width: sp(56),
    height: sp(56),
    alignItems: 'center',
    justifyContent: 'center',
  },

  voideGuideButton: {
    width: sp(56),
    height: sp(56),
    alignItems: 'center',
    justifyContent: 'center',
  },

  compassCover: {
    width: Platform.select({ ios: sp(55), default: sp(40) }),
    height: Platform.select({ ios: sp(55), default: sp(40) }),
    backgroundColor: 'transparent',
    position: 'absolute',
    top: sp(5),
    right: sp(5),
  },
});

const enhance = withObservables(['workout'], getObservables);
const EnhancedWorkoutMapView = enhance(WorkoutMapView);

export default EnhancedWorkoutMapView;
