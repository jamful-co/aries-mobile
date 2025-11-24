import type { AreaInfo } from '@apis/AreaAPI';
import { Camera, LineLayer, MapView, MarkerView, ShapeSource } from '@rnmapbox/maps';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Config from 'react-native-config';
import { bbox, lineString, convex, point, centerOfMass, featureCollection } from '@turf/turf';
import type { BBox } from '@turf/turf';
import Colors from '@constants/Colors';
import CourseMarker from '@svgs/CourseMarker';
import _, { first, last } from 'lodash';
import type { CollectionInfo } from '@apis/CollectionAPI';
import { sp } from '@utils/index';
import LocationPin from '@assets/svgs/location_pin.svg';
import Loading from '@components/Loading';
import SearchMap from '@svgs/SearchMap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Touchable from '@components/Touchable';

interface Props {
  areaInfo: AreaInfo;
  collectionInfo?: CollectionInfo;
  onPress: () => void;
}

export const getColorSetByLevel = (level: number) => {
  switch (level) {
    case 1:
    case 2:
      return {
        outer: '#25C9B5',
        inner: '#2DD4BF',
        dash: '#55EFDC',
      };
    case 4:
    case 5:
      return {
        outer: '#113A7A',
        inner: '#1A4A94',
        dash: '#3E649F',
      };
    default:
      return {
        outer: '#1656ED',
        inner: '#2969FF',
        dash: '#4C82FF',
      };
  }
};

type LoadingStatus = 'loading' | 'loaded' | 'error';

const AreaMapView = ({ areaInfo, collectionInfo, onPress }: Props) => {
  const insets = useSafeAreaInsets();
  const [loadingStatus, setLoadingStatus] = useState<LoadingStatus>('loading');
  const cameraRef = useRef<Camera>(null);

  const { courses, centerCoordinate, boundBox } = useMemo<{
    centerCoordinate: GeoJSON.Position | undefined;
    boundBox: BBox | undefined;
    courses: Array<{
      id: number;
      path: number[][];
      level: number;
      isCollection: boolean;
      geometry: GeoJSON.Feature<GeoJSON.LineString>;
    }>;
  }>(() => {
    if (_.isEmpty(areaInfo.courses)) {
      return {
        centerCoordinate: areaInfo.center || undefined,
        boundBox: undefined,
        courses: [],
      };
    }

    const sortedCourses = _.chain(areaInfo.courses)
      .map(course => {
        if (!course.detail) {
          return;
        }
        return {
          id: course.id,
          path: course.detail.path,
          level: course.difficultyLevel,
          isCollection: !!collectionInfo?.items
            .filter(i => i.content.type === 'course')
            .find(i => i.content.data.id === course.id),
          geometry: lineString(
            course.detail.path.map(([lng, lat]) => [lng, lat]),
          ) as GeoJSON.Feature<GeoJSON.LineString>,
        };
      })
      .compact()
      .sort(a => (a.isCollection ? 1 : -1))
      .value();

    const polygon: GeoJSON.Feature<GeoJSON.Polygon> = convex(
      featureCollection(
        sortedCourses
          .filter(c => c.isCollection)
          .map(c => c.path.map(coord => point(coord)))
          .flat(),
      ),
    );

    return {
      centerCoordinate: (centerOfMass(polygon) as GeoJSON.Feature<GeoJSON.Point>).geometry.coordinates,
      boundBox: bbox(polygon) as BBox,
      courses: sortedCourses,
    };
  }, [areaInfo.center, areaInfo.courses, collectionInfo?.items]);

  const renderPaths = () => {
    return courses.map(course => {
      const startMarkerPos = first(course.path);
      const lastMarkerPos = last(course.path);

      if (!startMarkerPos || !lastMarkerPos) {
        return;
      }

      const color = getColorSetByLevel(course.level);

      if (course.isCollection) {
        return (
          <ShapeSource key={`course-${course.id}`} id={`course-${course.id}`} shape={course.geometry}>
            <LineLayer
              id={`course-${course.id}-line-outer`}
              style={{
                lineColor: color.outer,
                lineWidth: 8,
                lineCap: 'round',
              }}
            />
            <LineLayer
              id={`course-${course.id}-line-inner`}
              style={{
                lineColor: color.inner,
                lineWidth: 5,
                lineCap: 'round',
              }}
            />
            <LineLayer
              id={`course-${course.id}-dash`}
              style={{
                lineColor: color.dash,
                lineWidth: 2,
                lineCap: 'round',
                lineDasharray: [4, 4],
              }}
            />

            <MarkerView coordinate={startMarkerPos} allowOverlap={true}>
              <CourseMarker />
            </MarkerView>
            <MarkerView coordinate={lastMarkerPos} allowOverlap={true}>
              <CourseMarker />
            </MarkerView>
          </ShapeSource>
        );
      }

      return (
        <ShapeSource key={`course-${course.id}`} id={`course-${course.id}`} shape={course.geometry}>
          <LineLayer
            id={`course-${course.id}-line`}
            style={{
              lineColor: Colors.WHITE,
              lineWidth: 4,
              lineCap: 'round',
            }}
          />
          <LineLayer
            id={`course-${course.id}-dash`}
            style={{
              lineColor: Colors.PRIMARY_BLUE,
              lineWidth: 1,
              lineCap: 'round',
              lineDasharray: [2, 2],
            }}
          />
        </ShapeSource>
      );
    });
  };

  const handleDidFinishLoadingMap = () => {
    if (boundBox) {
      cameraRef.current?.fitBounds(boundBox.slice(0, 2), boundBox.slice(2, 4), [insets.top + 15, 15, 15, 15], 1);
    }

    setLoadingStatus('loaded');
  };

  const handleMapLoadingError = () => {
    setLoadingStatus('error');
  };

  const renderCenterPin = () => {
    if (areaInfo.type === 'walking' || !areaInfo.center) {
      return null;
    }

    return [
      <MarkerView key={'center-marker'} coordinate={areaInfo.center} allowOverlap={true}>
        <CourseMarker />
      </MarkerView>,

      <MarkerView key={'center-pin'} coordinate={areaInfo.center} anchor={{ x: 0.5, y: 1.0 }}>
        <LocationPin />
      </MarkerView>,
    ];
  };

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

  return (
    <Touchable style={styles.container} activeOpacity={1} onPress={onPress}>
      <MapView
        style={styles.container}
        styleURL={`mapbox://styles/${Config.MAPBOX_STYLE_URL}`}
        localizeLabels={{ locale: 'ko' }}
        projection="mercator"
        logoEnabled={false}
        scaleBarEnabled={false}
        attributionEnabled={false}
        pitchEnabled={false}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        onDidFinishLoadingMap={handleDidFinishLoadingMap}
        onMapLoadingError={handleMapLoadingError}>
        <Camera
          ref={cameraRef}
          centerCoordinate={centerCoordinate}
          zoomLevel={9}
          animationDuration={0}
          animationMode="none"
        />
        {renderPaths()}

        {renderCenterPin()}
      </MapView>

      {renderOverlay()}
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },

  center: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AreaMapView;
