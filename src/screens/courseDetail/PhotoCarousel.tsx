import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import ImageView from '@screens/courseDetail/ImageView';
import { sp } from '@utils/index';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import type { OnPageSelectedEventData } from 'react-native-pager-view/lib/typescript/PagerViewNativeComponent/PagerViewNativeComponent';
import type { DirectEventHandler } from 'react-native/Libraries/Types/CodegenTypes';

interface Props {
  style?: StyleProp<ViewStyle>;
  index: number;
  imageUrls: string[];
  onPageSelected: DirectEventHandler<OnPageSelectedEventData>;
}

const PhotoCarousel = ({ style, index, imageUrls, onPageSelected }: Props) => {
  return (
    <View style={style}>
      <PagerView style={StyleSheet.absoluteFill} initialPage={0} onPageSelected={onPageSelected} useNext={false}>
        {imageUrls.map((url, idx) => (
          <ImageView key={`image-${idx}`} imageUrl={url} />
        ))}
      </PagerView>

      <Text style={styles.indicatorText}>{`${index + 1} / ${imageUrls.length}`}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  indicatorText: {
    position: 'absolute',
    left: sp(25),
    bottom: sp(10),
    ...Fonts.b2M,
    color: Colors.WHITE,
  },
});

export default PhotoCarousel;
