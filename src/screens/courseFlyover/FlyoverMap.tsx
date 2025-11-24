import { View, Text, StyleSheet, Image, Platform, type GestureResponderEvent, LayoutAnimation } from 'react-native';
import { useMemo, useCallback, useRef, useState, useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bbox, type BBox } from '@turf/turf';
import { lineString, point, type Feature, type LineString } from '@turf/helpers';
import {
  Camera,
  LineLayer,
  MapView,
  MarkerView,
  RasterDemSource,
  ShapeSource,
  SkyLayer,
  Terrain,
  type CameraStop,
  type MapState,
  CircleLayer,
} from '@rnmapbox/maps';
import dayjs from 'dayjs';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import CourseMarker from '@svgs/CourseMarker';
import { first, last, max, min, maxBy } from 'lodash';
import { delay, sp, getDistance, getEstimateTimeInSeconds } from '@utils/index';
import Touchable from '@components/Touchable';
import { Extrapolation, interpolate } from 'react-native-reanimated';
import IconRecenter from '@assets/svgs/recenter_flyover.svg';
import Start from '@svgs/Start';
import Pause from '@svgs/Pause';
import type { lineDataItem } from 'react-native-gifted-charts';
import { LineChart, yAxisSides } from 'react-native-gifted-charts';
import { LinearGradient, Stop } from 'react-native-svg';
import { useIntl } from 'react-intl';
import Config from 'react-native-config';
import LoadingCover from './LoadingCover';
import { decode } from '@mapbox/polyline';
import type { CourseInfo, CourseChart, FlyoverCameraPlan } from '@apis/CourseAPI';
import useCourseFlyoverInfo from '@screens/courseFlyover/hooks/useCourseFlyoverInfo';
import Altitude from '@svgs/Altitude';
import Elevation from '@svgs/Elevation';
import usePopup from '@hooks/usePopup';
import { useRecoilState } from 'recoil';
import { courseFlyoverState } from './recoils/courseFlyover.recoil';
import { tr } from '@utils/intl';

const PlayTimeout = 1000 / 30; // FPS 29
const BasePadding = sp(15);
const LineBaseWidth = sp(10);
const LineStrokeWidth = sp(5);
const LineDashWidth = sp(2);

interface Props {
  courseId: number;
  initialCenter: number[];
  coursePath: number[][];
  courseDistanceInMeter: number;
  durationSeconds: number;
  title: string;
  courseInfo: CourseInfo;
  chartInfo: CourseChart;
}

interface GraphNode extends lineDataItem {
  distanceFromStart: number; // 시작 지점에서 현재 지점까지의 누적거리 (meter)
  minElevation: number; // 시작 지점에서 현재 지점까지의 최저 고도 (meter)
  maxElevation: number; // 시작 지점에서 현재 지점까지의 최고 고도 (meter)
  elevationGain: number; // 시작 지점에서 현재 지점까지의 누적 고도 상승량 (meter)
  estimateTime: number; // 시작 지점에서 현재 지점까지의 예상 소요시간 (second)
  originIndex: number; // 원본 데이터의 index
  areaColor: string; // 영역의 색상
}

const getAreaColor = (slope: number) => {
  if (slope < 5) {
    return '#D6D6D6';
  } else if (slope < 10) {
    return '#FFE354';
  } else if (slope < 15) {
    return '#FBBA3B';
  } else if (slope < 20) {
    return '#FF7C32';
  } else {
    return '#E83800';
  }
};

