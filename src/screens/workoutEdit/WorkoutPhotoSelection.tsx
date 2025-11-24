import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import usePopup from '@hooks/usePopup';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import type { PhotoItem } from '@screens/workoutEdit/WorkoutPhotoSelectionItem';
import WorkoutPhotoSelectionPlaceholder from '@screens/workoutEdit/WorkoutPhotoSelectionPlaceholder';
import WorkoutPhotoSelectionItem from '@screens/workoutEdit/WorkoutPhotoSelectionItem';
import type { WorkoutContent } from '@services/WorkoutService';
import { sp } from '@utils/index';
import { produce } from 'immer';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { RESULTS, openSettings } from 'react-native-permissions';
import dayjs from 'dayjs';
import PhotoService from '@services/PhotoService';
import { isEmpty } from 'lodash';
import { useNavigation } from '@react-navigation/native';
import type { MainStackScreenProps } from '@navigators/types';
import RouteNames from '@constants/RouteNames';
import { tr } from '@utils/intl';

export interface WorkoutPhotoSelectionMethods {
  getPhotos: () => PhotoItem[];
  setPhotos: (images: ImageInfo[]) => void;
}

interface Props {
  workout: WorkoutContent;
  serverImages: ImageInfo[];
}

const gap = {
  h: sp(7),
  v: sp(16),
};

const defaultPhotoItem: PhotoItem = {
  isPlaceHolder: true,
  selected: false,
  fileName: '',
  path: '',
  width: 0,
  height: 0,
};

const maxSelectionSize = 10;

