import { decode } from '@mapbox/polyline';
import { queries } from '@queries/index';
import { useQueryClient } from '@tanstack/react-query';
import { isEmpty, last } from 'lodash';
import { useEffect, useMemo, useState } from 'react';
import { bbox, center, points } from '@turf/turf';
import type { CourseChart } from '@apis/CourseAPI';

const getSlopeColor = (slope: number) => {
  if (slope < 5) {
    return '#022964';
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

const useCourseChart = (courseId?: number) => {
  const queryClient = useQueryClient();
  const [courseChart, setCourseChart] = useState<CourseChart | undefined>(() => {
    if (!courseId) {
      return;
    }

    return queryClient.getQueryData(queries.courses.detail(courseId)._ctx.chart.queryKey);
  });

  useEffect(() => {
    if (!courseId) {
      return;
    }

    if (courseChart) {
      return;
    }

    queryClient.ensureQueryData(queries.courses.detail(courseId)._ctx.chart).then(result => {
      setCourseChart(result);
    });
  }, [courseChart, courseId, queryClient]);

  const routes = useMemo(() => {
    if (!courseChart) {
      return [];
    }
    const decodedPaths = decode(courseChart.encodedPaths).map(([lng, lat]) => ({ lng, lat }));
    const decodedElevAndSlops = decode(courseChart.encodedElevAndSlopes).map(([alt, slope]) => ({ alt, slope }));

    const mergedPaths = decodedPaths.map((path, index) => ({ ...path, ...decodedElevAndSlops[index] }));
    return mergedPaths;
  }, [courseChart]);

  const shape = useMemo(() => {
    if (isEmpty(routes)) {
      return;
    }

    return {
      type: 'FeatureCollection',
      features: routes.reduce(
        (acc, coordinate, index) => {
          const lastFeature = last(acc);

          const slopeColor = getSlopeColor(coordinate.slope);
          const slopeOpacity = slopeColor === '#022964' ? 0.16 : 1;

          if (!lastFeature) {
            acc.push({
              type: 'Feature',
              properties: {
                color: slopeColor,
                opacity: slopeOpacity,
              },
              geometry: {
                type: 'LineString',
                coordinates: [[coordinate.lng, coordinate.lat]],
              },
            });
          } else {
            lastFeature.geometry.coordinates.push([coordinate.lng, coordinate.lat]);

            if (lastFeature.properties.color !== getSlopeColor(coordinate.slope)) {
              acc.push({
                type: 'Feature',
                properties: {
                  color: slopeColor,
                  opacity: slopeOpacity,
                },
                geometry: {
                  type: 'LineString',
                  coordinates: [[coordinate.lng, coordinate.lat]],
                },
              });
            }

            // NOTE: 마지막에 feature 의 coordinate 개수가 1개면 안드로이드에서 크래시가 나는 문제가 있어서
            // 동일한 값으로 하나를 채워주도록 한다.
            if (index === routes.length - 1 && last(acc)?.geometry.coordinates.length === 1) {
              last(acc)?.geometry.coordinates.push([coordinate.lng, coordinate.lat]);
            }
          }

          return acc;
        },
        [] as GeoJSON.Feature<GeoJSON.LineString, { color: string; opacity: number }>[],
      ),
    } as GeoJSON.FeatureCollection<GeoJSON.LineString, { color: string }>;
  }, [routes]);

  const features = useMemo(() => {
    if (isEmpty(routes)) {
      return;
    }
    return points(routes.map(r => [r.lng, r.lat])) as GeoJSON.FeatureCollection<GeoJSON.Point>;
  }, [routes]);

  if (isEmpty(routes) || !features || !shape) {
    return;
  }

  return {
    routes,
    centerCoordinate: (center(features) as GeoJSON.Feature<GeoJSON.Point>).geometry.coordinates,
    boundBox: bbox(features) as GeoJSON.BBox,
    shape,
    origin: courseChart,
  };
};

export default useCourseChart;
