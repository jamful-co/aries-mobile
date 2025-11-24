import ResizableImage from '@components/ResizableImage';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Camera from '@svgs/Camera';
import SearchMap from '@svgs/SearchMap';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

interface Props {
  style?: StyleProp<ViewStyle>;
  source: ImageSourcePropType;
  isMapImage?: boolean;
  onPress?: () => void;
}

const resizeOptions: ImageResizeOptions = {
  fit: 'contain',
  width: 640,
};

const WorkoutImage = ({ style, source, isMapImage = false, onPress }: Props) => {
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);

  const handleLoad = () => {
    setShowPlaceholder(false);
  };

  const handleError = () => {
    setShowPlaceholder(true);
  };

  const renderPlaceholder = () => {
    if (!showPlaceholder) {
      return null;
    }

    if (isMapImage) {
      return <SearchMap size={sp(60)} />;
    }

    return <Camera size={sp(60)} />;
  };

  return (
    <Touchable style={style} onPress={onPress}>
      <ResizableImage
        style={[styles.imageBackground, styles.image]}
        imageStyle={styles.image}
        source={source}
        options={resizeOptions}
        onLoad={handleLoad}
        onError={handleError}>
        {renderPlaceholder()}
      </ResizableImage>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  imageBackground: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.COOL_GREY_10,
  },

  image: {
    width: '100%',
    height: '100%',
  },
});

export default WorkoutImage;
