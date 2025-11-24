import Touchable from '@components/Touchable';
import Colors from '@constants/Colors';
import Fonts from '@constants/Fonts';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import ChevronRight from '@svgs/ChevronRight';
import { sp } from '@utils/index';
import type { ForwardRefRenderFunction } from 'react';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import type { Asset } from 'react-native-image-picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import UserAPI from '@apis/UserAPI';
import ExternalAPI from '@apis/ExternalAPI';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import usePopup from '@hooks/usePopup';
import { PERMISSIONS, RESULTS, check, request } from 'react-native-permissions';
import { queries } from '@queries/index';
import { tr } from '@utils/intl';

export interface OptionSheetMethods {
  open: () => void;
  close: () => void;
}

interface Props {
  user?: User;
}

const itemHeight = sp(42);

const OptionSheet: ForwardRefRenderFunction<OptionSheetMethods, Props> = ({ user }, ref) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const sheetRef = useRef<BottomSheetModal>(null);
  const popup = usePopup();

  const snapPoints = useMemo(() => {
    return [itemHeight * (user?.thumbUrl ? 3 : 2) + sp(24) + insets.bottom + sp(24)];
  }, [insets.bottom, user?.thumbUrl]);

  const mutation = useMutation<User, AxiosError<User>, string | null>({
    mutationKey: ['update-user'],
    mutationFn: thumbUrl => UserAPI.updateUser({ thumbUrl }),
  });

  const openSheet = () => {
    sheetRef.current?.present();
  };

  const closeSheet = () => {
    sheetRef.current?.dismiss();
  };

  useImperativeHandle(
    ref,
    () => {
      return {
        open: openSheet,
        close: closeSheet,
      };
    },
    [],
  );

  const renderBackdrop = useCallback((props: BottomSheetBackdropProps) => {
    return <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />;
  }, []);

  const saveImage = async (imageAsset?: Asset) => {
    if (!imageAsset?.uri) {
      return;
    }

    // 선택된 이미지 리사이즈
    const response = await ImageResizer.createResizedImage(imageAsset.uri, 1920, 1920, 'JPEG', 100, 0, undefined, true);

    // 업로드할 URI 생성
    const { uploadUrl, path } = await UserAPI.createProfileImageUploadUrl('jpg');

    // s3 에 파일 업로드
    await ExternalAPI.uploadImageToS3(uploadUrl, response.uri);

    // 사용자 정보 업데이트
    const newUser = await mutation.mutateAsync(path);
    queryClient.setQueryData<User | undefined>(queries.users.me.queryKey, () => newUser);
  };

  const handleOpenLibraryPress = async () => {
    try {
      closeSheet();

      const { didCancel, assets, errorCode } = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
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

      await saveImage(assets[0]);
    } catch {
      popup.open({
        title: tr('popup.profile.retry.title'),
        message: tr('popup.profile.retry.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  const hasPermission = async () => {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        default: PERMISSIONS.ANDROID.CAMERA,
      });

      let result = await check(permission);
      if (result === RESULTS.DENIED) {
        result = await request(permission);
      }

      if (result === RESULTS.DENIED) {
        return false;
      }

      if (result === RESULTS.BLOCKED) {
        popup.open({
          title: tr('popup.camera.access.title'),
          message: tr('popup.camera.access.message'),
          alignButtons: 'horizontal',
          buttons: [
            {
              text: tr('popup.button.cancel'),
            },
            {
              text: tr('popup.button.gotosetting'),
              isActive: true,
              onPress: Linking.openSettings,
            },
          ],
        });
        return false;
      }

      return result === RESULTS.GRANTED;
    } catch {
      return false;
    }
  };

  const handleOpenCameraPress = async () => {
    try {
      closeSheet();

      const isPermitted = await hasPermission();
      if (!isPermitted) {
        return;
      }

      const { didCancel, assets, errorCode } = await launchCamera({
        mediaType: 'mixed',
        presentationStyle: 'fullScreen',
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

      await saveImage(assets[0]);
    } catch {
      popup.open({
        title: tr('popup.profile.retry.title'),
        message: tr('popup.profile.retry.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  const handleDeleteImage = async () => {
    try {
      closeSheet();

      const newUser = await mutation.mutateAsync(null);
      queryClient.setQueryData<User | undefined>(queries.users.me.queryKey, () => newUser);
    } catch {
      popup.open({
        title: tr('popup.profile.retry.title'),
        message: tr('popup.profile.retry.message'),
        buttons: [{ text: tr('popup.button.ok'), isActive: true }],
      });
    }
  };

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      backgroundStyle={styles.background}
      snapPoints={snapPoints}
      handleComponent={null}
      backdropComponent={renderBackdrop}>
      <View style={styles.contentContainer}>
        <Touchable style={styles.item} onPress={handleOpenLibraryPress}>
          <Text style={styles.itemLabel}>{tr('profile.option.select.library')}</Text>
          <ChevronRight size={16} color={Colors.COOL_GREY_50} />
        </Touchable>

        <Touchable style={styles.item} onPress={handleOpenCameraPress}>
          <Text style={styles.itemLabel}>{tr('profile.option.take.photo')}</Text>
          <ChevronRight size={16} color={Colors.COOL_GREY_50} />
        </Touchable>

        {!!user?.thumbUrl && (
          <Touchable style={styles.item} onPress={handleDeleteImage}>
            <Text style={[styles.itemLabel, { color: Colors.WARNING }]}>{tr('profile.option.delete.photo')}</Text>
          </Touchable>
        )}
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    paddingTop: sp(24),
    paddingHorizontal: sp(24),
  },

  background: {
    borderRadius: sp(32),
  },

  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: sp(18),
  },

  itemLabel: {
    ...Fonts.b1M,
    color: Colors.PRIMARY_DARK_BLUE,
    flex: 1,
  },
});

export default forwardRef(OptionSheet);
