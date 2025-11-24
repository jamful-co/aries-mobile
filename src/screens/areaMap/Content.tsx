import type { CameraBounds } from '@rnmapbox/maps';
import { Camera, Image, Images, MapView, MarkerView } from '@rnmapbox/maps';
import styles from '@screens/areaMap/styles';
import CourseMarker from '@svgs/CourseMarker';
import { chain, first, flatMap, isEmpty, last } from 'lodash';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import Config from 'react-native-config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bbox, center, featureCollection, lineString, point, points } from '@turf/turf';
import LocationPin from '@assets/svgs/location_pin.svg';
import CoursePath from '@screens/areaMap/CoursePath';
import MultiCourseListView from '@screens/areaMap/MultiCourseListView';
import SingleCourseListView from '@screens/areaMap/SingleCourseListView';
import { sortBy } from 'lodash';
import { getDistance, sp } from '@utils/index';
import type { RegionPayload } from '@rnmapbox/maps/lib/typescript/src/components/MapView';
import type { AreaInfo } from '@apis/AreaAPI';
import type { CollectionInfo } from '@apis/CollectionAPI';
import Loading from '@components/Loading';
import Colors from '@constants/Colors';
import SearchMap from '@svgs/SearchMap';

type LoadingStatus = 'loading' | 'loaded' | 'error';

interface Props {
  areaInfo: AreaInfo;
  recommendCollectionInfo: CollectionInfo;
  allCollectionInfo: CollectionInfo;
}

