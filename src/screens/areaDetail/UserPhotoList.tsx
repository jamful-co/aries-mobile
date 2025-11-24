import type { AreaPhoto } from '@apis/AreaAPI';
import type { CoursePhoto } from '@apis/CourseAPI';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import UserPhoto from '@screens/areaDetail/UserPhoto';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { isEmpty } from 'lodash';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

interface Props {
  type: 'area' | 'course';
  targetId: number;
  items: (AreaPhoto | CoursePhoto)[];
  totalSize: number;
}

const UserPhotoList = ({ type, targetId, items, totalSize }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<any>['navigation']>();
  const dimensions = useWindowDimensions();

  if (isEmpty(items)) {
    return null;
  }

  const gap = sp(2);
  const itemSize = (dimensions.width - sp(24) * 2 - gap * 3) / 4;

  const handleImagePress = (index: number) => {
    if (items.length > 8 && index === 7) {
      navigation.navigate(RouteNames.GridGallery, {
        type,
        id: targetId,
      });
    } else {
      navigation.navigate(RouteNames.CarouselGallery, {
        initialIndex: index,
        photoUrls: items.map(i => i.imageUrl),
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr('label.photo')}</Text>

      <View style={styles.grid}>
        {items.slice(0, 8).map((photo, index) => {
          const layoutStyle: StyleProp<ViewStyle> = {
            width: itemSize,
            height: itemSize,
            marginRight: index % 4 < 3 ? gap : 0,
            marginBottom: gap,
          };

          return (
            <UserPhoto
              key={`image-${index}`}
              style={layoutStyle}
              index={index}
              url={photo.imageUrl}
              totalSize={totalSize}
              onPress={handleImagePress}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: sp(24),
  },

  title: {
    ...Fonts.h7,
    color: Colors.PRIMARY_DARK_BLUE,
    marginBottom: sp(12),
  },

  grid: {
    flexWrap: 'wrap',
    flexDirection: 'row',
  },
});

export default UserPhotoList;
