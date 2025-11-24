import Button from '@components/Button';
import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type RouteNames from '@constants/RouteNames';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import type { MainStackScreenProps } from '@navigators/types';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import ContainerView from '@screens/limitedLibrary/ContainerView';
import Header from '@screens/limitedLibrary/Header';
import type { OptionSheetMethods } from '@screens/limitedLibrary/OptionSheet';
import OptionSheet from '@screens/limitedLibrary/OptionSheet';
import styles from '@screens/limitedLibrary/styles';
import WorkoutPhotoSelectionItem from '@screens/workoutEdit/WorkoutPhotoSelectionItem';
import PhotoService from '@services/PhotoService';
import { sp } from '@utils/index';
import { tr } from '@utils/intl';
import { produce } from 'immer';
import { useEffect, useRef, useState } from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList, Platform, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type PhotoItem = ImageInfo & {
  selected: boolean;
};

const gap = {
  h: sp(7),
  v: sp(16),
};

const LimitedLibraryScreen = ({ navigation, route }: MainStackScreenProps<RouteNames.LimitedLibary>) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();

  const [photoItems, setPhotoItems] = useState<PhotoItem[]>([]);

  const sheetRef = useRef<OptionSheetMethods>(null);

  const itemSize = (dimensions.width - sp(24) * 2 - gap.h * 3) / 4;

  useEffect(() => {
    const unsubscribe = navigation.addListener('transitionEnd', e => {
      if (e.data.closing) {
        return;
      }

      if (Platform.OS === 'ios') {
        return;
      }

      PhotoService.openLimitedLibraryPicker();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (Platform.OS !== 'ios') {
      return;
    }

    CameraRoll.getPhotos({
      first: 50,
      assetType: 'Photos',
    }).then(({ edges }) => {
      setPhotoItems(prev =>
        prev.concat(
          edges.map(({ node }) => ({
            selected: route.params.selectedImages.includes(node.image.filename || ''),
            fileName: node.image.filename || '',
            path: node.image.uri,
            width: node.image.width,
            height: node.image.height,
          })),
        ),
      );
    });
  }, [route.params.selectedImages]);

  useEffect(() => {
    const subscription = PhotoService.onSelectedImagesUpdated(({ images }) => {
      setPhotoItems(prev => {
        // 사용자가 이전에 선택한 이미지들 필터
        const prevImages = prev.filter(o => images.find(img => img.filePath === o.path));

        // 나중에 선택한 이미지를 붙여준다.
        return prevImages.concat(
          images
            .filter(img => !prevImages.find(p => p.path === img.filePath))
            .map(img => ({
              selected: true,
              path: img.filePath,
              width: img.width,
              height: img.height,
            })),
        );
      });
    });

    return () => {
      subscription.remove();
    };
  }, [photoItems]);

  const handleOpenLimitedPickerPress = () => {
    sheetRef.current?.open();
  };

  const handleSelectItem = (index: number) => () => {
    setPhotoItems(
      produce(photoItems, draft => {
        draft[index].selected = !draft[index].selected;
      }),
    );
  };

  const handleAddPhotoPress = () => {
    route.params.onSelected(photoItems.filter(p => p.selected));
    navigation.goBack();
  };

  const renderItem = ({ item, index }: ListRenderItemInfo<PhotoItem>) => {
    const layoutStyle = {
      width: itemSize,
      height: itemSize,
      marginRight: index % 4 < 3 ? gap.h : 0,
      marginBottom: gap.v,
    };

    return <WorkoutPhotoSelectionItem style={layoutStyle} item={item} onPress={handleSelectItem(index)} />;
  };

  return (
    <BottomSheetModalProvider>
      <ContainerView>
        <Header />

        <View style={styles.container}>
          <View
            style={{ flexDirection: 'row', backgroundColor: Colors.COOL_GREY_5, height: sp(65), alignItems: 'center' }}>
            <Text style={{ flex: 1, marginLeft: sp(22), ...Fonts.b1M, color: Colors.COOL_GREY_80 }}>
              {tr('limited.desc')}
            </Text>

            <Touchable style={{ marginRight: sp(22) }} onPress={handleOpenLimitedPickerPress}>
              <Text style={[Fonts.b1M, { color: Colors.PRIMARY_BLUE }]}>{tr('limited.manage')}</Text>
            </Touchable>
          </View>

          <FlatList
            style={styles.container}
            contentContainerStyle={styles.listContentContainer}
            data={photoItems}
            numColumns={4}
            renderItem={renderItem}
          />

          <View style={[styles.footerContainer, { paddingBottom: insets.bottom }]}>
            <Button style={styles.addPhotoButton} onPress={handleAddPhotoPress}>
              {tr('button.add.photo')}
            </Button>
          </View>
        </View>
      </ContainerView>

      <OptionSheet ref={sheetRef} />
    </BottomSheetModalProvider>
  );
};

export default LimitedLibraryScreen;
