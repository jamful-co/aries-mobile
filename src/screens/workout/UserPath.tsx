import { useMemo } from 'react';
import type LocationModel from 'src/model/Location';
import { lineString } from '@turf/turf';
import { LineLayer, ShapeSource } from '@rnmapbox/maps';
import Colors from '@constants/Colors';

interface Props {
  isMapLoaded: boolean;
  routes: LocationModel[] | null;
}

const UserPath = ({ isMapLoaded, routes }: Props) => {
  const pathShape = useMemo<GeoJSON.Feature | undefined>(() => {
    if (!routes || routes.length < 2) {
      return;
    }

    return lineString(routes.map(route => [route.lng, route.lat]));
  }, [routes]);

  if (!isMapLoaded) {
    return null;
  }

  if (!pathShape) {
    return null;
  }

  return (
    <ShapeSource id="progressSource" shape={pathShape}>
      <LineLayer
        id="progressFill"
        style={{ lineColor: Colors.PRIMARY_BLUE, lineWidth: 4, lineCap: 'round' }}
        belowLayerID="mapboxUserLocationWhiteCircle"
      />
    </ShapeSource>
  );
};

export default UserPath;
