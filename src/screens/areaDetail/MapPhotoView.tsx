import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import PhotoCarousel from '@screens/courseDetail/PhotoCarousel';
import ImageView from '@screens/courseDetail/ImageView';
import { sp } from '@utils/index';
import { useState } from 'react';
import type { NativeSyntheticEvent } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import type { AreaInfo } from '@apis/AreaAPI';
import AreaMapView from '@screens/areaDetail/AreaMapView';
import type { CollectionInfo } from '@apis/CollectionAPI';
import { useNavigation } from '@react-navigation/native';
import type { MainStackScreenProps } from '@navigators/types';
import RouteNames from '@constants/RouteNames';
import Course from '@svgs/Course';
import { tr } from '@utils/intl';
import type { OnPageSelectedEventData } from 'react-native-pager-view/lib/typescript/PagerViewNativeComponent/PagerViewNativeComponent';

interface Props {
  areaInfo: AreaInfo;
  collectionInfo?: CollectionInfo;
}

const MapPhotoView = ({ areaInfo, collectionInfo }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.AreaDetail>['navigation']>();
  const [showMap, setShowMap] = useState(true);
  const [index, setIndex] = useState(0);

  const { imageUrl, thumbUrls } = areaInfo;

  const handlePageSelected = ({ nativeEvent }: NativeSyntheticEvent<OnPageSelectedEventData>) => {
    setIndex(nativeEvent.position);
  };

  const handleTogglePress = () => {
    setShowMap(prev => !prev);
  };

  const handleExpandMapPress = () => {
    navigation.navigate(RouteNames.AreaMap, { areaId: areaInfo.id });
  };

  return (
    <View style={styles.container}>
      <AreaMapView areaInfo={areaInfo} collectionInfo={collectionInfo} onPress={handleExpandMapPress} />

      <PhotoCarousel
        style={[styles.pagerView, { zIndex: showMap ? -1 : 0 }]}
        index={index}
        imageUrls={thumbUrls}
        onPageSelected={handlePageSelected}
      />

      {thumbUrls.length > 0 && (
        <Touchable activeOpacity={1.0} style={styles.toggleButton} onPress={handleTogglePress}>
          <ImageView
            imageUrl={(showMap ? thumbUrls[index] : imageUrl) ?? ''}
            placeholderIcon={showMap ? 'camera' : 'map'}
            placeholderIconSize={sp(28)}
          />
        </Touchable>
      )}

      {showMap && (
        <Touchable style={styles.expandButton} onPress={handleExpandMapPress}>
          <Course size={sp(16)} color={Colors.WHITE} />
          <Text style={styles.expandButtonLabel}>{tr('button.show.all')}</Text>
        </Touchable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 1.05,
  },

  pagerView: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.COOL_GREY_20,
  },

  indicatorText: {
    position: 'absolute',
    left: sp(25),
    bottom: sp(10),
    ...Fonts.b2M,
    color: Colors.WHITE,
  },

  toggleButton: {
    position: 'absolute',
    right: sp(15),
    bottom: sp(15),
    width: sp(76),
    height: sp(76),
    borderRadius: sp(16),
    borderWidth: sp(3),
    borderColor: Colors.WHITE,
    overflow: 'hidden',
  },

  expandButton: {
    position: 'absolute',
    left: sp(15),
    bottom: sp(15),
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: sp(7),
    paddingHorizontal: sp(8),
    backgroundColor: Colors.PRIMARY_BLUE,
    borderRadius: sp(8),
  },

  expandButtonLabel: {
    ...Fonts.b2B,
    color: Colors.WHITE,
    marginLeft: sp(2),
  },
});

export default MapPhotoView;
