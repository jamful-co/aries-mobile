import Colors from '@constants/Colors';
import type useCourseChart from '@hooks/useCourseChart';
import { LineLayer, MarkerView, ShapeSource } from '@rnmapbox/maps';
import CourseMarker from '@svgs/CourseMarker';
import { sp } from '@utils/index';
import { first, last } from 'lodash';
import { Image, StyleSheet } from 'react-native';
import Config from 'react-native-config';

interface Props {
  isMapLoaded: boolean;
  courseChart?: ReturnType<typeof useCourseChart>;
}

const CoursePath = ({ isMapLoaded, courseChart }: Props) => {
  if (!isMapLoaded || !courseChart) {
    return null;
  }

  const startMarkerPos = first(courseChart.routes)!;
  const lastMarkerPos = last(courseChart.routes)!;

  return (
    <ShapeSource id="courseSource" shape={courseChart.shape}>
      <LineLayer
        id={'course-line-outer'}
        sourceID={'courseSource'}
        belowLayerID="mapboxUserLocationWhiteCircle"
        style={{
          lineColor: Colors.WHITE,
          lineWidth: 10,
          lineCap: 'round',
        }}
      />
      <LineLayer
        id={'course-line-inner'}
        sourceID={'courseSource'}
        belowLayerID="mapboxUserLocationWhiteCircle"
        style={{
          lineWidth: 4,
          lineColor: ['get', 'color'],
          lineOpacity: ['get', 'opacity'],
        }}
      />

      <MarkerView coordinate={[startMarkerPos.lng, startMarkerPos.lat]} allowOverlap={true}>
        <CourseMarker />
      </MarkerView>

      <MarkerView coordinate={[lastMarkerPos.lng, lastMarkerPos.lat]} allowOverlap={true}>
        <Image source={{ uri: Config.CDN_HOST + '/public/end_point.png' }} style={styles.destinationPin} />
      </MarkerView>
    </ShapeSource>
  );
};

const styles = StyleSheet.create({
  destinationPin: {
    width: sp(44),
    height: sp(54),
  },
});

export default CoursePath;
