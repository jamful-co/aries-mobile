import ResizableImage from '@components/ResizableImage';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import Start from '@svgs/Start';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

interface Props {
  videoUrl: string;
  posterUrl: string;
  style?: StyleProp<ViewStyle>;
  horizontal: boolean;
}

const WorkoutVideo = ({ style, videoUrl, posterUrl, horizontal }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<any>['navigation']>();

  const handleItemPress = () => {
    navigation.navigate(RouteNames.WorkoutVideo, { videoUrl, horizontal });
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.overlay} />

      <Touchable style={StyleSheet.absoluteFill} onPress={handleItemPress}>
        <ResizableImage style={styles.poster} source={{ uri: posterUrl }}>
          <Start size={sp(51)} backgroundColor={Colors.PRIMARY_BLUE} color={Colors.WHITE} />
        </ResizableImage>
      </Touchable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.COOL_GREY_10,
  },

  poster: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default WorkoutVideo;
