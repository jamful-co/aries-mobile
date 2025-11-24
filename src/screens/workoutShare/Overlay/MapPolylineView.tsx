import proj4 from 'proj4';
import type { WorkoutRoute } from '@services/WorkoutService';
import simplify from 'simplify-js';
import { useMemo } from 'react';
import Svg, { Polyline } from 'react-native-svg';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * 좌표계를 변환한다.
 *
 * @see - https://github.com/proj4js/proj4js
 */
const convertLngLatToXY = (lngLat_pair: [number, number]) => {
  return proj4('EPSG:4326', 'EPSG:3857', lngLat_pair);
};

interface Props {
  style?: StyleProp<ViewStyle>;
  routes: WorkoutRoute[];
}

const defaultSize = sp(130);
const defaultOffset = 5;

const MapPolylineView = ({ style, routes }: Props) => {
  const [width, height, points] = useMemo(() => {
    const simplified = simplify(
      routes.map(r => ({ x: r.lng, y: r.lat })),
      0.00001,
    );

    const converted = simplified
      .map(point => convertLngLatToXY([point.x, point.y]))
      .map(pt => ({ x: pt[0], y: -pt[1] }));

    //calculate coordinate range for a scale factor
    let xArr = converted.map(p => p.x);
    let xMin = Math.min(...xArr);
    let xMax = Math.max(...xArr);

    let yArr = converted.map(p => p.y);
    let yMin = Math.min(...yArr);
    let yMax = Math.max(...yArr);

    let xRange = xMax - xMin;
    let yRange = yMax - yMin;

    let scale = defaultSize / Math.max(xRange, yRange);

    let w = xRange * scale;
    let h = yRange * scale;

    const result = converted
      .reduce(
        (acc, pt) => {
          acc.push([(pt.x - xMin) * scale, (pt.y - yMin) * scale]);
          return acc;
        },
        [] as [number, number][],
      )
      .join(' ');

    return [w, h, result];
  }, [routes]);

  return (
    <Svg
      style={style}
      width={defaultSize}
      height={defaultSize}
      viewBox={`-${defaultOffset} -${defaultOffset} ${width + defaultOffset * 2} ${height + defaultOffset * 2}`}>
      <Polyline
        points={points}
        fill="none"
        stroke="white"
        strokeWidth={sp(3)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default MapPolylineView;
