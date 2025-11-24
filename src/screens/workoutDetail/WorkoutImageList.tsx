import type { Workout } from '@apis/WorkoutAPI';
import { sp } from '@utils/index';
import { isEmpty } from 'lodash';
import React, { useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import WorkoutVideo from '@screens/workoutShare/WorkoutVideo';
import Colors from '@constants/Colors';
import WorkoutImage from '@screens/workoutShare/WorkoutImage';
import RouteNames from '@constants/RouteNames';
import { useNavigation } from '@react-navigation/native';
import type { MainStackScreenProps } from '@navigators/types';

interface Props {
  workout: Workout;
}

type ImageItem = {
  type: 'photo' | 'map';
  imageUrl: string;
  aspectRatio: number;
};

type VideoItem = {
  type: 'video';
  imageUrl: string;
  videoUrl: string;
  aspectRatio: number;
  horizontal: boolean;
};

type ListItem = ImageItem | VideoItem;

const WorkoutImageList = ({ workout }: Props) => {
  const navigation = useNavigation<MainStackScreenProps<any>['navigation']>();

  const listItems = useMemo<ListItem[]>(() => {
    const result: ListItem[] = [];
    const video = workout.sharedResources?.find(r => r.type === 'horizontalVideo' || r.type === 'verticalVideo');

    if (video) {
      const isHorizontal = video.type === 'horizontalVideo';
      result.push({
        type: 'video',
        imageUrl: video?.thumbUrl ?? '',
        videoUrl: Platform.select({
          ios: video.hlsUrl ?? '',
          default: video.dashUrl ?? '',
        }),
        aspectRatio: isHorizontal ? 1.444 : 0.667,
        horizontal: isHorizontal,
      });
    }

    if (workout.content.mapImageUrl) {
      result.push({
        type: 'map',
        imageUrl: workout.content.mapImageUrl,
        aspectRatio: 1.44,
      });
    }

    /**
     * FIXME: 간혹 width, height 가 null인 경우가 있어서 이 경우에는 aspectRatio 를 알 수 없으므로 1로 설정한다.
     */
    workout?.uploadImages?.forEach(({ path, width, height }) => {
      result.push({
        type: 'photo',
        imageUrl: path,
        aspectRatio: !width || !height ? 1 : width / height,
      });
    });

    return result;
  }, [workout]);

  if (isEmpty(listItems)) {
    return null;
  }

  const handleImagePress = (index: number) => () => {
    if (listItems[index].type === 'map') {
      navigation.navigate(RouteNames.WorkoutRouteMap, {
        workoutId: workout.id,
      });
      return;
    }

    const currentImageUrl = listItems[index].imageUrl;
    const imageUrls = listItems.filter(item => item.type === 'photo').map(item => item.imageUrl);
    const initialIndex = imageUrls.findIndex(url => url === currentImageUrl);

    navigation.navigate(RouteNames.Gallery, {
      images: imageUrls,
      initialIndex: initialIndex > 0 ? initialIndex : 0,
    });
  };

  const renderItem = (item: ListItem, mode: 'single' | 'multi', index: number) => {
    const itemStyle: StyleProp<ViewStyle> = [
      styles.imageBackground,
      {
        aspectRatio: mode === 'multi' ? item.aspectRatio : undefined,
        marginLeft: index > 0 ? sp(10) : 0,
      },
    ];

    return (
      <View key={`item-${index}`}>
        {item.type === 'video' ? (
          <WorkoutVideo
            style={itemStyle}
            videoUrl={item.videoUrl}
            posterUrl={item.imageUrl}
            horizontal={item.horizontal}
          />
        ) : (
          <WorkoutImage
            style={itemStyle}
            source={{ uri: item.imageUrl }}
            isMapImage={item.type === 'map'}
            onPress={handleImagePress(index)}
          />
        )}
      </View>
    );
  };

  if (listItems.length === 1) {
    return <View style={styles.singleItemContainer}>{renderItem(listItems[0], 'single', 0)}</View>;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      horizontal={true}
      showsHorizontalScrollIndicator={false}>
      {listItems.map((item, index) => renderItem(item, 'multi', index))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    height: sp(216),
    marginTop: sp(20),
  },

  singleItemContainer: {
    height: sp(232),
    marginTop: sp(20),
    marginHorizontal: sp(20),
  },

  contentContainer: {
    paddingHorizontal: sp(20),
  },

  imageBackground: {
    height: '100%',
    borderRadius: sp(8),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: Colors.COOL_GREY_10,
  },

  image: {
    width: '100%',
    height: '100%',
  },

  map: {
    overflow: 'hidden',
    borderRadius: sp(8),
    width: '100%',
    height: sp(216),
  },
});

export default WorkoutImageList;
