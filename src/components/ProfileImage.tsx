import { sp } from '@utils/index';
import { useMemo } from 'react';
import type { ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';
import { Image, StyleSheet } from 'react-native';

interface Props {
  style?: StyleProp<ImageStyle>;
  imageUrl?: User['thumbUrl'];
}

const ProfileImage = ({ style, imageUrl }: Props) => {
  const source = useMemo<ImageSourcePropType>(() => {
    if (imageUrl) {
      return {
        uri: imageUrl,
      };
    }

    return require('@images/emotion_smile.png');
  }, [imageUrl]);

  return <Image style={[styles.image, style]} source={source} />;
};

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1,
    width: sp(76),
    height: sp(76),
    backgroundColor: '#E9F0FF',
    borderRadius: sp(100),
  },
});

export default ProfileImage;
