import { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { Camera, LineLayer, MapView, ShapeSource, MarkerView } from '@rnmapbox/maps';
import type { BBox, Feature, LineString, Position } from '@turf/turf';
import { bbox, center, lineString } from '@turf/turf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { first, last } from 'lodash';
import Colors from '@constants/Colors';
import type RouteNames from '@constants/RouteNames';
import Touchable from '@components/Touchable';
import Loading from '@components/Loading';
import type { MainStackScreenProps } from '@navigators/types';
import Close from '@svgs/Close';
import { sp } from '@utils/index';
import Config from 'react-native-config';
import useWorkout from '@hooks/useWorkout';

const WorkoutRouteMapScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.WorkoutRouteMap>) => {
  const insets = useSafeAreaInsets();

  const { data } = useWorkout(route.params.workoutId);
  const camera = useRef<Camera>(null);
  const [dataReady, setDataReady] = useState<boolean>(false);
  const [lineShape, setLineshape] = useState<Feature<LineString>>();
  const [mapCenter, setMapCenter] = useState<Position>();
  const [boundBox, setBoundBox] = useState<BBox>();
  const [markerPositions, setMarkerPositions] = useState<Position[]>();
  const initialZoomLevel = 5.5;

  const handleMapLoad = () => {
    boundBox && camera.current?.fitBounds(boundBox.slice(0, 2), boundBox.slice(2, 4), sp(100), 1000);
  };

  useEffect(() => {
    if (!data) {
      return;
    }

    const { routes } = data.content;

    if (routes.length < 2) {
      return;
    }

    const routeLineShape = lineString(routes.map(routeItem => [routeItem.lng, routeItem.lat]));
    const routeBoundBox = bbox(routeLineShape);
    const routeCenter = center(routeLineShape);
    const startPosition = first(routes);
    const endPosition = last(routes);

    setLineshape(routeLineShape);
    setBoundBox(routeBoundBox);
    setMapCenter(routeCenter.geometry.coordinates);

    if (!!startPosition && !!endPosition) {
      setMarkerPositions([
        [startPosition.lng, startPosition.lat],
        [endPosition.lng, endPosition.lat],
      ]);
    }

    setDataReady(true);
  }, [data]);

  return (
    <View style={styles.container}>
      {!dataReady ? (
        <Loading />
      ) : (
        <MapView
          style={styles.mapView}
          styleURL={`mapbox://styles/${Config.MAPBOX_STYLE_URL}`}
          localizeLabels={{ locale: 'ko' }}
          scaleBarEnabled={false}
          pitchEnabled={false}
          onDidFinishLoadingMap={handleMapLoad}>
          <Camera
            ref={camera}
            followUserLocation={false}
            zoomLevel={initialZoomLevel}
            centerCoordinate={mapCenter}
            animationDuration={0}
          />
          <ShapeSource id="progressSource" shape={lineShape} />
          <LineLayer
            id="progressFill"
            style={{ lineColor: Colors.PRIMARY_BLUE, lineWidth: 4, lineCap: 'round' }}
            sourceID="progressSource"
          />
          <MarkerView coordinate={markerPositions?.[0]}>
            <Image
              source={{ uri: Config.CDN_HOST + '/public/start_point.png' }}
              style={{ width: sp(20), height: sp(20) }}
            />
          </MarkerView>
          <MarkerView coordinate={markerPositions?.[1]}>
            <Image
              source={{ uri: Config.CDN_HOST + '/public/end_point.png' }}
              style={{ width: sp(44), height: sp(54) }}
            />
          </MarkerView>
        </MapView>
      )}
      <Touchable onPress={navigation.goBack} style={[styles.close, { top: insets.top + sp(9) }]}>
        <Close color={Colors.BLACK} size={sp(24)} />
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },

  close: {
    position: 'absolute',
    left: sp(14),
    padding: sp(7),
    borderRadius: sp(20),
    backgroundColor: Colors.WHITE,
  },

  mapView: {
    flex: 1,
  },
});
export default WorkoutRouteMapScreen;
