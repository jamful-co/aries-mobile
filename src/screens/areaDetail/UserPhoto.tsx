import ResizableImage from '@components/ResizableImage';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import Camera from '@svgs/Camera';
import CameraPlus from '@svgs/CameraPlus';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

type ImageLoadingStatus = 'idle' | 'loading' | 'error' | 'loaded';

const resizeOptions: ImageResizeOptions = {
  fit: 'contain',
  width: 360,
};

interface Props {
  style?: StyleProp<ViewStyle>;
  index: number;
  url: string;
  totalSize: number;
  onPress: (index: number) => void;
}

const UserPhoto = ({ style, index, url, totalSize, onPress }: Props) => {
  const [status, setStatus] = useState<ImageLoadingStatus>('idle');

  return (
    <Touchable key={`image-${index}`} onPress={() => onPress(index)}>
      <ResizableImage
        style={[styles.itemContainer, style]}
        source={{ uri: url }}
        options={resizeOptions}
        onLoadStart={() => setStatus('loading')}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}>
        {status !== 'loaded' && (
          <View style={styles.loading}>
            <Camera />
          </View>
        )}

        {index === 7 && (
          <View style={styles.itemOverlay}>
            <View style={styles.itemOverlayGradation} />

            <CameraPlus size={sp(19)} color={Colors.WHITE} />
            <Text style={styles.totalText}>{totalSize}</Text>
          </View>
        )}
      </ResizableImage>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemContainer: {
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalText: {
    ...Fonts.b3B,
    color: Colors.WHITE,
    textAlign: 'center',
    marginTop: sp(2),
  },

  itemOverlay: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemOverlayGradation: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.20)',
  },
});
export default UserPhoto;
