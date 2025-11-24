import Colors from '@constants/Colors';
import { LineLayer, ShapeSource, SymbolLayer } from '@rnmapbox/maps';
import type { OnPressEvent } from '@rnmapbox/maps/lib/typescript/src/types/OnPressEvent';

const getColorSetByLevel = (level: number) => {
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

interface Props {
  isActive: boolean;
  courseId: number;
  level: number;
  shape: GeoJSON.FeatureCollection<GeoJSON.LineString | GeoJSON.Point, { icon: string }>;
  onPress?: (event: OnPressEvent) => void;
}

const CoursePath = ({ isActive, courseId, level, shape, onPress }: Props) => {
  if (isActive) {
    const color = getColorSetByLevel(level);

    return (
      <ShapeSource id={`active-course-${courseId}`} shape={shape} onPress={onPress}>
        <LineLayer
          id={`active-course-${courseId}-line-outer`}
          style={{
            lineColor: color.outer,
            lineWidth: 8,
            lineCap: 'round',
          }}
        />
        <LineLayer
          id={`active-course-${courseId}-line-inner`}
          style={{
            lineColor: color.inner,
            lineWidth: 5,
            lineCap: 'round',
          }}
        />
        <LineLayer
          id={`active-course-${courseId}-dash`}
          style={{
            lineColor: color.dash,
            lineWidth: 2,
            lineCap: 'round',
            lineDasharray: [4, 4],
          }}
        />

        <SymbolLayer id={`active-course-${courseId}-pin`} style={styles.pin} />
      </ShapeSource>
    );
  }

  return (
    <ShapeSource id={`inactive-course-${courseId}`} shape={shape} onPress={onPress}>
      <LineLayer
        id={`inactive-course-${courseId}-line`}
        style={{
          lineColor: Colors.WHITE,
          lineWidth: 4,
          lineCap: 'round',
        }}
      />
      <LineLayer
        id={`inactive-course-${courseId}-dash`}
        style={{
          lineColor: Colors.PRIMARY_BLUE,
          lineWidth: 1,
          lineCap: 'round',
          lineDasharray: [4, 4],
        }}
      />

      <SymbolLayer id={`inactive-course-${courseId}-pin`} style={styles.pin} />
    </ShapeSource>
  );
};

const styles = {
  pin: {
    iconImage: ['get', 'icon'],
    iconSize: 1,
  },
};

export default CoursePath;