const WorkoutPhotoSelection: ForwardRefRenderFunction<WorkoutPhotoSelectionMethods, Props> = (
  { workout, serverImages },
  ref,
) => {
  const navigation = useNavigation<MainStackScreenProps<RouteNames.WorkoutShare>['navigation']>();
  const dimensions = useWindowDimensions();
  const popup = usePopup();

  const [photoItems, setPhotoItems] = useState<PhotoItem[]>(() => {
    return [defaultPhotoItem].concat(serverImages.map(image => ({ selected: true, ...image })));
  });

  const isFirstRun = useRef(true);

  const itemSize = (dimensions.width - sp(24) * 2 - gap.h * 3) / 4;
  const selectionSize = photoItems.reduce((acc, photo) => acc + (photo.selected ? 1 : 0), 0);

  useEffect(() => {
    if (!isFirstRun.current) {
      return;
    }

    const setupLocalPhotoItems = async () => {
      try {
        if (!isEmpty(serverImages)) {
          return;
        }

        const checkResult = await PhotoService.checkPermission();
        if (checkResult !== RESULTS.GRANTED) {
          return;
        }

        const imageSize = maxSelectionSize - selectionSize;
        if (imageSize <= 0) {
          return;
        }

        const { edges } = await CameraRoll.getPhotos({
          first: imageSize,
          assetType: 'Photos',
          fromTime: dayjs(workout.startDate).valueOf(),
          toTime: dayjs(workout.endDate).valueOf(),
        });
        setPhotoItems(prev =>
          prev.concat(
            edges
              .filter(({ node }) => !prev.find(o => o.fileName === node.image.filename))
              .map(({ node }) => ({
                fileName: node.image.filename || '',
                path: node.image.uri,
                width: node.image.width,
                height: node.image.height,
              })),
          ),
        );
      } catch {
        // TODO: 에러 처리가 필요한가...?
      }
    };

    isFirstRun.current = false;

    setupLocalPhotoItems();
  }, [selectionSize, serverImages, workout.endDate, workout.startDate]);

  useImperativeHandle(
    ref,
    () => {
      return {
        getPhotos: () => photoItems.slice(1), // placeholder 는 제거
        setPhotos: (images: ImageInfo[]) => {
          setPhotoItems(prev =>
            produce(prev, draft => {
              const selectedIndexList = prev.reduce<number[]>((acc, photo, currentIndex) => {
                if (!photo.selected) {
                  return acc;
                }

                acc.push(currentIndex);
                return acc;
              }, []);

              if (images.length !== selectedIndexList.length) {
                return;
              }

              selectedIndexList.forEach((i, index) => {
                draft[i].path = images[index].path;
                draft[i].width = images[index].width;
                draft[i].height = images[index].height;
              });
            }),
          );
        },
      };
    },
    [photoItems],
  );

  const checkIfCanAccessGalleryIOS = async () => {
    const checkResult = await PhotoService.checkPermission();

    if (checkResult === RESULTS.BLOCKED) {
      popup.open({
        title: tr('popup.add.photo.title'),
        message: tr('popup.add.photo.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
          },
          {
            text: tr('popup.button.gotosetting'),
            isActive: true,
            onPress: openSettings,
          },
        ],
      });

      return false;
    }

    if (checkResult === RESULTS.LIMITED) {
      navigation.navigate(RouteNames.LimitedLibary, {
        selectedImages: photoItems
          .filter(i => !i.isPlaceHolder && !i.path.startsWith('https://') && i.selected)
          .map(i => i.fileName ?? ''),
        onSelected: photos => {
          setPhotoItems(prev =>
            prev
              .filter(i => !!i.isPlaceHolder || i.path.startsWith('https://') || !!photos.find(p => p.path === i.path))
              .concat(photos.filter(p => !prev.find(o => o.path === p.path))),
          );
        },
      });
      return false;
    }

    if (checkResult === RESULTS.DENIED) {
      const requestResult = await PhotoService.requestPermission();

      if (requestResult === RESULTS.BLOCKED || requestResult === RESULTS.UNAVAILABLE) {
        return false;
      }

      if (requestResult === RESULTS.LIMITED) {
        navigation.navigate(RouteNames.LimitedLibary, {
          selectedImages: photoItems
            .filter(i => !i.isPlaceHolder && !i.path.startsWith('https://') && i.selected)
            .map(i => i.fileName ?? ''),
          onSelected: photos => {
            setPhotoItems(prev =>
              prev
                .filter(
                  i => !!i.isPlaceHolder || i.path.startsWith('https://') || !!photos.find(p => p.path === i.path),
                )
                .concat(photos.filter(p => !prev.find(o => o.path === p.path))),
            );
          },
        });
        return false;
      }

      if (requestResult === RESULTS.GRANTED) {
        const { edges } = await CameraRoll.getPhotos({
          first: 10,
          assetType: 'Photos',
          fromTime: dayjs(workout.startDate).valueOf(),
          toTime: dayjs(workout.endDate).valueOf(),
        });

        if (edges.length > 0) {
          setPhotoItems(prev =>
            prev.concat(
              edges
                .filter(({ node }) => !prev.find(p => p.fileName === node.image.filename))
                .map(({ node }) => ({
                  fileName: node.image.filename || '',
                  path: node.image.uri,
                  width: node.image.width,
                  height: node.image.height,
                })),
            ),
          );

          return false;
        }
      }
    }

    return true;
  };

  const checkIfCanAccessGalleryAOS = async () => {
    let permissionStatus = await PhotoService.checkPermission();

    if (permissionStatus === RESULTS.UNAVAILABLE) {
      // TODO: 이런 경우가 있는지 확인 필요.
      return false;
    }

    if (permissionStatus === RESULTS.LIMITED) {
      navigation.navigate(RouteNames.LimitedLibary, {
        selectedImages: photoItems
          .filter(i => !i.isPlaceHolder && !i.path.startsWith('https://') && i.selected)
          .map(i => i.fileName ?? ''),
        onSelected: photos => {
          setPhotoItems(prev =>
            prev
              .filter(i => !!i.isPlaceHolder || i.path.startsWith('https://') || !!photos.find(p => p.path === i.path))
              .concat(photos.filter(p => !prev.find(o => o.path === p.path))),
          );
        },
      });
      return false;
    }

    if (permissionStatus === RESULTS.DENIED) {
      permissionStatus = await PhotoService.requestPermission();

      // 권한 요청을 거부했는데 첫번째로 거절한 경우
      if (permissionStatus === RESULTS.DENIED) {
        return false;
      }

      if (permissionStatus === RESULTS.LIMITED) {
        navigation.navigate(RouteNames.LimitedLibary, {
          selectedImages: photoItems
            .filter(i => !i.isPlaceHolder && !i.path.startsWith('https://') && i.selected)
            .map(i => i.fileName ?? ''),
          onSelected: photos => {
            setPhotoItems(prev =>
              prev
                .filter(
                  i => !!i.isPlaceHolder || i.path.startsWith('https://') || !!photos.find(p => p.path === i.path),
                )
                .concat(photos.filter(p => !prev.find(o => o.path === p.path))),
            );
          },
        });
        return false;
      }

      if (permissionStatus === RESULTS.GRANTED) {
        const { edges } = await CameraRoll.getPhotos({
          first: 10,
          assetType: 'Photos',
          fromTime: dayjs(workout.startDate).valueOf(),
          toTime: dayjs(workout.endDate).valueOf(),
        });

        if (edges.length > 0) {
          setPhotoItems(prev =>
            prev.concat(
              edges
                .filter(e => !prev.find(p => p.fileName === e.node.image.filename))
                .map(({ node }) => ({
                  fileName: node.image.filename || '',
                  path: node.image.uri,
                  width: node.image.width,
                  height: node.image.height,
                })),
            ),
          );

          return false;
        }
      }
    }

    // 요청 두번 모두 거절하면 BLOCKED 가 됨
    if (permissionStatus === RESULTS.BLOCKED) {
      popup.open({
        title: tr('popup.add.photo.title'),
        message: tr('popup.add.photo.message'),
        alignButtons: 'horizontal',
        buttons: [
          {
            text: tr('popup.button.cancel'),
          },
          {
            text: tr('popup.button.gotosetting'),
            isActive: true,
            onPress: openSettings,
          },
        ],
      });

      return false;
    }

    return true;
  };

  const handlePlaceholderPress = async () => {
    try {
      const checkIfCanAccessGallery = Platform.select({
        ios: checkIfCanAccessGalleryIOS,
        default: checkIfCanAccessGalleryAOS,
      });

      const canOpen = await checkIfCanAccessGallery();
      if (!canOpen) {
        return;
      }

      if (selectionSize >= maxSelectionSize) {
        popup.open({
          title: tr('popup.max.photo.count.title'),
          message: tr('popup.max.photo.count.message'),
          buttons: [
            {
              text: tr('popup.button.ok'),
              isActive: true,
            },
          ],
        });
        return;
      }

      const { didCancel, assets, errorCode } = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: maxSelectionSize - selectionSize,
      });

      if (didCancel) {
        return;
      }

      if (errorCode) {
        return;
      }

      if (!assets) {
        return;
      }

      setPhotoItems(prev => {
        return prev.concat(
          assets
            .filter(asset => !prev.find(p => p.fileName === asset.fileName))
            .map(asset => ({
              selected: true,
              fileName: asset.fileName ?? '',
              path: asset.uri ?? '',
              width: asset.width ?? 0,
              height: asset.height ?? 0,
            })),
        );
      });
    } catch {
      // TODO: 테스트용도, 나중에 삭제할 것
      // Alert.alert('에러', '에러 확인 필요!');
    }
  };

  const handleSelectItem = (index: number) => () => {
    if (selectionSize >= maxSelectionSize && !photoItems[index].selected) {
      popup.open({
        title: tr('popup.max.photo.count.title'),
        message: tr('popup.max.photo.count.message'),
        buttons: [
          {
            text: tr('popup.button.ok'),
            isActive: true,
          },
        ],
      });
      return;
    }

    setPhotoItems(
      produce(photoItems, draft => {
        draft[index].selected = !draft[index].selected;
      }),
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr('label.photo')}</Text>
      <Text style={styles.description}>{tr('workout.edit.upload.message')}</Text>

      <View style={styles.grid}>
        {photoItems.map((photo, index) => {
          const layoutStyle = {
            width: itemSize,
            height: itemSize,
            marginRight: index % 4 < 3 ? gap.h : 0,
            marginBottom: gap.v,
          };

          return photo.isPlaceHolder ? (
            <WorkoutPhotoSelectionPlaceholder
              key={`item-${index}`}
              style={layoutStyle}
              selectionSize={selectionSize}
              onPress={handlePlaceholderPress}
            />
          ) : (
            <WorkoutPhotoSelectionItem
              key={`item-${index}`}
              style={layoutStyle}
              item={photo}
              onPress={handleSelectItem(index)}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: sp(24),
    marginBottom: sp(13),
  },

  title: {
    ...Fonts.b1B,
    color: Colors.PRIMARY_DARK_BLUE,
  },

  description: {
    ...Fonts.b3M,
    color: Colors.COOL_GREY_80,
    marginTop: sp(6),
    marginBottom: sp(12),
  },

  grid: {
    flexWrap: 'wrap',
    flexDirection: 'row',
  },
});

export default forwardRef(WorkoutPhotoSelection);
