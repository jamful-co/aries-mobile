import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation, useRoute } from '@react-navigation/native';
import Thumbnail from '@screens/workoutShare/Thumbnail';
import { isSameUrl, sp } from '@utils/index';
import { tr } from '@utils/intl';
import React from 'react';
import type { ImageURISource, ListRenderItemInfo } from 'react-native';
import { FlatList, StyleSheet, Text, View } from 'react-native';

interface Props {
  currentImageSource?: ImageURISource;
  images: ImageInfo[];
  onChangeImageSource?: (url: string) => void;
}

const UserPhotoList = ({ currentImageSource, images, onChangeImageSource }: Props): JSX.Element => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.WorkoutShare>['navigation']>();
  const {
    params: { workoutId },
  } = useRoute<MainStackScreenProps<RouteNames.WorkoutShare>['route']>();

  const renderItem = ({ item: image }: ListRenderItemInfo<ImageInfo>) => {
    const selected = isSameUrl(currentImageSource?.uri ?? '', image.path);

    return (
      <Thumbnail
        uri={image.path}
        onPress={() => {
          onChangeImageSource?.(image.path);
        }}
        disabled={!currentImageSource}
        selected={selected}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.textWrapper}>
        <Text style={styles.label}>{tr('label.photo')}</Text>

        <Touchable
          style={styles.editPhotoButton}
          onPress={() => {
            navigation.navigate(RouteNames.WorkoutEdit, { workoutId });
          }}>
          <Text style={styles.editPhotoButtonLabel}>{tr('button.edit.photo')}</Text>
        </Touchable>
      </View>

      <FlatList
        contentContainerStyle={styles.listContentContainer}
        data={images}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(12),
    marginBottom: sp(20),
  },

  textWrapper: {
    marginLeft: sp(24),
    marginRight: sp(20),
    marginBottom: sp(7),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  label: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  editPhotoButton: {
    paddingHorizontal: sp(14),
    paddingVertical: sp(8),
    borderRadius: sp(20),
    backgroundColor: Colors.COOL_GREY_10,
  },

  editPhotoButtonLabel: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },

  listContentContainer: {
    paddingHorizontal: sp(21),
  },
});

export default UserPhotoList;
