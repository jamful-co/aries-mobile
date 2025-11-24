import ResizableImage from '@components/ResizableImage';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Camera from '@svgs/Camera';
import Check from '@svgs/Check';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

interface Props {
  uri: string;
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  selected: boolean;
  disabled?: boolean;
}

const resizeOptions: ImageResizeOptions = {
  fit: 'contain',
  width: 360,
};

const Thumbnail = ({ uri, style, onPress, selected, disabled = false }: Props) => {
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);

  const handleLoad = () => {
    setShowPlaceholder(false);
  };

  const handleError = () => {
    setShowPlaceholder(true);
  };

  return (
    <Touchable style={style} disabled={disabled || selected} waitTime={100} onPress={onPress}>
      <View style={styles.container}>
        <ResizableImage
          style={styles.imageBackground}
          imageStyle={styles.image}
          source={{ uri }}
          options={resizeOptions}
          onLoad={handleLoad}
          onError={handleError}>
          {showPlaceholder && <Camera />}
        </ResizableImage>

        {selected && (
          <View style={styles.selection}>
            <Check size={sp(15)} color={Colors.WHITE} />
          </View>
        )}
      </View>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: sp(77),
    height: sp(77),
    backgroundColor: Colors.COOL_GREY_10,
    borderRadius: sp(16),
    overflow: 'hidden',
    marginHorizontal: sp(3),
  },

  imageBackground: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
    backgroundColor: Colors.PRIMARY_BLUE,
  },
});

export default Thumbnail;