const Content = ({ areaInfo, recommendCollectionInfo, allCollectionInfo }: Props) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();

  const mapRef = useRef<MapView>(null);
  const cameraRef = useRef<Camera>(null);
  const [mode, setMode] = useState<'single' | 'multi'>('multi');

  const [activePathIds, setActivePathIds] = useState(recommendCollectionInfo?.items.map(i => i.content.data.id) ?? []);
  const [cameraPosition, setCameraPosition] = useState<GeoJSON.Position | undefined>();
  const [loadingStatus, setLoadingStatus] = useState<LoadingStatus>('loading');

  const courses = useMemo(() => {
    return chain(areaInfo?.courses ?? [])
      .map(({ id, difficultyLevel, detail }) => {
        if (!detail || detail.path.length < 2) {
          return;
        }

        const startPoint = point(first(detail.path)!, { icon: 'pin-rn' }) as GeoJSON.Feature<
          GeoJSON.Point,
          { icon: string }
        >;
        const endPoint = point(last(detail.path)!, { icon: 'pin-rn' }) as GeoJSON.Feature<
          GeoJSON.Point,
          { icon: string }
        >;
        const line = lineString(detail.path) as GeoJSON.Feature<GeoJSON.LineString>;
        const shape = featureCollection([line, startPoint, endPoint]) as GeoJSON.FeatureCollection<
          GeoJSON.LineString | GeoJSON.Point,
          { icon: string }
        >;

        return {
          courseId: id,
          path: detail.path,
          level: difficultyLevel,
          shape,
        };
      })
      .compact()
      .value();
  }, [areaInfo]);

  const { centerCoordinate, bounds } = useMemo<{
    centerCoordinate?: GeoJSON.Position;
    bounds?: CameraBounds;
  }>(() => {
    const filteredCourses = courses.filter(
      c => mode === 'multi' || isEmpty(activePathIds) || activePathIds.includes(c.courseId),
    );

    if (isEmpty(filteredCourses)) {
      return {};
    }

    const features = points(flatMap(filteredCourses.map(c => c.path))) as GeoJSON.FeatureCollection<GeoJSON.Point>;
    const boundBox = bbox(features) as GeoJSON.BBox;

    return {
      centerCoordinate: (center(features) as GeoJSON.Feature<GeoJSON.Point>).geometry.coordinates,
      bounds: {
        ne: boundBox.slice(0, 2),
        sw: boundBox.slice(2, 4),
      },
    };
  }, [courses, activePathIds, mode]);

  const snapPoints = useMemo(
    () => [
      Platform.select({
        ios: insets.bottom + sp(66),
        default: sp(100),
      }),
      insets.bottom + sp(265),
      dimensions.height - insets.top,
    ],
    [dimensions.height, insets.bottom, insets.top],
  );

  const boundOffsetY = useRef<number>(snapPoints[1]);
  const heading = useRef<number>(0);
  const pitch = useRef<number>(0);

  const fitBounds = useCallback(
    (offsetY: number = insets.bottom) => {
      if (!bounds) {
        return;
      }

      const shouldReset = heading.current !== 0 || pitch.current !== 0;
      if (shouldReset) {
        cameraRef.current?.setCamera({
          centerCoordinate,
          heading: 0,
          pitch: 0,
          animationDuration: 450,
          animationMode: 'easeTo',
        });
      }

      setTimeout(
        () => {
          cameraRef.current?.fitBounds(bounds.ne, bounds.sw, [insets.top + sp(58), 15, offsetY + 15, 15], 1000);
        },
        shouldReset ? 500 : 1,
      );
    },
    [bounds, centerCoordinate, insets.bottom, insets.top],
  );

  useEffect(() => {
    if (!centerCoordinate || !bounds) {
      return;
    }

    const shouldReset = heading.current !== 0 || pitch.current !== 0;
    if (shouldReset) {
      cameraRef.current?.setCamera({
        centerCoordinate,
        heading: 0,
        pitch: 0,
        animationDuration: 450,
        animationMode: 'easeTo',
      });
    }

    setTimeout(
      () => {
        cameraRef.current?.fitBounds(
          bounds.ne,
          bounds.sw,
          [insets.top + sp(58) + sp(15), sp(15), insets.bottom + boundOffsetY.current, sp(15)],
          1000,
        );
      },
      shouldReset ? 500 : 1,
    );
  }, [centerCoordinate, bounds, insets.top, insets.bottom]);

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

  const recenter = (offsetY?: number) => {
    fitBounds(offsetY);
  };

  const handleDidFinishLoadingMap = () => {
    setLoadingStatus('loaded');
    fitBounds(snapPoints[1]);
  };

  const handleMapLoadingError = () => {
    setLoadingStatus('error');
  };

  const handleRegionDidChange = (feature: GeoJSON.Feature<GeoJSON.Point, RegionPayload>) => {
    heading.current = feature.properties.heading;
    pitch.current = feature.properties.pitch;
    setCameraPosition(feature.geometry.coordinates);
  };

  const showRecenterButton = useMemo(() => {
    if (!centerCoordinate || !cameraPosition) {
      return false;
    }

    const distance = getDistance([centerCoordinate, cameraPosition], { units: 'meters' });
    return distance > 10;
  }, [centerCoordinate, cameraPosition]);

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

  const renderCoursePaths = () => {
    return sortBy(courses, course => (activePathIds.includes(course.courseId) ? 1 : 0)).map(
      ({ courseId, shape, level }) => {
        const isActivePath = activePathIds.includes(courseId);

        return (
          <CoursePath
            key={`${mode}-${isActivePath ? 'active' : 'inactive'}-course-path-${courseId}`}
            isActive={isActivePath}
            courseId={courseId}
            shape={shape}
            level={level}
            onPress={() => {
              boundOffsetY.current = sp(310);
              setActivePathIds([courseId]);
              setMode('single');
            }}
          />
        );
      },
    );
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

  const renderListView = () => {
    if (mode === 'single') {
      return (
        <SingleCourseListView
          items={allCollectionInfo.items}
          activeCourseId={activePathIds[0]}
          showRecenterButton={showRecenterButton}
          onModeChange={() => {
            boundOffsetY.current = snapPoints[1];
            setActivePathIds(recommendCollectionInfo?.items.map(i => i.content.data.id) ?? []);
            setMode('multi');
          }}
          onRecenterPress={recenter}
          onActiveCourseChanged={courseId => {
            setActivePathIds([courseId]);
          }}
        />
      );
    }

    return (
      <MultiCourseListView
        snapPoints={snapPoints}
        items={allCollectionInfo.items}
        onRecenterPress={recenter}
        showRecenterButton={showRecenterButton}
        onActiveCourseChanged={courseId => {
          boundOffsetY.current = sp(310);
          setActivePathIds([courseId]);
          setMode('single');
        }}
      />
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.container}
        styleURL={`mapbox://styles/${Config.MAPBOX_STYLE_URL}`}
        localizeLabels={{ locale: 'ko' }}
        {...positions}
        pitchEnabled
        onDidFinishLoadingMap={handleDidFinishLoadingMap}
        onMapLoadingError={handleMapLoadingError}
        onRegionDidChange={handleRegionDidChange}>
        <Camera
          ref={cameraRef}
          defaultSettings={{
            centerCoordinate,
            bounds,
            zoomLevel: 9,
            padding: {
              paddingTop: insets.top + 15,
              paddingRight: 15,
              paddingBottom: snapPoints[1] + 15,
              paddingLeft: 15,
            },
            animationDuration: 1,
            animationMode: 'none',
          }}
        />

        <Images>
          <Image name="pin-rn">
            <View
              style={{
                borderRadius: 11,
                backgroundColor: Colors.WHITE,
                width: 11,
                height: 11,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 3,
                borderColor: Colors.PRIMARY_BLUE,
              }}
            />
          </Image>
        </Images>

        {renderCoursePaths()}

        {renderCenterPin()}
      </MapView>

      {renderOverlay()}

      {renderListView()}
    </View>
  );
};

export default Content;
