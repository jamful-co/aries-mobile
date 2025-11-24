import ResizableImage from '@components/ResizableImage';
import Colors from '@constants/Colors';
import SearchMap from '@svgs/SearchMap';
import React, { useState } from 'react';
import type { ImageStyle, StyleProp } from 'react-native';
import { StyleSheet } from 'react-native';

interface Props {
  url: string;
  style?: StyleProp<ImageStyle>;
}

const MapImage = ({ style, url }: Props): JSX.Element => {
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);

  const handleLoad = () => {
    setShowPlaceholder(false);
  };

  const handleError = () => {
    setShowPlaceholder(true);
  };

  return (
    <ResizableImage style={[styles.image, style]} source={{ uri: url }} onLoad={handleLoad} onError={handleError}>
      {showPlaceholder && <SearchMap />}
    </ResizableImage>
  );
};

const styles = StyleSheet.create({
  image: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.COOL_GREY_10,
  },
});

export default MapImage;
