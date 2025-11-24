import type { ResizableImageProps } from '@components/ResizableImage';
import ResizableImage from '@components/ResizableImage';
import Colors from '@constants/Colors';
import Camera from '@svgs/Camera';
import SearchMap from '@svgs/SearchMap';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { ImageStyle, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

interface Props {
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  imageUrl: string;
  placeholderIcon?: 'map' | 'camera';
  placeholderIconSize?: number;
  placeholderIconTheme?: 'light' | 'dark';
  options?: ResizableImageProps['options'];
}

const ImageView = ({
  style,
  imageStyle,
  imageUrl,
  placeholderIcon = 'camera',
  placeholderIconSize = sp(60),
  placeholderIconTheme = 'light',
  options,
}: Props) => {
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(false);

  const handleLoad = () => {
    setShowPlaceholder(false);
  };

  const handleError = () => {
    setShowPlaceholder(true);
  };

  const renderIcon = () => {
    if (!showPlaceholder) {
      return null;
    }

    if (placeholderIcon === 'map') {
      return (
        <SearchMap
          size={placeholderIconSize}
          color={placeholderIconTheme === 'light' ? Colors.COOL_GREY_20 : 'rgba(255, 255, 255, 0.1)'}
        />
      );
    }

    return (
      <Camera
        size={placeholderIconSize}
        fillColor={placeholderIconTheme === 'light' ? Colors.COOL_GREY_20 : 'rgba(255, 255, 255, 0.1)'}
        storkeColor={placeholderIconTheme === 'light' ? Colors.COOL_GREY_50 : Colors.BLACK}
      />
    );
  };

  return (
    <ResizableImage
      style={[styles.imageBackground, style]}
      imageStyle={[styles.image, imageStyle]}
      source={{ uri: imageUrl }}
      options={options}
      onLoad={handleLoad}
      onError={handleError}>
      {renderIcon()}
    </ResizableImage>
  );
};

const styles = StyleSheet.create({
  imageBackground: {
    backgroundColor: Colors.COOL_GREY_10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },

  image: {
    width: '100%',
    height: '100%',
  },
});

export default ImageView;
