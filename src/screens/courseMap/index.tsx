import type { CourseChart, CourseInfo } from '@apis/CourseAPI';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import Header from '@screens/courseMap/Header';
import styles from '@screens/courseMap/styles';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';
import { Image, Platform, Text, View } from 'react-native';
import { Camera, LineLayer, MapView, MarkerView, ShapeSource } from '@rnmapbox/maps';
import CourseMarker from '@svgs/CourseMarker';
import Colors from '@constants/Colors';
import Config from 'react-native-config';
import { first, last } from 'lodash';
import Loading from '@components/Loading';
import SearchMap from '@svgs/SearchMap';
import { getDistance, sp } from '@utils/index';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ElevationGraph from '@screens/courseMap/ElevationGraph';
import Pointer from '@assets/svgs/pointer.svg';
import { queries } from '@queries/index';
import Touchable from '@components/Touchable';
import Course from '@svgs/Course';
import type { RegionPayload } from '@rnmapbox/maps/lib/typescript/src/components/MapView';
import { tr } from '@utils/intl';
import useCourseChart from '@hooks/useCourseChart';

type LoadingStatus = 'loading' | 'loaded' | 'error';

const CourseMapScreen = ({
  navigation,
  route: {
    params: { courseId },
  },
}: MainStackScreenProps<RouteNames.CourseMap>) => {
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [loadingStatus, setLoadingStatus] = useState<LoadingStatus>('loading');
  const cameraRef = useRef<Camera>(null);

  const [pointerIndex, setPointerIndex] = useState<number>(-1);

  const courseInfo = queryClient.getQueryData<CourseInfo>(queries.courses.detail(courseId).queryKey);
  const chartInfo = queryClient.getQueryData<CourseChart>(queries.courses.detail(courseId)._ctx.chart.queryKey);

  const courseChart = useCourseChart(courseId);

  const heading = useRef<number>(0);
  const pitch = useRef<number>(0);

  const fitBounds = () => {
    const boundBox = courseChart?.boundBox;
    if (!boundBox) {
      return;
    }

    const shouldReset = heading.current !== 0 || pitch.current !== 0;
    if (shouldReset) {
      cameraRef.current?.setCamera({
        centerCoordinate: courseChart.centerCoordinate,
        heading: 0,
        pitch: 0,
        animationDuration: 450,
        animationMode: 'easeTo',
      });
    }

    setTimeout(
      () => {
        cameraRef.current?.fitBounds(
          boundBox.slice(0, 2),
          boundBox.slice(2, 4),
          [insets.top + sp(58) + sp(15), sp(15), insets.bottom + sp(310), sp(15)],
          1000,
        );
      },
      shouldReset ? 500 : 1,
    );
  };

  const handleDidFinishLoadingMap = () => {
    fitBounds();
    setLoadingStatus('loaded');
  };

  const handleMapLoadingError = () => {
    setLoadingStatus('error');
  };

  const [cameraPosition, setCamerPosition] = useState<GeoJSON.Position | undefined>();

  const handleRegionDidChange = (feature: GeoJSON.Feature<GeoJSON.Point, RegionPayload>) => {
    heading.current = feature.properties.heading;
    pitch.current = feature.properties.pitch;
    setCamerPosition(feature.geometry.coordinates);
  };

  const showRecenterButton = useMemo(() => {
    if (!courseChart?.centerCoordinate || !cameraPosition) {
      return false;
    }

    const distance = getDistance([courseChart.centerCoordinate, cameraPosition], { units: 'meters' });
    return distance > 10;
  }, [courseChart?.centerCoordinate, cameraPosition]);

  const positions = useMemo(() => {
    return {
      scaleBarPosition: Platform.select({
        ios: { top: sp(18), left: sp(63) },
        default: { top: sp(11), left: sp(63) },
      }),
      logoPosition: { left: 16, bottom: 7 },
      attributionPosition: Platform.select({
        ios: { left: 95, bottom: 5 },
        default: { left: 103, bottom: 7 },
      }),
    };
  }, []);

  const renderOverlay = () => {
    if (loadingStatus === 'loading') {
      return (
        <View style={[styles.center, { paddingTop: insets.top }]}>
          <Loading />
        </View>
      );
    }

    if (loadingStatus === 'error') {
      return (
        <View style={[styles.center, { paddingTop: insets.top }]}>
          <SearchMap size={sp(60)} color={Colors.COOL_GREY_20} />
        </View>
      );
    }

    return null;
  };

  const startMarkerPos = first(courseInfo?.detail?.path ?? []);
  const lastMarkerPos = last(courseInfo?.detail?.path ?? []);

  const renderPointer = () => {
    if (!courseChart?.routes) {
      return null;
    }

    if (pointerIndex < 0) {
      return null;
    }

    return (
      <MarkerView coordinate={[courseChart.routes[pointerIndex].lng, courseChart.routes[pointerIndex].lat]}>
        <Pointer />
      </MarkerView>
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.container}
        styleURL={`mapbox://styles/${Config.MAPBOX_STYLE_URL}`}
        localizeLabels={{ locale: 'ko' }}
        projection="mercator"
        {...positions}
        onDidFinishLoadingMap={handleDidFinishLoadingMap}
        onMapLoadingError={handleMapLoadingError}
        onRegionDidChange={handleRegionDidChange}>
        <Camera
          ref={cameraRef}
          centerCoordinate={courseChart?.centerCoordinate}
          zoomLevel={9}
          animationDuration={0}
          animationMode="none"
        />
        <ShapeSource key={`course-${courseId}`} id={`course-${courseId}`} shape={courseChart?.shape}>
          <LineLayer
            id={`course-${courseId}-line-outer`}
            style={{
              lineColor: Colors.WHITE,
              lineWidth: 14,
              lineCap: 'round',
            }}
          />
          <LineLayer
            id={`course-${courseId}-line-inner`}
            sourceID={`course-${courseId}`}
            style={{
              lineWidth: 6,
              lineColor: ['get', 'color'],
              lineOpacity: ['get', 'opacity'],
            }}
          />

          <MarkerView coordinate={startMarkerPos} allowOverlap={true}>
            <CourseMarker />
          </MarkerView>
          <MarkerView coordinate={lastMarkerPos} allowOverlap={true}>
            <Image source={{ uri: Config.CDN_HOST + '/public/end_point.png' }} style={styles.destinationPin} />
          </MarkerView>
        </ShapeSource>

        {renderPointer()}
      </MapView>

      {loadingStatus === 'loaded' && (
        <View style={[styles.bottom, { bottom: insets.bottom }]}>
          <View pointerEvents="box-none" style={styles.top}>
            <Touchable
              style={styles.modeButton}
              onPress={() => {
                if (!courseInfo?.areaId) {
                  return;
                }

                navigation.replace(RouteNames.AreaMap, { areaId: courseInfo.areaId, replace: true });
              }}>
              <Course color={Colors.BLACK} size={sp(13)} />
              <Text style={styles.modeButtonLabel}>{tr('label.all.courses')}</Text>
            </Touchable>

            {showRecenterButton && (
              <Touchable style={styles.recenter} onPress={fitBounds}>
                <Image source={require('@images/recenter.png')} />
              </Touchable>
            )}
          </View>

          <ElevationGraph
            courseInfo={courseInfo!}
            chartInfo={chartInfo!}
            routes={courseChart?.routes ?? []}
            onPointerIndexUpdated={setPointerIndex}
            pointerIndex={pointerIndex}
          />
        </View>
      )}

      {renderOverlay()}

      {/* Header */}
      <Header />
    </View>
  );
};

export default CourseMapScreen;