const FlyoverMap = ({ courseInfo, chartInfo }: Props) => {
  const insets = useSafeAreaInsets();
  const intl = useIntl();
  const mapRef = useRef<MapView>(null);
  const cameraRef = useRef<Camera>(null);
  const adjustedPath = useRef<number[][]>([]);
  const cameraPlan = useRef<FlyoverCameraPlan>();
  const pathLineString = useRef<Feature<LineString>>();
  const [courseLineString, setCourseLineString] = useState<Feature<LineString>>();
  const [courseBBox, setCourseBBox] = useState<BBox>(null);
  const [playerWidth, setPlayerWidth] = useState<number>(0);
  const [isMapLoaded, setIsMapLoaded] = useState<boolean>(false);
  const [isMapInteractable, setIsMapInteractable] = useState<boolean>(false);
  const [playingProgress, setPlayingProgress] = useState<number>(0);
  const [playingIndex, setPlayingIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [markerPos, setMarkerPos] = useState<number[]>();
  const [userMovedMap, setUserMovedMap] = useState<boolean>(false);
  const [cameraSetting, setCameraSetting] = useState<CameraStop>({
    centerCoordinate: courseInfo.center || undefined,
    zoomLevel: 10,
    heading: 0,
    pitch: 0,
  });
  const [isReadyToFly, setIsReadyToFly] = useState<boolean>(false);
  const [showPerformanceAlert, setShowPerformanceAlert] = useRecoilState(courseFlyoverState);
  const popup = usePopup();

  const { flyoverInfo } = useCourseFlyoverInfo(courseInfo.id);

  /**
   * screen loading 후 기본 데이터 세팅
   */
  useEffect(() => {
    const lString = lineString(courseInfo.detail.path);
    const bBox = bbox(lString);
    setCourseLineString(lString);
    setCourseBBox(bBox);
    setMarkerPos(courseInfo.detail.path[0]);
  }, [courseInfo.detail.path]);

  const handleDidFinishLoadingMap = () => {
    setIsMapLoaded(true);
  };

  const playScene3 = () => {
    LayoutAnimation.configureNext({
      duration: 1000,
      create: {
        type: LayoutAnimation.Types.linear,
        property: LayoutAnimation.Properties.opacity,
      },
    });
    setIsMapInteractable(true);
    if (Platform.OS === 'ios') {
      setIsPlaying(true);
    }
  };

  const playScene2 = useCallback(() => {
    const firstPlan = flyoverInfo.cameraPlan[0];
    if (firstPlan.camera && !userMovedMap) {
      cameraRef.current?.setCamera({
        centerCoordinate: firstPlan.camera.look,
        heading: firstPlan.camera.bearing,
        pitch: firstPlan.camera.pitch,
        zoomLevel: firstPlan.camera.zoomLevel,
        animationDuration: 1000,
        padding: {
          paddingTop: BasePadding,
          paddingRight: BasePadding,
          paddingBottom: sp(100),
          paddingLeft: BasePadding,
        },
      });
    }
    setTimeout(playScene3, 1500);
  }, [flyoverInfo, userMovedMap]);

  const playScene1 = useCallback(() => {
    cameraRef.current?.fitBounds(
      courseBBox.slice(0, 2),
      courseBBox.slice(2, 4),
      [insets.top + BasePadding, BasePadding, insets.bottom + sp(182), BasePadding],
      1000,
    );
    setTimeout(playScene2, 2000);
  }, [courseBBox, insets, playScene2]);

  useEffect(() => {
    if (isReadyToFly || !isMapLoaded || !flyoverInfo) {
      return;
    }
    LayoutAnimation.configureNext({
      duration: 500,
      delete: {
        type: LayoutAnimation.Types.linear,
        property: LayoutAnimation.Properties.opacity,
      },
    });
    setIsReadyToFly(true);
    cameraPlan.current = flyoverInfo;
    pathLineString.current = flyoverInfo.path;
    adjustedPath.current = flyoverInfo.path.geometry.coordinates;
    playScene1();
  }, [isReadyToFly, isMapLoaded, flyoverInfo, playScene1]);

  /**
   * course의 path를 화면에 표시
   * 화면 성능을 위해 memoize
   * @returns rendered line, marker layer
   */
  const renderedPaths = useMemo(() => {
    if (!courseLineString) {
      return null;
    }
    const startMarkerPos: number[] = first(courseLineString.geometry.coordinates);
    const lastMarkerPos: number[] = last(courseLineString.geometry.coordinates);

    return (
      <>
        <ShapeSource id="pathSource" shape={courseLineString} lineMetrics={true}>
          <LineLayer
            id="pathStrokeFill"
            style={{ lineColor: Colors.PRIMARY_BLUE, lineWidth: LineBaseWidth, lineCap: 'round' }}
          />
        </ShapeSource>
        <ShapeSource id="progressSource" shape={courseLineString} lineMetrics={true} />
        <MarkerView coordinate={startMarkerPos} allowOverlap={true}>
          <CourseMarker />
        </MarkerView>
        <MarkerView coordinate={lastMarkerPos}>
          <Image source={{ uri: Config.CDN_HOST + '/public/end_point.png' }} style={styles.destinationPin} />
        </MarkerView>
      </>
    );
  }, [courseLineString]);

  const renderedChart = useMemo(() => {
    const chunkSize = 100; // 그래프에 표시되는 점의 개수;
    const noOfAxisLabels = 5; // x 축에 표시될 레이블의 개수
    const sections = 3; //y 축에 표시될 구간의 개수
    const decodedPaths = decode(chartInfo.encodedPaths).map(([lng, lat]) => ({ lng, lat }));
    const decodedElevAndSlops = decode(chartInfo.encodedElevAndSlopes).map(([alt, slope]) => ({ alt, slope }));
    const routes = decodedPaths.map((path, index) => ({ ...path, ...decodedElevAndSlops[index] }));

    // @see https://stackoverflow.com/questions/2451298/evenly-select-n-elems-from-array

    // 0. GraphNode 로 변환한다.
    const nodes = routes.reduce((acc, route, index) => {
      const lastRoute = last(acc);

      const distanceFromStart =
        (lastRoute?.distanceFromStart ?? 0) +
        (index === 0
          ? 0
          : getDistance(
              [routes[index - 1], route].map(r => [r.lng, r.lat]),
              { units: 'meters' },
            ));
      const minElevation = min([lastRoute?.minElevation || route.alt, route.alt]);
      const maxElevation = max([lastRoute?.maxElevation || 0, route.alt]);
      const estimateTime = getEstimateTimeInSeconds(distanceFromStart, minElevation, maxElevation);

      const elevationDiff = lastRoute ? route.alt - (lastRoute?.value || 0) : 0;
      const elevationGain = (lastRoute?.elevationGain || 0) + (elevationDiff > 0 ? elevationDiff : 0);

      const next = acc.concat({
        value: route.alt,
        distanceFromStart,
        minElevation,
        maxElevation,
        elevationGain,
        estimateTime,
        areaColor: getAreaColor(route.slope),
        originIndex: index,
      });

      return next;
    }, [] as GraphNode[]);

    // 1. 전체 route 에서 chunkSize 만큼 균등하게 뽑아내서 그래프 데이터로 변환한다.
    const step = (routes.length - 1) / (chunkSize - 1);
    const filtered =
      routes.length > chunkSize
        ? Array.from({ length: chunkSize }).map((_, index) => nodes[Math.round(step * index)])
        : nodes;

    // 2. 각 영역의 색상을 구한다.
    const ranges = filtered
      .reduce(
        (acc, o, index) => {
          const totalSize = filtered.length;
          const lastRange = last(acc);
          if (!lastRange) {
            return acc.concat({
              color: o.areaColor,
              range: [0, (index + 1) / totalSize],
            });
          }

          lastRange.range[1] = (index + 1) / totalSize;
          if (lastRange.color !== o.areaColor) {
            acc.push({
              color: o.areaColor,
              range: [(index + 1) / totalSize, (index + 1) / totalSize],
            });
          }

          return acc;
        },
        [] as {
          color: string;
          range: [number, number];
        }[],
      )
      .flatMap(({ color, range: [startOffset, endOffset] }) => [
        { color, offset: startOffset },
        { color, offset: endOffset },
      ]);

    // 3. 표시되어야 할 x 축 레이블의 개수만큼 순회하면서 균등한 위치의 데이터에 label 정보를 추가한다.
    Array.from({ length: noOfAxisLabels }).forEach((_, index) => {
      const item = filtered[Math.round(((filtered.length - 1) / (noOfAxisLabels - 1)) * index)];
      item.label = intl.formatNumber(item.distanceFromStart / 1000, {
        style: 'unit',
        unit: 'kilometer',
        maximumFractionDigits: 1,
      });
      item.labelTextStyle = {
        ...Fonts.b3M,
        color: Colors.COOL_GREY_80,
        minWidth: sp(50),
        textAlign: (function () {
          if (index === 0) {
            return 'left';
          } else if (index === noOfAxisLabels - 1) {
            return 'right';
          } else {
            return 'center';
          }
        })(),
        left: -sp(10 * index),
      };
    });

    const maxElevation = Math.ceil((maxBy(filtered, 'value') as any).value) * 1.1;

    return (
      <LineChart
        areaChart={true}
        disableScroll={true}
        initialSpacing={0}
        spacing={playerWidth / (filtered.length - 1)}
        maxValue={maxElevation}
        stepValue={maxElevation / sections}
        width={playerWidth}
        noOfSections={sections}
        backgroundColor={'rgba(248, 248, 248, 0.8'}
        height={sp(80)}
        data={filtered}
        hideDataPoints={true}
        thickness={sp(1.5)}
        color={'rgba(41,105,255,0.15)'}
        xAxisColor={'#F2F4F7'}
        yAxisColor={'transparent'}
        yAxisTextStyle={styles.yAxisText}
        yAxisLabelWidth={sp(42)}
        yAxisSide={yAxisSides.RIGHT}
        formatYLabel={label => (label === `${Math.floor(maxElevation)}` ? '' : `${label}m`)}
        rulesType={'solid'}
        rulesColor={'#F2F4F7'}
        areaGradientId="arId"
        areaGradientComponent={() => {
          return (
            <LinearGradient id="arId" x1="0" y1="0" x2="1" y2="0">
              {ranges.map(({ color, offset }, index) => (
                <Stop
                  key={`color-${offset}-${index}`}
                  offset={offset}
                  stopColor={color}
                  stopOpacity={color === '#D6D6D6' ? 0.16 : 0.8}
                />
              ))}
            </LinearGradient>
          );
        }}
      />
    );
  }, [intl, playerWidth, chartInfo]);

  /**
   * 진행중인 path와 position marker를 표시
   * @returns
   */
  const renderProgressPath = () => {
    if (!isReadyToFly) {
      return null;
    }
    const lineGradientStyle = ['step', ['line-progress'], Colors.PRIMARY_GREEN, playingProgress, 'transparent'];
    const baseLineGradientStyle = ['step', ['line-progress'], '#099281', playingProgress, 'transparent'];
    return (
      <>
        {markerPos && (
          <ShapeSource id="circleSource" shape={point(markerPos)}>
            <CircleLayer
              id="indexCircle"
              style={{ circleColor: Colors.PRIMARY_BLUE, circleStrokeWidth: 2, circleStrokeColor: 'white' }}
            />
          </ShapeSource>
        )}
        <LineLayer
          id="progressBaseFill"
          sourceID="pathSource"
          style={{
            lineWidth: LineBaseWidth,
            lineCap: 'round',
            lineGradient: baseLineGradientStyle,
          }}
          belowLayerID="indexCircle"
        />
        <LineLayer
          id="progressStrokeFill"
          sourceID="pathSource"
          style={{
            lineWidth: LineStrokeWidth,
            lineCap: 'round',
            lineGradient: lineGradientStyle,
          }}
          belowLayerID="indexCircle"
        />
        <LineLayer
          id="progressDash"
          sourceID="pathSource"
          style={{
            lineColor: Colors.COOL_GREY_50,
            lineWidth: LineDashWidth,
            lineCap: 'round',
            lineDasharray: [1, 2],
            lineGradient: ['step', ['line-progress'], Colors.WHITE, playingProgress, 'transparent'],
          }}
          belowLayerID="indexCircle"
        />
      </>
    );
  };

  /**
   * 재생 버튼 터치 처리
   */
  const handlePlayPress = async (): Promise<void> => {
    if (!cameraPlan) {
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    if (Platform.OS === 'android' && showPerformanceAlert) {
      popup.open({
        title: tr('popup.flyover.degration.title'),
        message: '',
        buttons: [
          {
            text: tr('popup.button.ok'),
            isActive: true,
            onPress: () => {
              setShowPerformanceAlert(false);
              startPlay();
            },
          },
        ],
      });
      return;
    }

    startPlay();
  };

  const startPlay = async () => {
    let indexToRecenter = -1;
    if (userMovedMap) {
      indexToRecenter = playingIndex;
    } else if (playingIndex === flyoverInfo.cameraPlan.length - 1) {
      indexToRecenter = 0;
    }

    if (indexToRecenter >= 0) {
      const curCamera = flyoverInfo.cameraPlan[indexToRecenter].camera;
      cameraRef.current?.setCamera({
        centerCoordinate: curCamera.look,
        heading: curCamera.bearing,
        pitch: curCamera.pitch,
        zoomLevel: curCamera.zoomLevel,
        animationDuration: 1000,
      });
      await delay(1000);
      setPlayingIndex(indexToRecenter);
    } else {
      setPlayingIndex(playingIndex + 1);
    }

    setUserMovedMap(false);
    setIsPlaying(true);
  };

  /**
   * playingIndex에 따라 화면 처리
   */
  const renderSceneByIndex = useCallback((index: number) => {
    const curPos = adjustedPath.current[index];
    const curPlan = cameraPlan.current?.cameraPlan[index];
    const curCamera = curPlan?.camera;
    if (!curPlan || !curCamera) {
      return;
    }
    // setCamera()를 쓰면 카메라가 먼저 이동하고 setMarkerPos는 state로 한박자 늦게 실행돼서 잔상이 남는 현상이 자주 발생해서
    // 두가지를 state로 같이 처리
    setCameraSetting({
      centerCoordinate: curCamera.look,
      heading: curCamera.bearing,
      pitch: curCamera.pitch,
      zoomLevel: curCamera.zoomLevel,
    });
    setMarkerPos(curPos);
    setPlayingProgress(curPlan.progress);
  }, []);

  const renderProgressInfo = () => {
    let displayData: {
      distanceText: string;
      timeText: string;
      elevText: string;
      icon: React.JSX.Element;
    };
    if (playingIndex > 0 && playingIndex < flyoverInfo.cameraPlan.length - 1) {
      const progressDuration = courseInfo.durationSeconds * playingProgress;
      displayData = {
        distanceText: intl.formatNumber((courseInfo.distanceInMeter * playingProgress) / 1000, {
          style: 'unit',
          unit: 'kilometer',
          unitDisplay: 'short',
          maximumFractionDigits: 2,
        }),
        timeText: dayjs.duration(progressDuration, 'seconds').format(progressDuration > 3600 ? 'HH:mm:ss' : 'mm:ss'),
        elevText: intl.formatNumber(adjustedPath.current[playingIndex][2], {
          style: 'unit',
          unit: 'meter',
          maximumFractionDigits: 0,
        }),
        icon: <Altitude style={styles.elevationIcon} size={sp(18)} color={Colors.PRIMARY_DARK_BLUE} />,
      };
    } else {
      displayData = {
        distanceText: intl.formatNumber(courseInfo.distanceInMeter / 1000, {
          style: 'unit',
          unit: 'kilometer',
          unitDisplay: 'short',
          maximumFractionDigits: 2,
        }),
        timeText: dayjs
          .duration(courseInfo.durationSeconds, 'seconds')
          .format(courseInfo.durationSeconds > 3600 ? 'HH:mm:ss' : 'mm:ss'),
        elevText: intl.formatNumber(chartInfo.elevationGain, {
          style: 'unit',
          unit: 'meter',
          maximumFractionDigits: 0,
        }),
        icon: <Elevation style={styles.elevationIcon} size={sp(18)} color={Colors.PRIMARY_DARK_BLUE} />,
      };
    }
    return (
      <View style={styles.progressTextsContainer}>
        <Text style={styles.progressTexts}>{displayData.distanceText}</Text>
        <View style={styles.separator} />
        <Text style={styles.progressTexts}>{displayData.timeText}</Text>
        <View style={styles.separator} />
        {displayData.icon}
        <Text style={styles.progressTexts}>{displayData.elevText}</Text>
      </View>
    );
  };

  /**
   * playingIndex의 변경으로 FlyOver 재생
   */
  useEffect(() => {
    if (!isPlaying || !flyoverInfo) {
      return;
    }
    if (playingIndex === flyoverInfo.cameraPlan.length - 1) {
      setIsPlaying(false);
    }
    renderSceneByIndex(playingIndex);
    const timeout = setTimeout(() => setPlayingIndex(idx => idx + 1), PlayTimeout);
    return () => {
      clearTimeout(timeout);
    };
  }, [playingIndex, renderSceneByIndex, isPlaying, flyoverInfo]);

  /**
   * 차트 위에서의 touch move 처리
   */
  // FIXME: 적절한 이름으로 변경
  const handleProgressMove = (e: GestureResponderEvent): void => {
    const progress = e.nativeEvent.locationX / playerWidth;
    const totalPlanCount = flyoverInfo?.cameraPlan.length || 0;
    const curIndex = Math.round(interpolate(progress, [0, 1], [0, totalPlanCount - 1], Extrapolation.CLAMP));
    if (curIndex !== playingIndex) {
      renderSceneByIndex(curIndex);
      setPlayingIndex(curIndex);
      setIsPlaying(false);
      setUserMovedMap(false);
    }
  };

  /**
   * 사용자가 맵을 움직인 경우 처리
   */
  const handleCameraChanged = (state: MapState): void => {
    if (state.gestures.isGestureActive) {
      if (isPlaying) {
        setIsPlaying(false);
      }
      if (!userMovedMap) {
        setUserMovedMap(true);
      }
    }
  };

  /**
   * flyover play 위치로 돌아가기 버튼
   */
  const handleRecenterPress = () => {
    if (cameraPlan) {
      const curCamera = flyoverInfo.cameraPlan[playingIndex].camera;
      if (curCamera) {
        cameraRef.current?.setCamera({
          centerCoordinate: curCamera.look,
          heading: curCamera.bearing,
          pitch: curCamera.pitch,
          zoomLevel: curCamera.zoomLevel,
          animationDuration: 500,
        });
      }
    } else {
      cameraRef.current?.fitBounds(courseBBox.slice(0, 2), courseBBox.slice(2, 4), BasePadding, 1000);
    }
    setUserMovedMap(false);
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.mapview}
        styleURL={'mapbox://styles/mapbox/satellite-v9'}
        localizeLabels={{ locale: 'ko' }}
        projection="mercator"
        logoEnabled={false}
        scaleBarEnabled={false}
        attributionEnabled={false}
        pitchEnabled={isMapInteractable}
        scrollEnabled={isMapInteractable}
        zoomEnabled={isMapInteractable}
        rotateEnabled={isMapInteractable}
        compassEnabled={false}
        onDidFinishLoadingMap={handleDidFinishLoadingMap}
        onCameraChanged={handleCameraChanged}
        // onMapLoadingError={handleMapLoadingError}
      >
        <RasterDemSource id="mapbox-dem" url="mapbox://mapbox.terrain-rgb" tileSize={512} maxZoomLevel={14} />
        <Terrain sourceID="mapbox-dem" style={{ exaggeration: 1 }} />
        <SkyLayer id="sky" style={{ skyType: 'atmosphere', skyAtmosphereColor: 'rgba(85, 151, 210, 0.5)' }} />
        <Camera
          ref={cameraRef}
          centerCoordinate={cameraSetting.centerCoordinate}
          zoomLevel={cameraSetting.zoomLevel}
          animationDuration={0}
          animationMode="none"
          pitch={cameraSetting.pitch}
          heading={cameraSetting.heading}
        />
        {renderedPaths}
        {renderProgressPath()}
      </MapView>
      <View style={styles.playerContainer}>
        {userMovedMap && (
          <Touchable style={styles.recenterButton} onPress={handleRecenterPress}>
            <IconRecenter width={sp(56)} height={sp(56)} />
          </Touchable>
        )}
        {isMapInteractable && (
          <View style={styles.player}>
            <Touchable style={styles.playButton} onPress={handlePlayPress}>
              {!isPlaying && <Start size={sp(42)} backgroundColor={Colors.PRIMARY_BLUE} color={Colors.WHITE} />}
              {isPlaying && <Pause size={sp(50)} />}
            </Touchable>
            {renderProgressInfo()}
            <Text style={styles.nameText} numberOfLines={1} ellipsizeMode="tail">
              {courseInfo.name}
            </Text>
            <View style={styles.progressController}>
              <View
                style={styles.chartContainer}
                onLayout={e => {
                  setPlayerWidth(e.nativeEvent.layout.width);
                }}>
                {renderedChart}
              </View>
              <View style={[styles.progressStrip, { left: `${playingProgress * 100}%` }]} />
              <View style={[styles.progressPoint, { left: `${playingProgress * 100}%` }]} />
              <View
                style={styles.progressTouchBar}
                onTouchMove={handleProgressMove}
                onTouchStart={handleProgressMove}
              />
            </View>
          </View>
        )}
      </View>
      {!isReadyToFly && <LoadingCover />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  mapview: {
    flex: 1,
    height: '100%',
  },

  playerContainer: {
    position: 'absolute',
    bottom: sp(36),
    width: '100%',
  },

  player: {
    backgroundColor: Colors.WHITE,
    marginHorizontal: sp(24),
    borderRadius: sp(16),
    paddingVertical: sp(16),
  },

  playButton: {
    position: 'absolute',
    right: sp(12),
    top: sp(12),
    width: sp(50),
    height: sp(50),
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressController: {
    marginHorizontal: sp(15),
    position: 'relative',
  },

  recenterButton: {
    position: 'absolute',
    right: sp(15),
    top: sp(-73),
  },

  progressTextsContainer: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: sp(18),
  },

  progressTexts: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  separator: {
    width: sp(1),
    backgroundColor: Colors.COOL_GREY_20,
    marginLeft: sp(8),
    marginRight: sp(5),
    height: sp(12),
  },

  nameText: {
    marginTop: sp(4),
    marginLeft: sp(16),
    marginRight: sp(55),
    marginBottom: sp(10),
    ...Fonts.b2M,
    color: Colors.COOL_GREY_80,
  },

  progressTouchBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  progressPoint: {
    position: 'absolute',
    width: sp(10),
    height: sp(10),
    borderRadius: sp(10),
    backgroundColor: Colors.WHITE,
    marginLeft: sp(-5),
    borderWidth: 3,
    borderColor: Colors.PRIMARY_DARK_BLUE,
  },

  progressStrip: {
    width: sp(2),
    marginLeft: sp(-1),
    position: 'absolute',
    top: 0,
    bottom: sp(23),
    backgroundColor: Colors.PRIMARY_DARK_BLUE,
  },

  chartContainer: {
    overflow: 'hidden',
  },

  pointerLabel: {
    left: 5,
    height: 10,
    width: 10,
    borderRadius: 10,
    backgroundColor: Colors.WHITE,
    borderWidth: 3,
    borderColor: Colors.PRIMARY_DARK_BLUE,
  },

  yAxisText: {
    right: sp(65),
    top: -sp(10),
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    textAlign: 'right',
    width: sp(42),
  },

  destinationPin: {
    width: sp(44),
    height: sp(54),
  },

  elevationIcon: {
    marginRight: sp(2),
  },
});

export default FlyoverMap;
