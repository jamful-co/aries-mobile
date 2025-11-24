import type { Workout } from '@apis/WorkoutAPI';
import Button from '@components/Button';
import PagerView from '@components/PagerView';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import RouteNames from '@constants/RouteNames';
import type { MainStackScreenProps } from '@navigators/types';
import { useNavigation } from '@react-navigation/native';
import type { CaptureViewMethods } from '@screens/workoutShare/CaptureView';
import CaptureView from '@screens/workoutShare/CaptureView';
import type { PagerItem } from '@screens/workoutShare/PagerViewItem';
import PagerViewItem from '@screens/workoutShare/PagerViewItem';
import ShareModeView from '@screens/workoutShare/ImageShareView';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { isEmpty } from 'lodash';
import React, { useMemo, useRef, useState } from 'react';
import type { ImageSourcePropType, ImageURISource, ListRenderItemInfo } from 'react-native';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import UserPhotoList from '@screens/workoutShare/UserPhotoList';

interface Props {
  workout: Workout;
}

const defaultShareImage = require('@images/default_share.png');

const TabSceneImage = ({ workout }: Props): JSX.Element => {
  const insets = useSafeAreaInsets();
  const layout = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const captureViewRef = useRef<CaptureViewMethods>(null);
  const navigation = useNavigation<MainStackScreenProps<RouteNames.WorkoutShare>['navigation']>();

  const [pageGap, pageOffset, pageWidth] = useMemo(() => {
    const gap = sp(10);
    const offset = sp(14);
    const width = layout.width - gap - offset * 2;

    return [gap, offset, width];
  }, [layout.width]);

  const [userSelectedImage, setUserSelectedImage] = useState<{ uri: string } | undefined>();

  const imageSource = useMemo<ImageSourcePropType>(() => {
    if (isEmpty(workout.uploadImages)) {
      return defaultShareImage;
    }

    if (!userSelectedImage) {
      return {
        uri: workout.uploadImages?.[0].path ?? '',
      };
    }

    return workout.uploadImages?.find(image => image.path === userSelectedImage.uri)
      ? userSelectedImage
      : defaultShareImage;
  }, [userSelectedImage, workout.uploadImages]);

  const data = useMemo(() => {
    const result: PagerItem[] = [];

    const mapImageUrl = workout.content?.mapImageUrl;

    if (mapImageUrl) {
      result.push({
        overlayType: 'A',
        source: { uri: mapImageUrl },
      });

      result.push({
        overlayType: 'B',
        source: { uri: mapImageUrl },
      });
    }

    if (isEmpty(workout.uploadImages)) {
      result.push({
        overlayType: 'C',
        source: imageSource,
      });
    } else {
      result.push({
        overlayType: 'C',
        source: imageSource,
      });
      result.push({
        overlayType: 'D',
        source: imageSource,
      });
      result.push({
        overlayType: 'E',
        source: imageSource,
      });
    }

    return result;
  }, [imageSource, workout.content.mapImageUrl, workout.uploadImages]);

  const handleChangeImageSource = (url: string) => {
    setUserSelectedImage({ uri: url });
  };

  const handleIndexChanged = (index: number) => {
    setCurrentIndex(index);
  };

  const renderPagerViewItem = ({ item }: ListRenderItemInfo<PagerItem>) => {
    return <PagerViewItem item={item} workout={workout.content} />;
  };

  return (
    <View style={styles.container}>
      <View style={styles.container}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={{
            paddingTop: isEmpty(workout.content.routes) ? sp(16) : 0,
            paddingBottom: insets.bottom + sp(50),
          }}
          showsVerticalScrollIndicator={false}>
          <PagerView
            pageWidth={pageWidth}
            gap={pageGap}
            offset={pageOffset}
            pages={data}
            renderPageItem={renderPagerViewItem}
            showIndicator={data.length > 1}
            onIndexChanged={handleIndexChanged}
          />

          {isEmpty(workout.uploadImages) ? (
            <Button
              style={styles.addPhotoButton}
              labelStyle={styles.addPhotoButtonText}
              onPress={() => {
                navigation.navigate(RouteNames.WorkoutEdit, { workoutId: workout.id });
              }}>
              {tr('workout.detail.add.photo')}
            </Button>
          ) : (
            <UserPhotoList
              currentImageSource={imageSource as ImageURISource}
              images={workout.uploadImages ?? []}
              onChangeImageSource={handleChangeImageSource}
            />
          )}

          <ShareModeView captureViewRef={captureViewRef} workout={workout} />
        </ScrollView>
      </View>

      <CaptureView ref={captureViewRef} workout={workout.content} item={data[currentIndex]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  changeImageButton: {
    width: sp(155),
    alignSelf: 'center',
    paddingHorizontal: sp(20),
    paddingVertical: sp(10),
    backgroundColor: Colors.COOL_GREY_20,
    borderRadius: sp(32),
  },

  changeImageText: {
    textAlign: 'center',
    ...Fonts.b1B,
    color: Colors.PRIMARY_BLUE,
  },

  addPhotoButton: {
    marginTop: sp(15),
    marginBottom: sp(20),
    marginHorizontal: sp(24),
    height: sp(48),
    backgroundColor: Colors.COOL_GREY_20,
  },

  addPhotoButtonText: {
    ...Fonts.b2B,
    color: Colors.PRIMARY_BLUE,
  },
});

export default TabSceneImage;
