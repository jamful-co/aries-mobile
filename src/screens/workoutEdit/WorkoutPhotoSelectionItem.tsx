import ResizableImage from '@components/ResizableImage';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import { InvalidImageURL } from '@constants/index';
import Camera from '@svgs/Camera';
import Check from '@svgs/Check';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

export interface PhotoItem extends ImageInfo {
  isPlaceHolder?: boolean;
  selected?: boolean;
}

interface Props {
  item: PhotoItem;
  style: StyleProp<ViewStyle>;
  onPress: () => void;
}

type ImageLoadingStatus = 'idle' | 'loading' | 'error' | 'loaded';

const resizeOptions: ImageResizeOptions = {
  fit: 'contain',
  width: 360,
};

const WorkoutPhotoSelectionItem = ({ item, style, onPress }: Props) => {
  const [status, setStatus] = useState<ImageLoadingStatus>('idle');

  return (
    <Touchable style={style} waitTime={100} onPress={onPress}>
      <View style={styles.container}>
        <ResizableImage
          style={styles.image}
          source={{ uri: item.path || InvalidImageURL }}
          options={resizeOptions}
          onLoadStart={() => setStatus('loading')}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />

        {status !== 'loaded' && (
          <View style={styles.loading}>
            <Camera />
          </View>
        )}

        <View style={[styles.selection, item.selected && styles.selected]}>
          <Check size={sp(15)} color={item.selected ? Colors.WHITE : Colors.COOL_GREY_50} />
        </View>
      </View>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  selection: {
    position: 'absolute',
    top: sp(6),
    right: sp(6),
    width: sp(20),
    height: sp(20),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sp(20),
    backgroundColor: Colors.COOL_GREY_10,
  },

  selected: {
    backgroundColor: Colors.PRIMARY_BLUE,
  },

  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default WorkoutPhotoSelectionItem;
